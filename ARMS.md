# Six-arm Exa Lite test

Pre-registered before any timed call. `tasks.json` stays frozen. `run.mjs` and the earlier logs stay as they are.

## Arms

Each arm is one `POST /search` with `type` `lite`, `numResults` 5, and highlights capped at 1500 characters.

The shared prefix, including the trailing space, is `Prefer a specific primary or official answer page. `

The cut, removed once for the positive arm, is `, exclude blogs and Q&A sites`. Every task objective contains that substring once.

1. `none`. Query is the task query. No objective.
2. `prefix`. Query is the shared prefix plus the task query. No objective.
3. `objective`. Query is the task query. Objective is the task objective, unchanged.
4. `positive`. Query is the task query. Objective is the task objective with the cut removed and nothing else changed.
5. `leak_host`. Query is the task query. Objective is the task objective, then ` Rank `, then the `sourceUrl` hostname, then ` first.`
6. `leak_answer`. Query is the task query. Objective is the task objective, then ` The answer contains "`, then the needle, then `".`

Follow-up queries use the same treatment. `prefix` puts the shared prefix on the follow-up query. The other arms keep that arm's objective and use the follow-up query as written.

Arms 1 to 4 are checked before any call. The query, the objective, and the follow-up text must not contain the needle or the source hostname with a leading `www.` removed. Arms 5 and 6 fail that check on purpose, because they add the hostname or the needle. The script does not apply the check to them.

## Seed

The seed is `20261215`. The generator is mulberry32. For each task in file order, and for each run from 1 to 5, the six arm names are shuffled with Fisher-Yates. The shuffle uses `Math.floor(rand() * (i + 1))` from the last index down to 1. One generator runs for the whole test, in that task and run order.

## Hypotheses

- H1. `objective` beats `none` on strict first-search hits.
- H2. Compare `prefix` with `objective` on strict first-search hits and on top-1 official pages.
- H3. `positive` does at least as well as `objective` on strict first-search hits.
- H4. `leak_host` and `leak_answer` score higher than `objective` on strict first-search hits.

## Metrics

- Strict first-search hits out of the scored calls, with a Wilson 95% interval. The z value is 1.959963984540054.
- Format-tolerant first-search hits on the same calls, with a Wilson 95% interval. Format-tolerant means the needle and the text are lowercased and spaces, punctuation, and symbols are removed. A strict hit counts as format-tolerant. The score is taken on the full response before the saved highlight is trimmed.
- Top-1 official: result 1's hostname equals the `sourceUrl` hostname, including a `www.` prefix, out of the scored calls.
- Searches across the 20 run-1 chains. A chain stops on a strict hit and caps at 3.
- `searchTime` p50 and p95, and round-trip p50 and p95. Samples are first-search HTTP 200 responses that are not retries. Percentiles use linear interpolation.
- Per task, strict hits summed over the 5 runs, compared with `none` and with `objective`. Tasks are better, worse, or tied. The p value is an exact two-sided sign test on the non-tied tasks.
- How many `none` and `objective` pairs, same task and same run, returned the same top 5 URLs in the same order.
- Warning and notice codes, if the response has a `warnings` array or a `notices` array.

## Run

One warmup query, `rfc 9110 status codes`, is discarded. Then 20 tasks, 6 arms, and 5 runs. Run 1 of each task and arm uses the two follow-up queries when the strict hit is still missing. The spend cap is 6 dollars. The script stops after the call that passes the cap. The key is read from `.env` and is not written to the log.

## Freeze

Frozen before any timed call.
Time: 2026-12-15T18:18:52+05:30
ARMS.md SHA256, bytes before this section: E420B51BA30DE9AFB6F9540CDA42286B2E2CAABCC2AEB886DA5FF4CDFF60978F
arms.mjs SHA256: 6839DE95EA9CD119C5240B7F79431D5BD11900DB7F584B73EB6E34ADB2E4B34F
