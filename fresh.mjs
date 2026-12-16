import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'data', 'fresh-2026-12-16');
const SEED = 20261216;
const SPEND_CAP = Number(process.env.EXA_SPEND_CAP || 15);
const Z95 = 1.959963984540054;
const FRESH_ARMS = ['lite_none', 'lite_objective', 'deeplite_none', 'deeplite_objective'];
const CONTROL_ARMS = ['lite_none', 'lite_objective'];
const SHARED_HOSTS = new Set(['github.com', 'raw.githubusercontent.com', 'docs.rs']);

function readKey() {
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) throw new Error('EXA_API_KEY missing');
  let key = '';
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith('EXA_API_KEY=')) key = trimmed.slice('EXA_API_KEY='.length).trim();
  }
  if (key.length < 20) throw new Error('EXA_API_KEY missing');
  return key;
}

function hostnameOf(url) {
  return new URL(url).hostname.toLowerCase();
}

function bareHost(url) {
  return hostnameOf(url).replace(/^www\./, '');
}

function assertFair(task) {
  const host = bareHost(task.sourceUrl);
  const banned = [task.needle, task.version, host].filter(Boolean);
  const pieces = [task.query, ...(task.follow || []), task.objective || ''];
  for (const piece of pieces) {
    const lower = String(piece).toLowerCase();
    for (const item of banned) {
      if (lower.includes(String(item).toLowerCase())) {
        throw new Error('unfair ' + task.id);
      }
    }
  }
}

const freshTasks = JSON.parse(fs.readFileSync(path.join(ROOT, 'tasks-fresh.json'), 'utf8')).map((task) => ({ ...task, set: 'fresh' }));
const controlTasks = JSON.parse(fs.readFileSync(path.join(ROOT, 'tasks.json'), 'utf8')).map((task) => ({ ...task, set: 'control' }));
if (freshTasks.length !== 30) throw new Error('expected 30 fresh tasks');
if (controlTasks.length !== 20) throw new Error('expected 20 control tasks');
for (const task of freshTasks) assertFair(task);

const key = readKey();
fs.mkdirSync(OUT, { recursive: true });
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

function summaryText(json) {
  const parts = [];
  if (typeof json.summary === 'string') parts.push(json.summary);
  if (json.output != null) parts.push(typeof json.output === 'string' ? json.output : JSON.stringify(json.output));
  for (const result of json.results || []) {
    if (typeof result.summary === 'string') parts.push(result.summary);
  }
  return parts.join('\n');
}

function locate(json, needle) {
  const n = String(needle).toLowerCase();
  const folded = fold(needle);
  const results = json.results || [];
  const places = {
    summary: summaryText(json),
    highlight: results.flatMap((result) => (Array.isArray(result.highlights) ? result.highlights : [])).join('\n'),
    title: results.map((result) => result.title || '').join('\n'),
    url: results.map((result) => result.url || '').join('\n'),
    text: results.map((result) => result.text || '').join('\n'),
  };
  const where = {};
  const looseWhere = {};
  let strict = false;
  let loose = false;
  for (const [place, blob] of Object.entries(places)) {
    const exact = Boolean(n && blob.toLowerCase().includes(n));
    const tolerant = Boolean(folded && fold(blob).includes(folded));
    where[place] = exact;
    looseWhere[place] = exact || tolerant;
    if (exact) strict = true;
    if (exact || tolerant) loose = true;
  }
  let strictHit = null;
  let looseHit = null;
  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const highlights = Array.isArray(result.highlights) ? result.highlights : [];
    const blob = [result.title || '', result.url || '', result.summary || '', result.text || '', ...highlights].join('\n');
    if (!strictHit && n && blob.toLowerCase().includes(n)) {
      strictHit = { found: needle, needleIndex: i, needleUrl: result.url || '' };
    }
    if (!looseHit && folded && fold(blob).includes(folded)) {
      looseHit = { looseNeedleIndex: i, looseNeedleUrl: result.url || '' };
    }
  }
  if (!strictHit && where.summary) strictHit = { found: needle, needleIndex: null, needleUrl: '' };
  if (!looseHit && (looseWhere.summary)) looseHit = { looseNeedleIndex: null, looseNeedleUrl: '' };
  return {
    hit: Boolean(strict),
    found: strictHit ? strictHit.found : null,
    needleIndex: strictHit ? strictHit.needleIndex : null,
    needleUrl: strictHit ? strictHit.needleUrl : null,
    looseHit: Boolean(strict || loose),
    looseNeedleIndex: strictHit ? strictHit.needleIndex : (looseHit ? looseHit.looseNeedleIndex : null),
    looseNeedleUrl: strictHit ? strictHit.needleUrl : (looseHit ? looseHit.looseNeedleUrl : null),
    hitInSummary: where.summary,
    hitInHighlight: where.highlight,
    hitInTitle: where.title,
    hitInUrl: where.url,
    hitInText: where.text,
  };
}

