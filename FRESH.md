# Fresh package test

Pre-registered before the timed calls. `tasks.json`, `run.mjs`, `arms.mjs` and the earlier data directories stay as they are.

The question is whether Exa's `objective` parameter helps more on facts from package releases in the last 14 days than on the older facts in `tasks.json`, and whether `deep-lite` gets more of those fresh facts than `lite`.

## Hypotheses

H1: on lite without an objective, fresh tasks get a lower strict first-search hit rate than the old tasks.

H2: the objective gain on lite (with minus without, strict hit rate) is larger on fresh tasks than on the old tasks.

H3: on fresh tasks, deep-lite without an objective gets more strict first-search hits than lite without an objective.

H4: on fresh tasks, adding the objective still adds strict first-search hits on top of deep-lite.

H1 compares rates because a fresh arm has 150 first searches and a control arm has 100.

## Arms

Fresh tasks, four arms: `lite_none`, `lite_objective`, `deeplite_none`, `deeplite_objective`.

Control tasks, two arms: `lite_none` and `lite_objective`, on the original 20 tasks. The objective text is the `objective` field already in `tasks.json`.

`lite_none` and `deeplite_none` send no `objective` field. The objective arms send that task's objective and nothing else in its place.

Search type strings are `lite` and `deep-lite`. Every arm sends `numResults: 5` and `contents.highlights.maxCharacters: 1500`. The request body is only `query`, `type`, `numResults`, `contents`, and `objective` when the arm has one. The needle is used on this machine for scoring and is not sent.

## Tasks

`tasks-fresh.json` has 30 tasks, one per package: 10 npm, 10 PyPI, 10 crates.io. No Go package is included. The registries that were scanned had few stable Go releases in the window, and the build rule allows crates.io or Go.

Kind is taken from the release note. It is not forced into equal thirds. This file has 16 feature, 8 default and 6 breaking.

Each fresh task has `id`, `package`, `registry`, `version`, `releasedOn`, `daysOld`, `query`, `follow` (two strings), `needle`, `sourceUrl`, `sourceExcerpt`, `kind`, `objective` and `officialHosts`. `daysOld` is `floor((fetch time - releasedOn) / 86400000)` and is kept as frozen. It is not recomputed at run time.

The saved pages are `sources-fresh/<id>.txt`. `fetchedAt` is `2026-12-16T10:05:38.009Z`, the clock time immediately before that download pass.

## How the fresh tasks were built

No search API was used while choosing or checking these tasks. Versions came from `registry.npmjs.org`, `pypi.org/pypi/<package>/json` and the crates.io API. Notes came from the changelog or release page fetched directly.

A package had to be widely used, with a stable release whose registry time falls on or after 2026-12-01 and before the build, and `daysOld` from 0 to 14 inclusive. One task per package.

The query and the two follow-ups are short searches. They do not contain the needle, the version string or the source page hostname.

The needle is an exact string from that version's notes. It occurs once in the saved page, so it is not copied from an earlier section of the same changelog.

`assertFair` runs before any scored call. For every fresh task it refuses to start if the query, either follow-up or the objective contains the needle, the version string or the source hostname (leading `www.` removed), compared case-insensitively. Control objectives are the original strings and are not rewritten or re-checked.

The objective on every fresh task is the one sentence: "Prefer the project's official release notes, changelog or docs for its newest version, and pull the exact " plus a short description of the fact. That description does not contain the needle, the version or the docs hostname.

`itertools` 0.16.0 notes were saved from the master changelog because the tag URL returned 404. The needle occurs once in that file, under the 0.16.0 heading. A tokio candidate was dropped because the same sentence was repeated under other version headings. `env_logger` 0.11.13 replaced it.

## Scoring

Strict: the needle string is found, case-insensitively, anywhere in a summary, a highlight, a title, a URL, a result `text` field, a top-level `summary`, or `output`. Format-tolerant: the same places after removing whitespace and Unicode punctuation and symbols (`\p{P}` and `\p{S}`) and casefolding. A strict hit counts as format-tolerant. Scoring uses the full highlight text. The log then stores highlights cut at 1500 characters.

Each row records whether the strict hit was in the summary, a highlight, a title, a URL, or a result `text` field. A hit can be in more than one place.

A retry replaces a failed try for the hit count. Latency samples are HTTP 200 first searches that are not retries. Hit rates use those HTTP 200 final first searches. Follow-up searches are not in the hit rate.

The client round trip is `performance.now()` around the fetch until the JSON is parsed. Percentiles use linear interpolation, `idx = (n - 1) * p`, then round to one decimal for the reported p50 and p95. `searchTime` is the API field.

Wilson 95% uses `z = 1.959963984540054`.

