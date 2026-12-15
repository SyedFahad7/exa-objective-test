# Six-arm Exa Lite results

Pre-registered in ARMS.md. tasks.json was not edited. Started 15/12/2026, 18:24:17 IST. Ended 15/12/2026, 18:28:55 IST.
Place country: IN. Network: AS24560 Bharti Airtel Ltd., Telemedia Services.
Responses logged include warmup. HTTP errors among scored attempts: 0. Spend 2.776 dollars. Cap 6 dollars. Stopped for spend: false.

## First-search hits

Wilson intervals are on the proportion, 95%.

| Arm | Strict | Format-tolerant | Top-1 official | Searches |
|---|---|---|---|---|
| none | 45 of 100 (0.356 to 0.548) | 60 of 100 (0.502 to 0.691) | 75 of 100 | 38 |
| prefix | 50 of 100 (0.404 to 0.596) | 70 of 100 (0.604 to 0.781) | 90 of 100 | 37 |
| objective | 60 of 100 (0.502 to 0.691) | 95 of 100 (0.888 to 0.978) | 81 of 100 | 35 |
| positive | 60 of 100 (0.502 to 0.691) | 95 of 100 (0.888 to 0.978) | 85 of 100 | 35 |
| leak_host | 66 of 100 (0.563 to 0.745) | 100 of 100 (0.963 to 1.000) | 90 of 100 | 34 |
| leak_answer | 65 of 100 (0.553 to 0.736) | 100 of 100 (0.963 to 1.000) | 85 of 100 | 34 |

## Latency

First-search calls, HTTP 200, retries excluded. Milliseconds.

| Arm | searchTime p50 | searchTime p95 | Round trip p50 | Round trip p95 |
|---|---|---|---|---|
| none | 97.9 | 124.2 | 373.1 | 405.8 |
| prefix | 112 | 147.5 | 387.6 | 448.2 |
| objective | 115.3 | 169.5 | 391.6 | 455.9 |
| positive | 110.1 | 148.8 | 385.7 | 432.9 |
| leak_host | 113.5 | 156.1 | 392.9 | 447.8 |
| leak_answer | 117.3 | 178.3 | 391.8 | 461.3 |

## Paired strict hits

Each task sums the 5 first searches. Tied tasks are left out of the sign test. The p value is the exact two-sided sign test.

| Comparison | Better | Worse | Tied | Sign-test p |
|---|---|---|---|---|
| none_vs_objective | 0 | 3 | 17 | 0.2500 |
| prefix_vs_none | 2 | 1 | 17 | 1.0000 |
| prefix_vs_objective | 0 | 2 | 18 | 0.5000 |
| objective_vs_none | 3 | 0 | 17 | 0.2500 |
| positive_vs_none | 3 | 0 | 17 | 0.2500 |
| positive_vs_objective | 0 | 0 | 20 | 1.0000 |
| leak_host_vs_none | 5 | 0 | 15 | 0.0625 |
| leak_host_vs_objective | 2 | 0 | 18 | 0.5000 |
| leak_answer_vs_none | 4 | 0 | 16 | 0.1250 |
| leak_answer_vs_objective | 1 | 0 | 19 | 1.0000 |

## Cache check

0 of 100 none/objective pairs had the same top 5 URLs in the same order.

## Warnings and notices

None.

## Per task

Cells are strict hits out of the first searches for that arm.

| Task | none | prefix | objective | positive | leak_host | leak_answer |
|---|---|---|---|---|---|---|
| postgres | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| github-actions | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| kubernetes | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 5 of 5 | 5 of 5 |
| terraform | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 |
| go | 0 of 5 | 0 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| nextjs | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 |
| docker | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 |
| vite | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 |
| bun | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| stripe | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| nginx | 0 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| rabbitmq | 5 of 5 | 0 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| prometheus | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| ansible | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 |
| helm | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| playwright | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| jest | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 1 of 5 | 0 of 5 |
| webpack | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 |
| sqlite | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| npm | 0 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
