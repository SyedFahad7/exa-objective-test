# Fresh package results

Pre-registered in FRESH.md. tasks.json, run.mjs and arms.mjs were not edited. Started 16/12/2026, 15:45:08 IST. Ended 16/12/2026, 15:58:30 IST.
Place country: IN. Network: AS24560 Bharti Airtel Ltd., Telemedia Services.
HTTP errors among scored attempts, excluding the discarded warmup: 220. Spend 4.64 dollars. Cap 15 dollars. Stopped for spend: false.

## First-search hits

Wilson intervals are on the proportion, 95%. A complete fresh arm has 150 first searches. A complete control arm has 100.

| Set | Arm | Strict | Format-tolerant | Top-1 official | Run-1 searches |
|---|---|---|---|---|---|
| fresh | lite_none | 50 of 109 (0.368 to 0.552) | 58 of 109 (0.439 to 0.623) | 93 of 109 | 59 |
| fresh | lite_objective | 104 of 110 (0.886 to 0.975) | 104 of 110 (0.886 to 0.975) | 103 of 110 | 33 |
| fresh | deeplite_none | 59 of 109 (0.448 to 0.632) | 67 of 109 (0.521 to 0.701) | 91 of 109 | 52 |
| fresh | deeplite_objective | 101 of 110 (0.852 to 0.956) | 105 of 110 (0.898 to 0.980) | 102 of 110 | 35 |
| control | lite_none | 42 of 71 (0.475 to 0.698) | 53 of 71 (0.634 to 0.833) | 54 of 71 | 33 |
| control | lite_objective | 42 of 71 (0.475 to 0.698) | 67 of 71 (0.864 to 0.978) | 56 of 71 | 35 |

## Latency and cost

First-search calls, HTTP 200, retries excluded. Times are milliseconds. Cost is the mean of costDollars.total, in dollars.

| Set | Arm | searchTime p50 | searchTime p95 | Round trip p50 | Round trip p95 | Cost per search |
|---|---|---|---|---|---|---|
| fresh | lite_none | 100 | 131 | 419.7 | 476 | 0.004 |
| fresh | lite_objective | 117.6 | 154.3 | 428.6 | 521.1 | 0.004 |
| fresh | deeplite_none | 1669.7 | 3225.6 | 2015.3 | 3732.3 | 0.012 |
| fresh | deeplite_objective | 1504.8 | 2790.9 | 1827.5 | 3113 | 0.012 |
| control | lite_none | 98.7 | 128.6 | 422 | 510.4 | 0.004 |
| control | lite_objective | 119.5 | 145.1 | 422.1 | 539.3 | 0.004 |

## Paired strict hits

Each task sums its first searches. A task is left out when the two arms do not have the same number of HTTP 200 first searches. Tied tasks are left out of the sign test. The p value is the exact two-sided sign test.

| Comparison | Better | Worse | Tied | Skipped | Sign-test p |
|---|---|---|---|---|---|
| fresh_lite_objective_vs_lite_none | 14 | 0 | 15 | 1 | 0.0001 |
| fresh_deeplite_objective_vs_deeplite_none | 14 | 1 | 14 | 1 | 0.0010 |
| fresh_deeplite_none_vs_lite_none | 3 | 0 | 27 | 0 | 0.2500 |
| fresh_deeplite_objective_vs_lite_objective | 2 | 3 | 25 | 0 | 1.0000 |
| control_lite_objective_vs_lite_none | 0 | 0 | 20 | 0 | 1.0000 |

## Objective gain, fresh minus control

Gain is the mean, across tasks, of the per-task strict hit rate with the objective minus the rate without it, on lite. The difference is the fresh gain minus the control gain. The interval is the 2.5 and 97.5 percentiles of 10000 task resamples from mulberry32 seed 20261216.

| Fresh gain | Control gain | Difference | 95% interval |
|---|---|---|---|
| 0.467 | 0.000 | 0.467 | 0.300 to 0.633 |

## Fresh hits by age

daysOld is the value frozen in tasks-fresh.json.

| Age | Arm | Strict |
|---|---|---|
| 0-7 | lite_none | 34 of 81 |
| 0-7 | lite_objective | 76 of 82 |
| 0-7 | deeplite_none | 41 of 81 |
| 0-7 | deeplite_objective | 80 of 82 |
| 8-14 | lite_none | 16 of 28 |
| 8-14 | lite_objective | 28 of 28 |
| 8-14 | deeplite_none | 18 of 28 |
| 8-14 | deeplite_objective | 21 of 28 |

## Fresh hits by kind

| Kind | Arm | Strict |
|---|---|---|
| feature | lite_none | 36 of 57 |
| feature | lite_objective | 52 of 58 |
| feature | deeplite_none | 36 of 57 |
| feature | deeplite_objective | 57 of 58 |
| breaking | lite_none | 7 of 23 |
| breaking | lite_objective | 23 of 23 |
| breaking | deeplite_none | 16 of 23 |
| breaking | deeplite_objective | 19 of 23 |
| default | lite_none | 7 of 29 |
| default | lite_objective | 29 of 29 |
| default | deeplite_none | 7 of 29 |
| default | deeplite_objective | 25 of 29 |

## Where the strict hit sat

A hit can sit in more than one place. Counts are strict first-search hits.

| Set | Arm | Hits | Summary | Highlight | Title | URL | Text only field |
|---|---|---|---|---|---|---|---|
| fresh | lite_none | 50 | 0 | 50 | 10 | 0 | 0 |
| fresh | lite_objective | 104 | 0 | 104 | 18 | 0 | 0 |
| fresh | deeplite_none | 59 | 0 | 59 | 14 | 0 | 0 |
| fresh | deeplite_objective | 101 | 0 | 101 | 20 | 0 | 0 |
| control | lite_none | 42 | 0 | 42 | 0 | 0 | 0 |
| control | lite_objective | 42 | 0 | 42 | 0 | 0 | 0 |