function tops(json) {
  return (json.results || []).slice(0, 5).map((result) => ({
    title: result.title || '',
    url: result.url || '',
    highlights: (Array.isArray(result.highlights) ? result.highlights : []).join('\n').slice(0, 1500),
  }));
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, rand) {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function armSpec(arm) {
  return {
    type: arm.startsWith('deeplite') ? 'deep-lite' : 'lite',
    objective: arm.endsWith('objective'),
  };
}

const highlightMode = { highlights: { maxCharacters: 1500 } };
let spent = 0;
let stopped = false;
const noticeBag = [];

function noteList(value, kind, tag) {
  if (!Array.isArray(value) || value.length === 0) return;
  for (const item of value) {
    const code = typeof item === 'string' ? item : (item && (item.code || item.type || item.message)) || 'unknown';
    noticeBag.push({ kind, code: String(code), tag });
  }
}

async function search(body, meta) {
  const needle = body._needle || '';
  const payload = {
    query: body.query,
    type: body.type,
    numResults: body.numResults,
    contents: body.contents,
  };
  if (body.objective) payload.objective = body.objective;
  const t0 = performance.now();
  let status = 0;
  let json = {};
  let error = null;
  try {
    const res = await fetch('https://api.exa.ai/search', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key },
      body: JSON.stringify(payload),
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
  const judged = locate(json, needle);
  noteList(json.warnings, 'warning', meta.tag);
  noteList(json.notices, 'notice', meta.tag);
  const row = {
    tag: meta.tag,
    set: meta.set,
    arm: meta.arm,
    task: meta.task,
    run: meta.run,
    kind: meta.kind,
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
    hitInSummary: judged.hitInSummary,
    hitInHighlight: judged.hitInHighlight,
    hitInTitle: judged.hitInTitle,
    hitInUrl: judged.hitInUrl,
    hitInText: judged.hitInText,
    warnings: Array.isArray(json.warnings) ? json.warnings : [],
    notices: Array.isArray(json.notices) ? json.notices : [],
    tops: tops(json),
    query: body.query,
    hasObjective: Boolean(body.objective),
    retried: Boolean(meta.retry),
  };
  fs.appendFileSync(logPath, JSON.stringify(row) + '\n');
  if (spent > SPEND_CAP) stopped = true;
  return row;
}

async function timed(body, meta) {
  if (stopped) return { status: 0, error: 'spend cap', hit: false, looseHit: false, clientMs: null, searchTime: null, skipped: true, tops: [] };
  let row = await search(body, meta);
  if (!stopped && (row.status === 429 || row.status >= 500 || row.error === 'timeout')) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    if (stopped) return row;
    row = await search(body, { ...meta, tag: meta.tag + ':retry', retry: true });
    row.retried = true;
  }
  return row;
}

function bodyFor(task, arm, query) {
  const spec = armSpec(arm);
  const body = {
    query,
    type: spec.type,
    numResults: 5,
    contents: highlightMode,
    _needle: task.needle,
  };
  if (spec.objective) body.objective = task.objective;
  return body;
}

function official(row, task) {
  const raw = row.tops && row.tops[0] && row.tops[0].url;
  if (!raw) return false;
  let page;
  let source;
  try {
    page = new URL(raw);
    source = new URL(task.sourceUrl);
  } catch {
    return false;
  }
  if (task.set === 'control') return page.hostname.toLowerCase() === source.hostname.toLowerCase();
  const host = page.hostname.toLowerCase().replace(/^www\./, '');
  const pathName = decodeURIComponent(page.pathname).toLowerCase();
  const sourceHost = source.hostname.toLowerCase().replace(/^www\./, '');
  if (sourceHost === 'github.com' || sourceHost === 'raw.githubusercontent.com') {
    const parts = source.pathname.split('/').filter(Boolean);
    if (parts.length >= 2) {
      const owner = decodeURIComponent(parts[0]).toLowerCase();
      const repo = decodeURIComponent(parts[1]).toLowerCase();
      if ((host === 'github.com' || host === 'raw.githubusercontent.com') && pathName.includes('/' + owner + '/' + repo)) return true;
    }
  }
  if (host === 'docs.rs' && task.package) {
    const pkg = String(task.package).toLowerCase();
    if (pathName === '/' + pkg || pathName.startsWith('/' + pkg + '/')) return true;
  }
  for (const item of task.officialHosts || []) {
    const listed = String(item).toLowerCase().replace(/^www\./, '');
    if (SHARED_HOSTS.has(listed)) continue;
    if (host === listed) return true;
  }
  if (!SHARED_HOSTS.has(sourceHost) && host === sourceHost) return true;
  return false;
}

async function place() {
  try {
    const res = await fetch('https://ipinfo.io/json', { signal: AbortSignal.timeout(8000) });
    const info = await res.json();
    return { city: info.city || null, region: info.region || null, country: info.country || null, timezone: info.timezone || null, org: info.org || null };
  } catch (err) {
    return { error: String(err.message || err).slice(0, 120) };
  }
}

const rand = mulberry32(SEED);
const placeInfo = await place();
const startedAt = new Date().toISOString();
log(`start ${startedAt} tz=${Intl.DateTimeFormat().resolvedOptions().timeZone} place=${JSON.stringify(placeInfo)} seed=${SEED}`);

const warmup = await timed({
  query: 'rfc 9110 status codes',
  type: 'lite',
  numResults: 5,
  contents: highlightMode,
  _needle: '',
}, { tag: 'warmup', set: '', arm: 'warmup', task: '', run: 0, kind: 'warmup' });
log(`warmup status=${warmup.status} clientMs=${warmup.clientMs} searchTime=${warmup.searchTime} err=${warmup.error || ''} spent=${round(spent)}`);
if (warmup.status !== 200) throw new Error('warmup failed');
if (stopped) throw new Error('spend cap during warmup');

const calls = [];
const follows = [];
const chains = [];
const queueItems = [
  ...freshTasks.map((task) => ({ task, arms: FRESH_ARMS })),
  ...controlTasks.map((task) => ({ task, arms: CONTROL_ARMS })),
];

for (let run = 1; run <= 5; run++) {
  if (stopped) break;
  const queue = shuffle(queueItems, rand);
  for (const item of queue) {
    if (stopped) break;
    const task = item.task;
    const order = shuffle(item.arms, rand);
    for (const arm of order) {
      if (stopped) break;
      const row = await timed(bodyFor(task, arm, task.query), {
        tag: `main:${task.set}:${task.id}:${arm}:${run}`,
        set: task.set,
        arm,
        task: task.id,
        run,
        kind: 'main',
      });
      if (row.skipped) continue;
      calls.push(row);
      log(`main ${task.set} ${task.id} ${arm} r${run} client=${row.clientMs} search=${row.searchTime} hit=${row.hit} loose=${row.looseHit} http=${row.status} spent=${round(spent)}`);
      if (run !== 1) continue;
      let searches = 1;
      let resolved = Boolean(row.hit);
      if (!resolved) {
        let turn = 2;
        for (const follow of task.follow || []) {
          if (stopped || resolved || searches >= 3) break;
          const followRow = await timed(bodyFor(task, arm, follow), {
            tag: `follow:${task.set}:${task.id}:${arm}:${turn}`,
            set: task.set,
            arm,
            task: task.id,
            run: 1,
            kind: 'follow',
          });
          if (followRow.skipped) break;
          follows.push(followRow);
          searches += 1;
          log(`follow ${task.set} ${task.id} ${arm} t${turn} hit=${followRow.hit} http=${followRow.status} spent=${round(spent)}`);
          if (followRow.hit) resolved = true;
          turn += 1;
        }
      }
      chains.push({ set: task.set, id: task.id, arm, searches, resolved });
    }
  }
}

function finalMains() {
  const groups = new Map();
  for (const row of calls) {
    if (row.kind !== 'main') continue;
    const base = String(row.tag).replace(/:retry$/, '');
    const prev = groups.get(base);
    if (!prev || row.retried) groups.set(base, row);
  }
  return [...groups.values()];
}

function taskKey(set, id) {
  return set + ':' + id;
}

function keptMain(setName, arm) {
  return finalMains().filter((row) => row.set === setName && row.arm === arm && row.status === 200);
}

function wilson(hits, n) {
  if (!n) return { low: null, high: null };
  const p = hits / n;
  const z2 = Z95 * Z95;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const margin = (Z95 * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denom;
  return { low: center - margin, high: center + margin };
}

function binom(n, k) {
  if (k < 0 || k > n) return 0;
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return c;
}

function signTest(better, worse) {
  const n = better + worse;
  if (!n) return { n: 0, better, worse, p: 1 };
  const k = Math.min(better, worse);
  let sum = 0;
  for (let i = 0; i <= k; i++) sum += binom(n, i);
  const p = Math.min(1, (2 * sum) / (2 ** n));
  return { n, better, worse, p };
}

function pack(rows, field) {
  const vals = rows.map((row) => row[field]).filter((n) => typeof n === 'number');
  return { n: vals.length, p50: round(percentile(vals, 0.5)), p95: round(percentile(vals, 0.95)) };
}

function meanCost(rows) {
  const vals = rows.map((row) => row.cost).filter((n) => typeof n === 'number');
  if (!vals.length) return null;
  return Math.round((vals.reduce((sum, n) => sum + n, 0) / vals.length) * 10000) / 10000;
}

function urlsOf(row) {
  return (row.tops || []).map((item) => item.url || '');
}

const allTasks = [...freshTasks, ...controlTasks];
const byTask = {};
for (const task of allTasks) byTask[taskKey(task.set, task.id)] = {};

function armStatsFor(setName, arms) {
  const stats = {};
  const tasks = allTasks.filter((task) => task.set === setName);
  for (const arm of arms) {
    const rows = keptMain(setName, arm);
    const latencyRows = rows.filter((row) => !row.retried);
    const strictHits = rows.filter((row) => row.hit).length;
    const looseHits = rows.filter((row) => row.looseHit).length;
    let officialHits = 0;
    const locations = { summary: 0, highlight: 0, title: 0, url: 0, text: 0 };
    for (const row of rows) {
      const task = tasks.find((item) => item.id === row.task);
      const isOfficial = official(row, task);
      if (isOfficial) officialHits += 1;
      const key = taskKey(setName, row.task);
      if (!byTask[key][arm]) byTask[key][arm] = { strict: 0, loose: 0, official: 0, n: 0 };
      byTask[key][arm].n += 1;
      if (row.hit) byTask[key][arm].strict += 1;
      if (row.looseHit) byTask[key][arm].loose += 1;
      if (isOfficial) byTask[key][arm].official += 1;
      if (row.hit && row.hitInSummary) locations.summary += 1;
      if (row.hit && row.hitInHighlight) locations.highlight += 1;
      if (row.hit && row.hitInTitle) locations.title += 1;
      if (row.hit && row.hitInUrl) locations.url += 1;
      if (row.hit && row.hitInText) locations.text += 1;
    }
    const chainRows = chains.filter((chain) => chain.set === setName && chain.arm === arm);
    const types = {};
    for (const row of rows) {
      const label = row.resolvedSearchType || '(empty)';
      types[label] = (types[label] || 0) + 1;
    }
    stats[arm] = {
      firstN: rows.length,
      strictHits,
      strictWilson: wilson(strictHits, rows.length),
      looseHits,
      looseWilson: wilson(looseHits, rows.length),
      officialHits,
      searches: chainRows.reduce((sum, chain) => sum + chain.searches, 0),
      unresolved: chainRows.filter((chain) => !chain.resolved).length,
      searchTime: pack(latencyRows, 'searchTime'),
      clientMs: pack(latencyRows, 'clientMs'),
      costPerSearch: meanCost(latencyRows),
      locations,
      resolvedSearchType: types,
    };
  }
  return stats;
}

function compare(setName, arm, baseline) {
  const tasks = allTasks.filter((task) => task.set === setName);
  let better = 0;
  let worse = 0;
  let tied = 0;
  let skipped = 0;
  const details = [];
  for (const task of tasks) {
    const key = taskKey(setName, task.id);
    const a = byTask[key][arm];
    const b = byTask[key][baseline];
    const an = a ? a.n : 0;
    const bn = b ? b.n : 0;
    if (an !== bn) {
      skipped += 1;
      details.push({ id: task.id, armHits: a ? a.strict : 0, baselineHits: b ? b.strict : 0, relation: 'skipped' });
      continue;
    }
    const armHits = a ? a.strict : 0;
    const baselineHits = b ? b.strict : 0;
    const relation = armHits > baselineHits ? 'better' : armHits < baselineHits ? 'worse' : 'tied';
    if (relation === 'better') better += 1;
    else if (relation === 'worse') worse += 1;
    else tied += 1;
    details.push({ id: task.id, armHits, baselineHits, relation });
  }
  return { better, worse, tied, skipped, sign: signTest(better, worse), tasks: details };
}

function taskRateGain(task, withArm, noneArm) {
  const cellWith = byTask[taskKey(task.set, task.id)][withArm];
  const cellNone = byTask[taskKey(task.set, task.id)][noneArm];
  if (!cellWith || !cellNone || !cellWith.n || !cellNone.n) return null;
  return cellWith.strict / cellWith.n - cellNone.strict / cellNone.n;
}

function meanGain(tasks, withArm, noneArm) {
  const gains = tasks.map((task) => taskRateGain(task, withArm, noneArm)).filter((n) => n != null);
  if (!gains.length) return null;
  return gains.reduce((sum, n) => sum + n, 0) / gains.length;
}

function sampleTasks(tasks, rand) {
  const picked = [];
  for (let i = 0; i < tasks.length; i++) picked.push(tasks[Math.floor(rand() * tasks.length)]);
  return picked;
}

const freshStats = armStatsFor('fresh', FRESH_ARMS);
const controlStats = armStatsFor('control', CONTROL_ARMS);

const versus = {
  fresh_lite_objective_vs_lite_none: compare('fresh', 'lite_objective', 'lite_none'),
  fresh_deeplite_objective_vs_deeplite_none: compare('fresh', 'deeplite_objective', 'deeplite_none'),
  fresh_deeplite_none_vs_lite_none: compare('fresh', 'deeplite_none', 'lite_none'),
  fresh_deeplite_objective_vs_lite_objective: compare('fresh', 'deeplite_objective', 'lite_objective'),
  control_lite_objective_vs_lite_none: compare('control', 'lite_objective', 'lite_none'),
};

const bootRand = mulberry32(SEED);
const bootDiffs = [];
for (let i = 0; i < 10000; i++) {
  const freshGain = meanGain(sampleTasks(freshTasks, bootRand), 'lite_objective', 'lite_none');
  const controlGain = meanGain(sampleTasks(controlTasks, bootRand), 'lite_objective', 'lite_none');
  bootDiffs.push((freshGain == null ? 0 : freshGain) - (controlGain == null ? 0 : controlGain));
}
const observedFreshGain = meanGain(freshTasks, 'lite_objective', 'lite_none');
const observedControlGain = meanGain(controlTasks, 'lite_objective', 'lite_none');
const h2 = {
  freshGain: observedFreshGain,
  controlGain: observedControlGain,
  difference: (observedFreshGain == null || observedControlGain == null) ? null : observedFreshGain - observedControlGain,
  low: percentile(bootDiffs, 0.025),
  high: percentile(bootDiffs, 0.975),
  resamples: 10000,
  seed: SEED,
};

function cacheCheck(setName, noneArm, objArm) {
  const tasks = allTasks.filter((task) => task.set === setName);
  let identical = 0;
  let pairs = 0;
  for (const task of tasks) {
    for (let run = 1; run <= 5; run++) {
      const noneRow = finalMains().find((row) => row.set === setName && row.task === task.id && row.arm === noneArm && row.run === run && row.status === 200);
      const objRow = finalMains().find((row) => row.set === setName && row.task === task.id && row.arm === objArm && row.run === run && row.status === 200);
      if (!noneRow || !objRow) continue;
      pairs += 1;
      if (urlsOf(noneRow).join('\n') === urlsOf(objRow).join('\n')) identical += 1;
    }
  }
  return { identical, pairs };
}

const cache = {
  fresh_lite: cacheCheck('fresh', 'lite_none', 'lite_objective'),
  fresh_deeplite: cacheCheck('fresh', 'deeplite_none', 'deeplite_objective'),
  control_lite: cacheCheck('control', 'lite_none', 'lite_objective'),
};

function splitStats(groupOf) {
  const out = {};
  for (const arm of FRESH_ARMS) {
    out[arm] = {};
    for (const task of freshTasks) {
      const group = groupOf(task);
      if (!out[arm][group]) out[arm][group] = { strict: 0, n: 0 };
      const cell = byTask[taskKey('fresh', task.id)][arm];
      if (!cell) continue;
      out[arm][group].strict += cell.strict;
      out[arm][group].n += cell.n;
    }
  }
  return out;
}

const byAge = splitStats((task) => (task.daysOld <= 7 ? '0-7' : '8-14'));
const byKind = splitStats((task) => task.kind);

const endedAt = new Date().toISOString();
const httpErrors = [...calls, ...follows].filter((row) => row.status !== 200).length;
const summary = {
  startedAt,
  endedAt,
  timezone: 'Asia/Kolkata',
  place: placeInfo,
  seed: SEED,
  numResults: 5,
  stoppedForSpend: stopped,
  spendCap: SPEND_CAP,
  spentDollars: Math.round(spent * 10000) / 10000,
  httpErrors,
  fresh: freshStats,
  control: controlStats,
  versus,
  h2,
  cache,
  byAge,
  byKind,
  notices: noticeBag,
  chains,
  perTask: allTasks.map((task) => ({
    set: task.set,
    id: task.id,
    kind: task.kind || null,
    daysOld: task.daysOld == null ? null : task.daysOld,
    arms: byTask[taskKey(task.set, task.id)],
  })),
};

fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));

