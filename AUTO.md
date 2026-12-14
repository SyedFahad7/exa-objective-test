# Exa Auto objective run, 15 Dec 2026

Same frozen tasks as the Lite run. The format-tolerant score was in the runner before these calls. Follow-ups still stop on the exact needle.

Window: 2026-12-14T23:06:42Z to 2026-12-14T23:08:54Z (04:36 to 04:38 IST). Place: Hyderabad, Telangana, India. Network: AS24560 Bharti Airtel Ltd. One warmup call was discarded. 234 responses came back, 0 HTTP errors. The sum of `costDollars.total` was 1.638. The spend cap was 6 dollars. The run did not reach it. `resolvedSearchType` was null on every response.

Requested type auto, 5 results, highlights capped at 1,500 characters. 20 tasks, 5 runs with objective and 5 without. A strict hit is the task needle, case insensitive, in the title, URL, or highlights of the full response. A format-tolerant hit is that same needle with spaces and punctuation removed. Result index is zero-based. Searches used are the run-1 chain: the first search, then the two shared follow-ups, stop on a strict hit, cap 3.

## Latency

100 timed calls in each condition. Percentiles use the linear interpolation in run.mjs. The last row drops the single slowest sample for that metric and recomputes p95.

| | Without objective | With objective |
|---|---|---|
| searchTime p50 | 126.1 ms | 138.1 ms |
| searchTime p95 | 791.8 ms | 795 ms |
| searchTime p95, slowest call removed | 779.1 ms (dropped 1377.3) | 738.1 ms (dropped 1503.3) |
| Round trip p50 | 387.8 ms | 406 ms |
| Round trip p95 | 1046.4 ms | 1055.4 ms |
| Round trip p95, slowest call removed | 1034.6 ms (dropped 1643.9) | 988.8 ms (dropped 1762.5) |

## Searches

| | Without objective | With objective |
|---|---|---|
| First-search hits, exact string | 50 of 100 | 65 of 100 |
| First-search hits, spaces and punctuation removed | 70 of 100 | 100 of 100 |
| Searches across the 20 run-1 chains | 39 | 34 |
| Unresolved tasks | 7 | 7 |

Strict first-search hits went up on GitHub Actions (0 of 5 to 5 of 5, searches 3 to 1), nginx (0 of 5 to 5 of 5, searches 2 to 1), and npm (0 of 5 to 5 of 5, searches 3 to 1). No task had fewer strict hits with objective, and no task used more searches with objective at the same hit count.

## Per task

Hits are strict, then format-tolerant, out of 5. Top URL is the first result on run 1.

| Task | Without | With | Searches without | Searches with | Top URL without | Top URL with |
|---|---|---|---|---|---|---|
| postgres | 5 of 5, tolerant 5 of 5 | 5 of 5, tolerant 5 of 5 | 1 | 1 | https://www.postgresql.org/docs/current/runtime-config-connection.html | https://www.postgresql.org/docs/current/runtime-config-connection.html |
| github-actions | 0 of 5, tolerant 0 of 5 | 5 of 5, tolerant 5 of 5 | 3 | 1 | https://docs.github.com/en/actions/reference/limits | https://docs.github.com/en/actions/reference/limits |
| kubernetes | 5 of 5, tolerant 5 of 5 | 5 of 5, tolerant 5 of 5 | 1 | 1 | https://kubernetes.io/docs/concepts/workloads/pods/pod-termination/ | https://kubernetes.io/docs/reference/kubernetes-api/core/pod-v1/ |
| terraform | 0 of 5, tolerant 5 of 5 | 0 of 5, tolerant 5 of 5 | 3 | 3 | https://developer.hashicorp.com/terraform/enterprise/workspaces/best-practices | https://developer.hashicorp.com/terraform/cli/commands/apply |
| go | 5 of 5, tolerant 5 of 5 | 5 of 5, tolerant 5 of 5 | 1 | 1 | https://go.dev/doc/modules/managing-dependencies | https://github.com/golang/go/blob/master/go.env |
| nextjs | 0 of 5, tolerant 5 of 5 | 0 of 5, tolerant 5 of 5 | 3 | 3 | https://vercel.com/docs/image-optimization | https://vercel.com/docs/image-optimization |
| docker | 0 of 5, tolerant 5 of 5 | 0 of 5, tolerant 5 of 5 | 3 | 3 | https://docs.docker.com/reference/dockerfile/ | https://docs.docker.com/reference/dockerfile/ |
| vite | 0 of 5, tolerant 0 of 5 | 0 of 5, tolerant 5 of 5 | 3 | 3 | https://vite.dev/guide/assets | https://vite.dev/config/build-options |
| bun | 5 of 5, tolerant 5 of 5 | 5 of 5, tolerant 5 of 5 | 1 | 1 | https://bun.com/docs/runtime/bunfig | https://bun.com/docs/runtime/bunfig |
| stripe | 5 of 5, tolerant 5 of 5 | 5 of 5, tolerant 5 of 5 | 1 | 1 | https://docs.stripe.com/api/idempotent_requests | https://docs.stripe.com/api/idempotent_requests |
| nginx | 0 of 5, tolerant 0 of 5 | 5 of 5, tolerant 5 of 5 | 2 | 1 | https://www.simplified.guide/nginx/tune-worker-connections | https://nginx.org/en/docs/ngx%5Fcore%5Fmodule.html |
| rabbitmq | 5 of 5, tolerant 5 of 5 | 5 of 5, tolerant 5 of 5 | 1 | 1 | https://www.rabbitmq.com/docs/consumers | https://www.rabbitmq.com/docs/consumers |
| prometheus | 5 of 5, tolerant 5 of 5 | 5 of 5, tolerant 5 of 5 | 1 | 1 | https://prometheus.io/docs/prometheus/latest/configuration/configuration/ | https://prometheus.io/docs/prometheus/latest/configuration/configuration/ |
| ansible | 0 of 5, tolerant 0 of 5 | 0 of 5, tolerant 5 of 5 | 3 | 3 | https://docs.ansible.com/projects/ansible/latest/playbook%5Fguide/playbooks%5Fstrategies.html | https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_strategies.html |
| helm | 5 of 5, tolerant 5 of 5 | 5 of 5, tolerant 5 of 5 | 1 | 1 | https://helm.sh/docs/helm/helm_install/ | https://helm.sh/docs/helm/helm_install/ |
| playwright | 5 of 5, tolerant 5 of 5 | 5 of 5, tolerant 5 of 5 | 1 | 1 | https://playwright.dev/docs/test-timeouts | https://playwright.dev/docs/test-timeouts |
| jest | 0 of 5, tolerant 0 of 5 | 0 of 5, tolerant 5 of 5 | 3 | 3 | https://jestjs.io/docs/api | https://jestjs.io/docs/configuration |
| webpack | 0 of 5, tolerant 5 of 5 | 0 of 5, tolerant 5 of 5 | 3 | 3 | https://webpack.js.org/configuration/performance/ | https://docs.webpack.js.org/configuration/performance |
| sqlite | 5 of 5, tolerant 5 of 5 | 5 of 5, tolerant 5 of 5 | 1 | 1 | https://www.sqlite.org/limits.html | https://www.sqlite.org/limits.html |
| npm | 0 of 5, tolerant 0 of 5 | 5 of 5, tolerant 5 of 5 | 3 | 1 | https://stackoverflow.com/questions/51434006/how-to-fix-timeout-for-packages-on-npm-install | https://docs.npmjs.com/cli/v11/using-npm/config/ |
