# Exa objective test

On 15 Dec 2026 I ran 20 coding lookups through Exa Lite, five times with the `objective` parameter and five times without, from one laptop in Hyderabad. Under the frozen exact-string rule, the first search contained the answer in 40 of 100 calls without `objective` and 65 of 100 with it. Those 20 tasks took 41 searches without `objective` and 34 with it. Seven tasks were still unresolved after 3 searches in each condition. Scoring the same calls with spaces and punctuation removed, the first search hits are 50 of 100 and 95 of 100. Median server time was 102.6 ms without `objective` and 116 ms with it. Median round trip was 366.3 ms and 381.7 ms.

## Results

| First-search hits | Without objective | With objective |
|---|---|---|
| Strict, the frozen rule | 40 of 100 | 65 of 100 |
| Spaces and punctuation removed | 50 of 100 | 95 of 100 |

| Median of 100 calls | Without objective | With objective |
|---|---|---|
| Server `searchTime` | 102.6 ms | 116 ms |
| Round trip from the laptop | 366.3 ms | 381.7 ms |
| Server `searchTime`, p95 | 124.1 ms | 167.2 ms |
| Round trip, p95 | 396.8 ms | 460.5 ms |

![First-search hits and total searches](charts/01-objective-hits-and-searches.png)

![Median server time and round trip](charts/02-where-the-time-goes.png)

![nginx lookup, first result without and with objective](charts/03-nginx-before-after.png)

Per-task counts are in `data/per_task.csv`. The full write-up of this run is `RESULTS.md`. A second pass over the log is `VERIFY.md`.

## Auto, same tasks

I ran the same frozen tasks with `type` set to `auto` at 04:36 IST, after the format-tolerant score was part of the runner. The log is `data/auto-2026-12-15/`. The write-up is `AUTO.md`.

| First-search hits | Without objective | With objective |
|---|---|---|
| Strict | 50 of 100 | 65 of 100 |
| Spaces and punctuation removed | 70 of 100 | 100 of 100 |

| Median of 100 calls | Without objective | With objective |
|---|---|---|
| Server `searchTime` | 126.1 ms | 138.1 ms |
| Round trip from the laptop | 387.8 ms | 406 ms |
| Server `searchTime`, p95 | 791.8 ms | 795 ms |
| Round trip, p95 | 1046.4 ms | 1055.4 ms |

Searches across the 20 run-1 chains were 39 without `objective` and 34 with it. Seven tasks were unresolved in each condition. The sum of `costDollars.total` was $1.638. `resolvedSearchType` was null on every response.

## How the test worked

The 20 tasks and the runner were frozen before the timed calls. `FROZEN.md` records the time and the SHA256 hashes. `tasks.json` in this repo still matches its hash. `run.mjs` reads `EXA_API_KEY`, writes a new run to `out/` or `EXA_OUT`, and records both hit scores. It does not overwrite `data/calls.jsonl`.

Each task asks for one fact from a public dev tool: a default, a limit, a flag, or a setting. The query is short. The objective says to prefer the vendor's docs, skip blogs and Q&A sites, and pull that kind of fact. It does not contain the answer, and it does not name the docs host. I checked each answer on the vendor's own page, fetched directly, on 15 Dec 2026. The page dumps are not in this repo. The URL, the fact, and the date are in `data/answers.csv`.

A strict hit is the exact fact string, any case, in the title, URL, or highlights. Follow-up searches stop on that exact string. Every new run also records a format-tolerant hit on the full response, before the saved highlight is trimmed: the same fact with spaces and punctuation removed. That rule was locked on 15 Dec 2026, before the morning rerun and before the Auto run. The first window's 50 of 100 and 95 of 100 figure was checked afterwards. `VERIFY.md` says so. `npm run rescore` still checks that first log.

## Rerun

Node 22 or newer. No packages to install.

```bash
cp .env.example .env
```

Put your Exa key in the environment. Node does not load `.env` on its own.

```bash
export EXA_API_KEY="your key"
npm start
```

On PowerShell: `$env:EXA_API_KEY="your key"`.

`npm start` sends about 200 Lite searches, plus follow-ups when the first search misses, roughly $1. Set `EXA_SEARCH_TYPE=auto` for the same test on Auto. A fresh log is written to `out/`, or to `EXA_OUT` if you set it. Check the published first log with:

```bash
npm run rescore
```

## Limits

One city, one ISP (Airtel), one window of about a minute and a half (02:33 to 02:34 IST). Lite only. This run does not compare Exa 3.1 with Exa 3.0.

## Files

| Path | What it is |
|---|---|
| `tasks.json` | Frozen queries, objectives, and answer strings |
| `data/answers.csv` | Task, fact, source URL, date checked |
| `data/calls.jsonl` | Every response used for the scores |
| `data/calls.csv` | One row per call: timing, hit, top URL, request id |
| `data/per_task.csv` | Hits, searches, and the run-1 top URL |
| `scripts/rescore.mjs` | Recomputes the two scores |
| `charts/` | The three figures |

## Credit

I designed the test. AI coding agents ran the calls and checked the logs under my direction.

## Write-up

DEV post: https://dev.to/

## License

Code is MIT, in `LICENSE`. The data and the charts are CC BY 4.0, in `DATA-LICENSE`.