The exact two-sided sign test drops ties. `p = min(1, 2 * sum_{i=0}^{min(k, n-k)} C(n, i) / 2^n)`. A task enters a paired comparison only when both arms have the same number of HTTP 200 first searches. The comparison uses the strict-hit sums.

## Top-1 official

Control: the first result hostname equals the `sourceUrl` hostname, including a leading `www`.

Fresh: the first result counts when its path is on `github.com` or `raw.githubusercontent.com` under the owner and repo in the source URL, or on `docs.rs/<package>`, or on a package docs host listed in `officialHosts`. `github.com`, `raw.githubusercontent.com` and `docs.rs` do not count from the hostname alone, because those hosts are shared.

## Order

Seed `20261216`, one `mulberry32` stream for the shuffles. Fisher-Yates from the end, `Math.floor(rand() * (i + 1))`.

One warmup call, type `lite`, query `rfc 9110 status codes`, no objective, empty needle. It is logged and then left out of every metric.

Then for run 1 through 5: shuffle the 50 tasks (30 fresh plus 20 control), and for each task shuffle that task's arms. Run the arm. On run 1, if the first search is not a strict hit, send the follow-ups with the same type and the same objective setting, stop on a strict hit, and cap the chain at 3 searches. The next arm, and the next task, wait until that chain finishes. Fresh and control tasks therefore share one time window.

A call that returns 429, a 5xx or a timeout is retried once after 2 seconds. Other errors are logged and the run continues. The type is never replaced.

## Metrics

For each arm, fresh and control separately:

- Strict and format-tolerant first-search hits, with Wilson 95% intervals.
- Top-1 official, under the rule above.
- Searches across the run-1 chains.
- `searchTime` and client round trip, p50 and p95.
- Mean `costDollars.total` per first search.

Paired per task, strict hits summed over the runs: objective versus none within lite (fresh and control), objective versus none within deep-lite (fresh), and deep-lite versus lite (none against none, and objective against objective, both on fresh). Report better, worse, tied and the sign-test p.

H2: the lite objective gain on fresh minus the lite objective gain on control. A task gain is its strict hit rate with the objective minus its rate without. The reported gain is the mean of those task gains. A separate `mulberry32(20261216)` resamples tasks with replacement, 10000 times, same size within each set. The 95% interval is the 0.025 and 0.975 percentiles of those differences, using the same linear interpolation as the latency percentiles.

Fresh hits are also split by `daysOld` 0 to 7 and 8 to 14, and by kind.

Cache check: none versus objective pairs, same task and run, whose top 5 URLs match in order. Counted separately for fresh lite, fresh deep-lite and control lite.

## deep-lite

Exa's search reference, checked on 15 Dec 2026, lists `deep-lite` beside `lite` and `deep`. The docs describe it as lightweight research with synthesized results and a lower latency than full deep search. The response can include `results`, `output` when an output schema is set, `requestId`, `costDollars`, `searchTime`, `warnings`, `notices` and `resolvedSearchType`. `resolvedSearchType` may be empty. `output` is absent unless an output schema is sent. This test does not send one. Hits are still scored on a summary or output field if one is present.

One probe, before this freeze and not part of the scored log: type `deep-lite`, query `rfc 9110 status codes`, `numResults` 5, highlights capped at 1500. The API returned HTTP 200, five results, `costDollars.total` 0.012, `searchTime` 1815.4 and `resolvedSearchType` null. Top-level keys were `requestId`, `resolvedSearchType`, `results`, `searchTime` and `costDollars`. The first result had `highlights` and no summary. The type was accepted, so the scored run uses `deep-lite` as written. If that probe had been rejected, the run would have stopped without a substitute type.

## Spend and output

`EXA_SPEND_CAP` defaults to 15 dollars. After each call the spend is the sum of `costDollars.total`. The call that crosses the cap is kept, then the run stops and writes the partial results. The key is read from `.env` and is not printed, logged or committed.

The run writes `data/fresh-2026-12-16/calls.jsonl`, `data/fresh-2026-12-16/summary.json` and `FRESH-RESULTS.md`. Each logged response has the arm, the set, `requestId`, `costDollars.total`, `searchTime`, the client round trip, `resolvedSearchType`, warnings, notices and the top 5 URLs.

## Freeze

Frozen before any timed call.
Time: 2026-12-16T15:43:35+05:30
FRESH.md SHA256, bytes before this section: 0C8A814E52C812A7E555A0726D790690384C91C4359917404B14A280B69F075C
tasks-fresh.json SHA256: 62A81794B50AC038AD5A6227EA9C20D35BD0A1F07B70A7BDD438359FE794B41F
fresh.mjs SHA256: E90786AA28B5D6EE17BE272BBD4EC8E513BE7769B0EBFDCEEA043DF268C88219
