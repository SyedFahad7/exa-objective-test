# Verification of the neutral Exa run (checked 15 Dec 2026 by Claude)

Recomputed from `calls.jsonl` (236 rows), using the percentile in `run.mjs`.

## Fairness checks

- **Freeze holds.** tasks.json and run.mjs match the SHA256 hashes in FROZEN.md. tasks.json was last saved at 02:05 IST, run.mjs at 02:06, and the first timed call went out at 02:33:03. FROZEN.md itself was saved at 02:31:55, although it says 02:08:25. The hashes still match, so nothing changed.
- **No leaks.** No objective contains its needle or the answer page's host. No query or follow up contains its needle.
- **No employer queries.** The 20 tasks are public dev tools, with nothing about my employer, Exa, or anything else I work with.

## Numbers that match RESULTS.md

- **Setup:** 200 main calls, 35 follow ups, 1 warmup. All HTTP 200. Cost $0.944.
- **searchTime p50 / p95:** 102.5 / 124.1 ms without, 115.9 / 167.2 ms with. With the slowest call dropped, p95 is 123.8 and 166.6 ms.
- **Round trip p50 / p95:** 366.2 / 396.8 ms without, 381.6 / 460.5 ms with. With the slowest call dropped, p95 is 394.4 and 445.4 ms.
- **First search hits:** 40 of 100 without, 65 of 100 with.
- **Follow up searches:** 21 without, 14 with. So 41 vs 34 searches across 20 tasks.
- **Per task and direction:**
  - 5 tasks helped: GitHub Actions, Kubernetes, Go, nginx, npm.
  - 0 tasks hurt.
  - 8 tasks hit 5 of 5 both ways.
- **Source checks on the helped tasks:**
  - For nginx and npm, the top result changed from Server Fault and Stack Overflow to the official docs.
  - The GitHub Actions hit came from a quoted sentence on a github/docs issue, not from the docs page itself.

## What the strict needles hid

The frozen rule matched exact strings. Several needles carry formatting that Exa's highlights don't reproduce:

- Docker's highlight says `(default: \`5s\`)` with backticks, against the needle "default: 5s".
- Terraform's says "walks the graph. Defaults to 10.", against the needle "walks the graph . Defaults to 10".
- Ansible's CLI page says "(default=5)".
- webpack's says "maxAssetSize: 250000".

**Sensitivity check.** Same calls, needle and text compared with spacing and punctuation removed, counted alongside the strict hit. This was done after seeing the results, so it doesn't replace the frozen result.

| | Without objective | With objective |
| --- | --- | --- |
| First search hits, strict (frozen) | 40 of 100 | 65 of 100 |
| First search hits, format tolerant | 50 of 100 | 95 of 100 |

- **Next.js and Docker** become hits both ways. The fact was there; only the needle's formatting was off.
- **Terraform, Vite, Ansible and Jest** become hits with `objective` only. The Jest hit is from the 30.0 docs page, not the latest.
- **webpack** stays 0 both ways by needle, but "maxAssetSize: 250000" is in the official page's highlight in all 10 calls.

So most of the "7 unresolved" were scoring misses, not search misses. Done more leniently, the gap in favour of `objective` gets bigger, not smaller.

## Limits to state

- **Sample:** one place, one ISP, one 91 second window (02:33 to 02:34 IST), Lite only, 5 results, current model only. No comparison with Exa 3.0.
- **Who ran it:** Cursor did, not you by hand.
- **Picking:** 20 tasks picked by the agent; needles verified against official pages fetched directly.
- **Cost of `objective`:** about 13 ms more server time at the median and about 43 ms more at p95 in this window.
