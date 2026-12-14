/**
 * Recompute first-search scores from data/calls.jsonl.
 *
 * Strict: the needle, case insensitive, in a result title, URL, or highlight.
 * The log stores each highlight cut at 1500 characters. Five SQLite calls
 * without objective have hit=true from the full response, and the sentence
 * sits past that cut, so those logged hits still count.
 *
 * Format-tolerant: spaces and punctuation removed from the needle and the
 * saved text, then the same comparison. A strict hit counts here too.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const tasks = JSON.parse(fs.readFileSync(path.join(root, 'tasks.json'), 'utf8'));
const byId = Object.fromEntries(tasks.map((task) => [task.id, task]));
const rows = fs.readFileSync(path.join(root, 'data', 'calls.jsonl'), 'utf8').trim().split(/\n/).map(JSON.parse);

function savedText(row) {
  return (row.tops || []).map((item) => [item.title, item.url, item.highlights].join('\n')).join('\n');
}

function fold(value) {
  return String(value).toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '');
}

function strictHit(row, needle) {
  if (savedText(row).toLowerCase().includes(String(needle).toLowerCase())) return true;
  const cut = (row.tops || []).some((item) => String(item.highlights || '').length >= 1500);
  return Boolean(row.hit) && cut;
}

function looseHit(row, needle) {
  if (strictHit(row, needle)) return true;
  return fold(savedText(row)).includes(fold(needle));
}

const main = rows.filter((row) => String(row.tag).startsWith('main:') && !String(row.tag).endsWith(':retry'));
const strict = { without: 0, with: 0 };
const loose = { without: 0, with: 0 };
const seen = { without: 0, with: 0 };

for (const row of main) {
  const [, id, cond] = row.tag.split(':');
  const needle = byId[id].needle;
  seen[cond] += 1;
  if (strictHit(row, needle)) strict[cond] += 1;
  if (looseHit(row, needle)) loose[cond] += 1;
}

console.log(`strict: ${strict.without} of ${seen.without} without objective, ${strict.with} of ${seen.with} with objective`);
console.log(`format-tolerant: ${loose.without} of ${seen.without} without objective, ${loose.with} of ${seen.with} with objective`);

const ok = strict.without === 40 && strict.with === 65 && loose.without === 50 && loose.with === 95 && seen.without === 100 && seen.with === 100;
if (!ok) process.exitCode = 1;
