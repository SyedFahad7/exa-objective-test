/**
 * Neutral Exa 3.1 objective test.
 * Tasks live in tasks.json and stay frozen.
 * Scoring in this file can change. Do not edit a task after seeing a result.
 *
 * One warmup call is discarded. No calibration batch.
 * Search type is lite unless EXA_SEARCH_TYPE=auto.
 * numResults=5, highlights maxCharacters 1500.
 * Five runs with objective and five without, order swapped per run.
 * Turn 1 is run 1. Two follow-ups, same in both conditions. Cap 3.
 * Follow-ups stop on the exact needle. Every call also records a format-tolerant
 * hit: the same needle with spaces and punctuation removed. That second score
 * is planned, and it is computed on the full response before highlights are trimmed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const searchType = process.env.EXA_SEARCH_TYPE === 'auto' ? 'auto' : 'lite';
const outRel = process.env.EXA_OUT || 'out';
if (outRel.includes('..') || path.isAbsolute(outRel)) throw new Error('EXA_OUT must stay inside the repo');
const OUT = path.join(ROOT, outRel);
fs.mkdirSync(OUT, { recursive: true });
const key = process.env.EXA_API_KEY;
if (!key || String(key).trim().length < 20) throw new Error('Set EXA_API_KEY');
const SPEND_CAP = Number(process.env.EXA_SPEND_CAP || 3);

const TASKS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tasks.json'), 'utf8'));

function assertFair(tasks) {
  const problems = [];
  for (const task of tasks) {
    const host = new URL(task.sourceUrl).hostname.toLowerCase().replace(/^www\./, '');
    const objective = task.objective.toLowerCase();
    const needle = String(task.needle).toLowerCase();
    if (!needle) problems.push(task.id + ' empty needle');
    if (objective.includes(needle)) problems.push(task.id + ' objective contains needle');
    if (objective.includes(host)) problems.push(task.id + ' objective contains hostname');
    const texts = [task.query, ...(task.follow || [])];
    for (const text of texts) {
      if (String(text).toLowerCase().includes(needle)) problems.push(task.id + ' query or follow contains needle');
      if (String(text).toLowerCase().includes(host)) problems.push(task.id + ' query or follow contains hostname');
    }
    if (!Array.isArray(task.follow) || task.follow.length !== 2) problems.push(task.id + ' follow count');
  }
  if (tasks.length !== 20) problems.push('task count ' + tasks.length);
  if (problems.length) {
    console.error(problems.join('\n'));
    throw new Error('fairness check failed');
  }
}
assertFair(TASKS);

const logPath = path.join(OUT, 'calls.jsonl');
const progressPath = path.join(OUT, 'progress.log');
fs.writeFileSync(logPath, '');
function log(line) {
  fs.appendFileSync(progressPath, line + '\n');
  console.log(line);
}

function percentile(values, p) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const idx = (s.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return s[lo];
  return s[lo] + (s[hi] - s[lo]) * (idx - lo);
}

function round(n) {
  return n == null ? null : Math.round(n * 10) / 10;
}

function fold(value) {
  return String(value).toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '');
}

function locate(json, needle) {
  const n = String(needle).toLowerCase();
  const folded = fold(needle);
  const results = json.results || [];
  let strict = null;
  let loose = null;
  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    const highlights = Array.isArray(r.highlights) ? r.highlights : [];
    const blob = [r.title || '', r.url || '', ...highlights].join('\n');
    if (!strict && n && blob.toLowerCase().includes(n)) {
      strict = { found: needle, needleIndex: i, needleUrl: r.url || '' };
    }
    if (!loose && folded && fold(blob).includes(folded)) {
      loose = { looseNeedleIndex: i, looseNeedleUrl: r.url || '' };
    }
  }
  return {
    hit: Boolean(strict),
    found: strict ? strict.found : null,
    needleIndex: strict ? strict.needleIndex : null,
    needleUrl: strict ? strict.needleUrl : null,
    looseHit: Boolean(strict || loose),
    looseNeedleIndex: strict ? strict.needleIndex : (loose ? loose.looseNeedleIndex : null),
    looseNeedleUrl: strict ? strict.needleUrl : (loose ? loose.looseNeedleUrl : null),
  };
}

function tops(json) {
  return (json.results || []).slice(0, 5).map((r) => ({
    title: r.title || '',
    url: r.url || '',
    highlights: (Array.isArray(r.highlights) ? r.highlights : []).join('\n').slice(0, 1500),
  }));
}

const highlightMode = { highlights: { maxCharacters: 1500 } };
let spent = 0;
let stopped = false;

async function search(body, tag) {
  const t0 = performance.now();
  let status = 0;
  let json = {};
  let error = null;
  try {
    const res = await fetch('https://api.exa.ai/search', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(25000),
    });
    status = res.status;
    const text = await res.text();
    try { json = JSON.parse(text); } catch { json = { error: text.slice(0, 300) }; }
    if (!res.ok) error = json.error || json.message || `http ${status}`;
  } catch (err) {
    error = err.name === 'TimeoutError' ? 'timeout' : String(err.message || err).slice(0, 200);
  }
  const clientMs = performance.now() - t0;
  const cost = json.costDollars && typeof json.costDollars.total === 'number' ? json.costDollars.total : 0;
  spent += cost;
  const judged = locate(json, body._needle || '');
  const row = {
    tag,
    status,
    error,
    clientMs: round(clientMs),
    searchTime: typeof json.searchTime === 'number' ? json.searchTime : null,
    cost,
    requestId: json.requestId || null,
    resolvedSearchType: json.resolvedSearchType || null,
    nResults: (json.results || []).length,
    hit: judged.hit,
    found: judged.found,
    needleIndex: judged.needleIndex,
    needleUrl: judged.needleUrl,
    looseHit: judged.looseHit,
    looseNeedleIndex: judged.looseNeedleIndex,
    looseNeedleUrl: judged.looseNeedleUrl,
    tops: tops(json),
    excerpt: (json.results || []).slice(0, 5).map((r) => [r.title, r.url, ...(r.highlights || [])].join('\n')).join('\n').slice(0, 500),
    query: body.query,
    hasObjective: Boolean(body.objective),
  };
  fs.appendFileSync(logPath, JSON.stringify(row) + '\n');
  if (spent > SPEND_CAP) stopped = true;
  return row;
}

async function timed(body, tag) {
  if (stopped) return { status: 0, error: 'spend cap', hit: false, clientMs: null, searchTime: null, skipped: true };
  let row = await search(body, tag);
  if (!stopped && (row.status === 429 || row.status >= 500 || row.error === 'timeout')) {
    await new Promise((r) => setTimeout(r, 2000));
    if (stopped) return row;
    row = await search(body, tag + ':retry');
    row.retried = true;
  }
  return row;
}

async function place() {
  try {
    const res = await fetch('https://ipinfo.io/json', { signal: AbortSignal.timeout(8000) });
    const j = await res.json();
    return { city: j.city || null, region: j.region || null, country: j.country || null, timezone: j.timezone || null, org: j.org || null };
  } catch (err) {
    return { error: String(err.message || err).slice(0, 120) };
  }
}

const placeInfo = await place();
log(`start ${new Date().toISOString()} tz=${Intl.DateTimeFormat().resolvedOptions().timeZone} place=${JSON.stringify(placeInfo)}`);

const warmup = await timed({
  query: 'rfc 9110 status codes',
  type: searchType,
  numResults: 5,
  contents: highlightMode,
  _needle: '',
}, 'warmup');
log(`warmup status=${warmup.status} clientMs=${warmup.clientMs} searchTime=${warmup.searchTime} err=${warmup.error || ''} spent=${round(spent)}`);
if (warmup.status !== 200) throw new Error('warmup failed');
if (stopped) throw new Error('spend cap during warmup');

const calls = [];

log('main: highlights, with and without objective');
for (let ti = 0; ti < TASKS.length; ti++) {
  const task = TASKS[ti];
  for (let run = 1; run <= 5; run++) {
    if (stopped) break;
    let order = ['without', 'with'];
    if ((ti + run) % 2 === 1) order = ['with', 'without'];
    for (const cond of order) {
      if (stopped) break;
      const body = {
        query: task.query,
        type: searchType,
        numResults: 5,
        contents: highlightMode,
        _needle: task.needle,
      };
      if (cond === 'with') body.objective = task.objective;
      const row = await timed(body, `main:${task.id}:${cond}:${run}`);
      if (row.skipped) continue;
      calls.push({ kind: 'main', id: task.id, cond, run, ...row, retried: row.retried || false });
      log(`main ${task.id} ${cond} r${run} client=${row.clientMs} search=${row.searchTime} hit=${row.hit} loose=${row.looseHit} idx=${row.needleIndex} http=${row.status} spent=${round(spent)}`);
    }
  }
  if (stopped) break;
}

log('follow-ups from first timed call');
const chains = [];
for (const task of TASKS) {
  for (const cond of ['without', 'with']) {
    const run1rows = calls.filter((c) => c.kind === 'main' && c.id === task.id && c.cond === cond && c.run === 1);
    const first = run1rows.find((c) => !String(c.tag).endsWith(':retry')) || run1rows[0];
    const turns = [{
      turn: 1,
      query: task.query,
      hit: first ? first.hit : false,
      clientMs: first ? first.clientMs : null,
      status: first ? first.status : 0,
      needleIndex: first ? first.needleIndex : null,
      needleUrl: first ? first.needleUrl : null,
    }];
    let resolved = Boolean(first && first.hit);
    if (!resolved && first) {
      for (let i = 0; i < task.follow.length; i++) {
        if (stopped) break;
        const body = {
          query: task.follow[i],
          type: searchType,
          numResults: 5,
          contents: highlightMode,
          _needle: task.needle,
        };
        if (cond === 'with') body.objective = task.objective;
        const row = await timed(body, `follow:${task.id}:${cond}:${i + 2}`);
        if (row.skipped) break;
        turns.push({
          turn: i + 2,
          query: task.follow[i],
          hit: row.hit,
          clientMs: row.clientMs,
          status: row.status,
          needleIndex: row.needleIndex,
          needleUrl: row.needleUrl,
          tops: (row.tops || []).map((t) => ({ title: t.title, url: t.url })),
        });
        log(`follow ${task.id} ${cond} t${i + 2} hit=${row.hit} http=${row.status} spent=${round(spent)}`);
        if (row.hit) {
          resolved = true;
          break;
        }
      }
    }
    const used = !first ? 0 : (resolved ? turns.length : 3);
    chains.push({ id: task.id, cond, resolved: Boolean(first) && resolved, searches: used, turns });
  }
}

function okLatency(c) {
  return c.status === 200 && !c.retried && typeof c.clientMs === 'number';
}

function pack(rows, field) {
  const vals = rows.map((r) => r[field]).filter((n) => typeof n === 'number');
  return {
    n: vals.length,
    p50: round(percentile(vals, 0.5)),
    p95: round(percentile(vals, 0.95)),
    min: vals.length ? round(Math.min(...vals)) : null,
    max: vals.length ? round(Math.max(...vals)) : null,
  };
}

const mainOk = calls.filter((c) => c.kind === 'main' && okLatency(c));
const byCond = {};
for (const cond of ['without', 'with']) {
  const rows = mainOk.filter((c) => c.cond === cond);
  byCond[cond] = { clientMs: pack(rows, 'clientMs'), searchTime: pack(rows, 'searchTime') };
}

const perTask = TASKS.map((task) => {
  const row = { id: task.id };
  for (const cond of ['without', 'with']) {
    const rows = mainOk.filter((c) => c.id === task.id && c.cond === cond);
    const chain = chains.find((c) => c.id === task.id && c.cond === cond);
    const run1rows = calls.filter((c) => c.kind === 'main' && c.id === task.id && c.cond === cond && c.run === 1);
    const run1 = run1rows.find((c) => !String(c.tag).endsWith(':retry')) || run1rows[0];
    row[cond] = {
      turn1Hits: rows.filter((r) => r.hit).length,
      turn1LooseHits: rows.filter((r) => r.looseHit).length,
      turn1N: rows.length,
      clientP50: pack(rows, 'clientMs').p50,
      searchP50: pack(rows, 'searchTime').p50,
      searches: chain ? chain.searches : null,
      resolved: chain ? chain.resolved : null,
      topUrl: run1 && run1.tops && run1.tops[0] ? run1.tops[0].url : null,
    };
  }
  return row;
});

function sum(nums) {
  return nums.reduce((a, b) => a + b, 0);
}

const summary = {
  startedNote: 'Needles and objectives stay frozen in tasks.json. Follow-ups stop on the exact string. looseHit ignores spaces and punctuation and is scored on the full response.',
  when: new Date().toISOString(),
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  place: placeInfo,
  type: searchType,
  numResults: 5,
  highlights: highlightMode,
  stoppedForSpend: stopped,
  latencyMethod: 'Linear interpolation percentile. Samples are HTTP 200 and not retries. clientMs includes DNS, TLS, and body parse on this machine. searchTime is Exa response field, unconverted.',
  main: byCond,
  turns: {
    firstSearchHitsWithout: sum(perTask.map((t) => t.without.turn1Hits)),
    firstSearchNWithout: sum(perTask.map((t) => t.without.turn1N)),
    firstSearchHitsWith: sum(perTask.map((t) => t.with.turn1Hits)),
    firstSearchNWith: sum(perTask.map((t) => t.with.turn1N)),
    firstSearchLooseHitsWithout: sum(perTask.map((t) => t.without.turn1LooseHits)),
    firstSearchLooseHitsWith: sum(perTask.map((t) => t.with.turn1LooseHits)),
    totalSearchesWithout: sum(chains.filter((c) => c.cond === 'without').map((c) => c.searches)),
    totalSearchesWith: sum(chains.filter((c) => c.cond === 'with').map((c) => c.searches)),
    unresolvedWithout: chains.filter((c) => c.cond === 'without' && !c.resolved).length,
    unresolvedWith: chains.filter((c) => c.cond === 'with' && !c.resolved).length,
    tasks: TASKS.length,
  },
  perTask,
  chains,
  spentDollars: round(spent),
  httpErrors: calls.filter((c) => c.status !== 200).length,
};

fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
log(`done spent=$${summary.spentDollars} errors=${summary.httpErrors} stopped=${stopped}`);
log(JSON.stringify({ main: summary.main, turns: summary.turns, place: summary.place }));
if (stopped) process.exitCode = 2;