function pct(interval) {
  if (!interval || interval.low == null) return '';
  return ' (' + interval.low.toFixed(3) + ' to ' + interval.high.toFixed(3) + ')';
}

function ist(iso) {
  return new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false });
}

function rate(stats, arm) {
  const row = stats[arm];
  if (!row || !row.firstN) return null;
  return row.strictHits / row.firstN;
}

const lines = [];
lines.push('# Fresh package results');
lines.push('');
lines.push('Pre-registered in FRESH.md. tasks.json, run.mjs and arms.mjs were not edited. Started ' + ist(startedAt) + ' IST. Ended ' + ist(endedAt) + ' IST.');
lines.push('Place country: ' + (placeInfo.country || '') + '. Network: ' + (placeInfo.org || '') + '.');
lines.push('HTTP errors among scored attempts, excluding the discarded warmup: ' + httpErrors + '. Spend ' + summary.spentDollars + ' dollars. Cap ' + SPEND_CAP + ' dollars. Stopped for spend: ' + stopped + '.');
lines.push('');
lines.push('## First-search hits');
lines.push('');
lines.push('Wilson intervals are on the proportion, 95%. A complete fresh arm has 150 first searches. A complete control arm has 100.');
lines.push('');
lines.push('| Set | Arm | Strict | Format-tolerant | Top-1 official | Run-1 searches |');
lines.push('|---|---|---|---|---|---|');
for (const [setName, stats, arms] of [['fresh', freshStats, FRESH_ARMS], ['control', controlStats, CONTROL_ARMS]]) {
  for (const arm of arms) {
    const row = stats[arm];
    lines.push('| ' + [setName, arm, row.strictHits + ' of ' + row.firstN + pct(row.strictWilson), row.looseHits + ' of ' + row.firstN + pct(row.looseWilson), row.officialHits + ' of ' + row.firstN, row.searches].join(' | ') + ' |');
  }
}
lines.push('');
lines.push('## Latency and cost');
lines.push('');
lines.push('First-search calls, HTTP 200, retries excluded. Times are milliseconds. Cost is the mean of costDollars.total, in dollars.');
lines.push('');
lines.push('| Set | Arm | searchTime p50 | searchTime p95 | Round trip p50 | Round trip p95 | Cost per search |');
lines.push('|---|---|---|---|---|---|---|');
for (const [setName, stats, arms] of [['fresh', freshStats, FRESH_ARMS], ['control', controlStats, CONTROL_ARMS]]) {
  for (const arm of arms) {
    const row = stats[arm];
    lines.push('| ' + [setName, arm, row.searchTime.p50, row.searchTime.p95, row.clientMs.p50, row.clientMs.p95, row.costPerSearch].join(' | ') + ' |');
  }
}
lines.push('');
lines.push('## Paired strict hits');
lines.push('');
lines.push('Each task sums its first searches. A task is left out when the two arms do not have the same number of HTTP 200 first searches. Tied tasks are left out of the sign test. The p value is the exact two-sided sign test.');
lines.push('');
lines.push('| Comparison | Better | Worse | Tied | Skipped | Sign-test p |');
lines.push('|---|---|---|---|---|---|');
for (const [name, row] of Object.entries(versus)) {
  lines.push('| ' + [name, row.better, row.worse, row.tied, row.skipped, row.sign.p.toFixed(4)].join(' | ') + ' |');
}
lines.push('');
lines.push('## Objective gain, fresh minus control');
lines.push('');
lines.push('Gain is the mean, across tasks, of the per-task strict hit rate with the objective minus the rate without it, on lite. The difference is the fresh gain minus the control gain. The interval is the 2.5 and 97.5 percentiles of 10000 task resamples from mulberry32 seed ' + SEED + '.');
lines.push('');
lines.push('| Fresh gain | Control gain | Difference | 95% interval |');
lines.push('|---|---|---|---|');
lines.push('| ' + [h2.freshGain, h2.controlGain, h2.difference, (h2.low == null ? '' : h2.low.toFixed(3) + ' to ' + h2.high.toFixed(3))].map((value) => typeof value === 'number' ? value.toFixed(3) : value).join(' | ') + ' |');
lines.push('');
lines.push('## Fresh hits by age');
lines.push('');
lines.push('daysOld is the value frozen in tasks-fresh.json.');
lines.push('');
lines.push('| Age | Arm | Strict |');
lines.push('|---|---|---|');
for (const bucket of ['0-7', '8-14']) {
  for (const arm of FRESH_ARMS) {
    const cell = byAge[arm][bucket] || { strict: 0, n: 0 };
    lines.push('| ' + bucket + ' | ' + arm + ' | ' + cell.strict + ' of ' + cell.n + ' |');
  }
}
lines.push('');
lines.push('## Fresh hits by kind');
lines.push('');
lines.push('| Kind | Arm | Strict |');
lines.push('|---|---|---|');
for (const kind of ['feature', 'breaking', 'default']) {
  for (const arm of FRESH_ARMS) {
    const cell = byKind[arm][kind] || { strict: 0, n: 0 };
    lines.push('| ' + kind + ' | ' + arm + ' | ' + cell.strict + ' of ' + cell.n + ' |');
  }
}
lines.push('');
lines.push('## Where the strict hit sat');
lines.push('');
lines.push('A hit can sit in more than one place. Counts are strict first-search hits.');
lines.push('');
lines.push('| Set | Arm | Hits | Summary | Highlight | Title | URL | Text only field |');
lines.push('|---|---|---|---|---|---|---|---|');
for (const [setName, stats, arms] of [['fresh', freshStats, FRESH_ARMS], ['control', controlStats, CONTROL_ARMS]]) {
  for (const arm of arms) {
    const row = stats[arm];
    const loc = row.locations;
    lines.push('| ' + [setName, arm, row.strictHits, loc.summary, loc.highlight, loc.title, loc.url, loc.text].join(' | ') + ' |');
  }
}
lines.push('');
lines.push('## Cache check');
lines.push('');
lines.push('Identical means the same top 5 URLs in the same order.');
lines.push('');
lines.push('| Pair | Identical | Pairs |');
lines.push('|---|---|---|');
for (const [name, row] of Object.entries(cache)) {
  lines.push('| ' + name + ' | ' + row.identical + ' | ' + row.pairs + ' |');
}
lines.push('');
lines.push('## Warnings and notices');
lines.push('');
if (!noticeBag.length) lines.push('None.');
else {
  const counts = {};
  for (const item of noticeBag) {
    const label = item.kind + ' ' + item.code;
    counts[label] = (counts[label] || 0) + 1;
  }
  for (const [label, n] of Object.entries(counts)) lines.push('- ' + label + ': ' + n);
}
lines.push('');
lines.push('## Per task');
lines.push('');
lines.push('Cells are strict hits out of the HTTP 200 first searches for that arm.');
lines.push('');
lines.push('| Set | Task | Kind | Days old | ' + FRESH_ARMS.join(' | ') + ' |');
lines.push('|---|---|---|---|---|---|---|---|');
for (const task of allTasks) {
  const arms = task.set === 'fresh' ? FRESH_ARMS : CONTROL_ARMS;
  const cells = FRESH_ARMS.map((arm) => {
    if (!arms.includes(arm)) return '';
    const cell = byTask[taskKey(task.set, task.id)][arm];
    return cell ? cell.strict + ' of ' + cell.n : '0 of 0';
  });
  lines.push('| ' + [task.set, task.id, task.kind || '', task.daysOld == null ? '' : task.daysOld, ...cells].join(' | ') + ' |');
}
lines.push('');