## Cache check

Identical means the same top 5 URLs in the same order.

| Pair | Identical | Pairs |
|---|---|---|
| fresh_lite | 0 | 109 |
| fresh_deeplite | 0 | 109 |
| control_lite | 0 | 71 |

## Warnings and notices

None.

## Per task

Cells are strict hits out of the HTTP 200 first searches for that arm.

| Set | Task | Kind | Days old | lite_none | lite_objective | deeplite_none | deeplite_objective |
|---|---|---|---|---|---|---|---|
| fresh | vite | feature | 0 | 0 of 4 | 4 of 4 | 0 of 4 | 4 of 4 |
| fresh | prettier | feature | 2 | 3 of 3 | 4 of 4 | 3 of 3 | 4 of 4 |
| fresh | eslint | feature | 4 | 3 of 3 | 3 of 3 | 3 of 3 | 3 of 3 |
| fresh | astro | default | 0 | 0 of 4 | 4 of 4 | 0 of 4 | 4 of 4 |
| fresh | svelte | feature | 1 | 0 of 3 | 0 of 3 | 0 of 3 | 3 of 3 |
| fresh | helmet | breaking | 7 | 3 of 3 | 3 of 3 | 3 of 3 | 3 of 3 |
| fresh | yargs | feature | 8 | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| fresh | postcss | default | 4 | 3 of 3 | 3 of 3 | 3 of 3 | 3 of 3 |
| fresh | rollup | feature | 0 | 3 of 3 | 3 of 3 | 3 of 3 | 3 of 3 |
| fresh | highlightjs | feature | 1 | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| fresh | django | breaking | 13 | 0 of 4 | 4 of 4 | 2 of 4 | 0 of 4 |
| fresh | sqlalchemy | feature | 11 | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| fresh | pyyaml | default | 1 | 0 of 3 | 3 of 3 | 0 of 3 | 2 of 3 |
| fresh | ruff | feature | 5 | 3 of 3 | 3 of 3 | 3 of 3 | 3 of 3 |
| fresh | cryptography | default | 12 | 0 of 4 | 4 of 4 | 0 of 4 | 1 of 4 |
| fresh | anthropic | feature | 1 | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| fresh | urllib3 | breaking | 1 | 0 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| fresh | sklearn | default | 6 | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| fresh | pip | feature | 6 | 0 of 4 | 4 of 4 | 0 of 4 | 4 of 4 |
| fresh | idna | default | 5 | 0 of 4 | 4 of 4 | 0 of 4 | 4 of 4 |
| fresh | env-logger | feature | 7 | 0 of 4 | 4 of 4 | 0 of 4 | 4 of 4 |
| fresh | tracing | breaking | 1 | 0 of 4 | 4 of 4 | 3 of 4 | 4 of 4 |
| fresh | indexmap | feature | 4 | 0 of 3 | 0 of 3 | 0 of 3 | 2 of 3 |
| fresh | hyper | default | 8 | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| fresh | rand | breaking | 6 | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| fresh | diesel | feature | 11 | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| fresh | http-crate | breaking | 14 | 0 of 4 | 4 of 4 | 0 of 4 | 4 of 4 |
| fresh | itertools | feature | 2 | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| fresh | walkdir | default | 3 | 0 of 4 | 4 of 4 | 0 of 4 | 4 of 4 |
| fresh | socket2 | feature | 4 | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| control | postgres |  |  | 4 of 4 | 4 of 4 |  |  |
| control | github-actions |  |  | 4 of 4 | 4 of 4 |  |  |
| control | kubernetes |  |  | 0 of 4 | 0 of 4 |  |  |
| control | terraform |  |  | 0 of 3 | 0 of 3 |  |  |
| control | go |  |  | 4 of 4 | 4 of 4 |  |  |
| control | nextjs |  |  | 0 of 4 | 0 of 4 |  |  |
| control | docker |  |  | 0 of 4 | 0 of 4 |  |  |
| control | vite |  |  | 0 of 3 | 0 of 3 |  |  |
| control | bun |  |  | 3 of 3 | 3 of 3 |  |  |
| control | stripe |  |  | 3 of 3 | 3 of 3 |  |  |
| control | nginx |  |  | 4 of 4 | 4 of 4 |  |  |
| control | rabbitmq |  |  | 4 of 4 | 4 of 4 |  |  |
| control | prometheus |  |  | 3 of 3 | 3 of 3 |  |  |
| control | ansible |  |  | 0 of 4 | 0 of 4 |  |  |
| control | helm |  |  | 3 of 3 | 3 of 3 |  |  |
| control | playwright |  |  | 3 of 3 | 3 of 3 |  |  |
| control | jest |  |  | 0 of 4 | 0 of 4 |  |  |
| control | webpack |  |  | 0 of 3 | 0 of 3 |  |  |
| control | sqlite |  |  | 3 of 3 | 3 of 3 |  |  |
| control | npm |  |  | 4 of 4 | 4 of 4 |  |  |

## Hypothesis lines

H1: fresh lite without an objective hit 50 of 109, fewer than the control 42 of 71.
H2: lite objective gain was 0.467 on fresh and 0.000 on control, difference 0.467 with interval 0.300 to 0.633.
H3: deep-lite without an objective hit 59 of 109, more than lite without an objective at 50 of 109.
H4: deep-lite with an objective hit 101 of 110, more than deep-lite without one at 59 of 109.