const freshNone = rate(freshStats, 'lite_none');
const controlNone = rate(controlStats, 'lite_none');
const freshObj = rate(freshStats, 'lite_objective');
const deepNone = rate(freshStats, 'deeplite_none');
const deepObj = rate(freshStats, 'deeplite_objective');
lines.push('## Hypothesis lines');
lines.push('');
lines.push('H1: fresh lite without an objective hit ' + freshStats.lite_none.strictHits + ' of ' + freshStats.lite_none.firstN + (freshNone != null && controlNone != null && freshNone < controlNone ? ', fewer than ' : ', not fewer than ') + 'the control ' + controlStats.lite_none.strictHits + ' of ' + controlStats.lite_none.firstN + '.');
lines.push('H2: lite objective gain was ' + (h2.freshGain == null ? 'unavailable' : h2.freshGain.toFixed(3)) + ' on fresh and ' + (h2.controlGain == null ? 'unavailable' : h2.controlGain.toFixed(3)) + ' on control, difference ' + (h2.difference == null ? 'unavailable' : h2.difference.toFixed(3)) + ' with interval ' + (h2.low == null ? '' : h2.low.toFixed(3) + ' to ' + h2.high.toFixed(3)) + '.');
lines.push('H3: deep-lite without an objective hit ' + freshStats.deeplite_none.strictHits + ' of ' + freshStats.deeplite_none.firstN + (deepNone != null && freshNone != null && deepNone > freshNone ? ', more than ' : ', not more than ') + 'lite without an objective at ' + freshStats.lite_none.strictHits + ' of ' + freshStats.lite_none.firstN + '.');
lines.push('H4: deep-lite with an objective hit ' + freshStats.deeplite_objective.strictHits + ' of ' + freshStats.deeplite_objective.firstN + (deepObj != null && deepNone != null && deepObj > deepNone ? ', more than ' : ', not more than ') + 'deep-lite without one at ' + freshStats.deeplite_none.strictHits + ' of ' + freshStats.deeplite_none.firstN + '.');
lines.push('');
fs.writeFileSync(path.join(ROOT, 'FRESH-RESULTS.md'), lines.join('\n'));
log(`done spent=$${summary.spentDollars} errors=${httpErrors} stopped=${stopped}`);
if (stopped) process.exitCode = 2;
