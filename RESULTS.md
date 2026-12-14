# Exa Lite objective run, 15 Dec 2026

Frozen files, hashed before the timed calls, in `FROZEN.md`.

Window: 2026-12-14T21:03:03Z to 2026-12-14T21:04:34Z (02:33 to 02:34 IST). Place: Hyderabad, Telangana, India. Network: AS24560 Bharti Airtel Ltd. One warmup call was discarded. 236 responses came back, 0 HTTP errors. The sum of `costDollars.total` was 0.944. The run did not pass $3.

Lite, 5 results, highlights capped at 1,500 characters. 20 tasks, 5 runs with `objective` and 5 without. A hit is the task needle, case insensitive, in the title, URL, or highlights. Result index is zero-based. Searches used are the run-1 chain: the first search, then the two shared follow-ups, stop on a hit, cap 3.

## Latency

100 timed calls in each condition. Percentiles use the linear interpolation in `run.mjs`. The last row drops the single slowest sample for that metric and recomputes p95.

| | Without objective | With objective |
|---|---|---|
| searchTime p50 | 102.6 ms | 116 ms |
| searchTime p95 | 124.1 ms | 167.2 ms |
| searchTime p95, slowest call removed | 123.8 ms (dropped 247.3) | 166.6 ms (dropped 409.5) |
| Round trip p50 | 366.3 ms | 381.7 ms |
| Round trip p95 | 396.8 ms | 460.5 ms |
| Round trip p95, slowest call removed | 394.4 ms (dropped 809) | 445.4 ms (dropped 671.6) |

## Searches

| | Without objective | With objective |
|---|---|---|
| First-search hits | 40 of 100 | 65 of 100 |
| Searches across the 20 run-1 chains | 41 | 34 |
| Unresolved tasks | 7 | 7 |

## Per task

Top URL is the first result on run 1.

| Task | Hits without | Hits with | Searches without | Searches with | Top URL without | Top URL with |
|---|---|---|---|---|---|---|
| postgres | 5 of 5 | 5 of 5 | 1 | 1 | https://www.postgresql.org/docs/current/runtime-config-connection.html | https://www.postgresql.org/docs/current/runtime-config-connection.html |
| github-actions | 0 of 5 | 5 of 5 | 3 | 1 | https://docs.github.com/en/actions/reference/limits | https://docs.github.com/en/actions/reference/limits |
| kubernetes | 0 of 5 | 5 of 5 | 2 | 1 | https://kubernetes.io/docs/concepts/workloads/pods/pod-termination/ | https://kubernetes.io/docs/reference/kubernetes-api/core/pod-v1/ |
| terraform | 0 of 5 | 0 of 5 | 3 | 3 | https://github.com/hashicorp/web-unified-docs/blob/main/content/terraform-enterprise/v202409-2/docs/enterprise/workspaces/best-practices.mdx | https://developer.hashicorp.com/terraform/cli/commands/apply |
| go | 0 of 5 | 5 of 5 | 2 | 1 | https://go.dev/doc/modules/managing-dependencies | https://go.dev/ref/mod |
| nextjs | 0 of 5 | 0 of 5 | 3 | 3 | https://nextjs.org/docs/pages/api-reference/components/image | https://vercel.com/docs/image-optimization |
| docker | 0 of 5 | 0 of 5 | 3 | 3 | https://docs.docker.com/reference/dockerfile/ | https://docs.docker.com/reference/dockerfile/ |
| vite | 0 of 5 | 0 of 5 | 3 | 3 | https://vite.dev/guide/assets | https://vite.dev/config/build-options |
| bun | 5 of 5 | 5 of 5 | 1 | 1 | https://bun.com/docs/runtime/bunfig | https://bun.com/docs/runtime/bunfig |
| stripe | 5 of 5 | 5 of 5 | 1 | 1 | https://docs.stripe.com/api/idempotent_requests | https://docs.stripe.com/api/idempotent_requests |
| nginx | 0 of 5 | 5 of 5 | 2 | 1 | https://serverfault.com/q/787919 | https://nginx.org/en/docs/ngx%5Fcore%5Fmodule.html |
| rabbitmq | 5 of 5 | 5 of 5 | 1 | 1 | https://www.rabbitmq.com/docs/consumers | https://www.rabbitmq.com/docs/consumers |
| prometheus | 5 of 5 | 5 of 5 | 1 | 1 | https://prometheus.io/docs/prometheus/latest/configuration/configuration/ | https://prometheus.io/docs/prometheus/latest/configuration/configuration/ |
| ansible | 0 of 5 | 0 of 5 | 3 | 3 | https://docs.ansible.com/projects/ansible/latest/playbook%5Fguide/playbooks%5Fstrategies.html | https://docs.ansible.com/projects/ansible/latest/cli/ansible-playbook.html |
| helm | 5 of 5 | 5 of 5 | 1 | 1 | https://helm.sh/docs/helm/helm_install/ | https://helm.sh/docs/helm/helm_install/ |
| playwright | 5 of 5 | 5 of 5 | 1 | 1 | https://playwright.dev/docs/test-timeouts | https://playwright.dev/docs/test-timeouts |
| jest | 0 of 5 | 0 of 5 | 3 | 3 | https://jestjs.io/docs/api | https://jestjs.io/docs/configuration |
| webpack | 0 of 5 | 0 of 5 | 3 | 3 | https://docs.webpack.js.org/configuration/performance | https://webpack.js.org/configuration/performance/ |
| sqlite | 5 of 5 | 5 of 5 | 1 | 1 | https://www.sqlite.org/limits.html | https://www.sqlite.org/limits.html |
| npm | 0 of 5 | 5 of 5 | 3 | 1 | https://stackoverflow.com/questions/51434006/how-to-fix-timeout-for-packages-on-npm-install | https://docs.npmjs.com/cli/v11/using-npm/config/ |

A task is listed as helped when the with-objective side had more first-search hits, or the same hit count and fewer searches. A task is listed as hurt when that comparison goes the other way.

## Helped

Five tasks.

GitHub Actions: 0 of 5 first searches hit without `objective`, and the chain took 3 searches. With `objective`, 5 of 5 hit on search 1. The first result stayed the Actions limits page. The needle `Default: 360` was in a lower highlight, result index 2 or 3, on `https://github.com/github/docs/issues/7984`, in a quoted sentence about the job cancel limit.

Kubernetes: 0 of 5 without, chain length 2. 5 of 5 with, chain length 1. With `objective`, the first result was the pod API reference. The needle `which defaults to 30 seconds` was in result index 2 or 3, on the pod lifecycle page. Without `objective`, that sentence was absent until follow-up 2, which landed on the same lifecycle page.

Go: 0 of 5 without, chain length 2. 5 of 5 with, chain length 1. With `objective`, result index 0 was `https://go.dev/ref/mod` and its highlight included `https://proxy.golang.org,direct`. Without `objective`, the run-1 highlight cut off inside a `GOPROXY="https:` fragment, so the full needle was absent. Follow-up 2 hit `https://go.dev/doc/modules/managing-dependencies`.

nginx: 0 of 5 without, chain length 2. 5 of 5 with, chain length 1. Without `objective`, result index 0 was a Server Fault page whose highlight said "512 connections per worker" and did not contain `worker_connections 512`. With `objective`, result index 0 was the ngx_core_module page and the highlight contained `worker_connections 512`.

npm: 0 of 5 without, chain length 3. 5 of 5 with, chain length 1. Without `objective`, result index 0 was a Stack Overflow question, and the needle `Default: 300000` showed up on follow-up 3 at an older docs URL, `cli/v7`. With `objective`, result index 0 was `cli/v11` and the highlight contained `Default: 300000`.

## Hurt

No task had fewer first-search hits with `objective`. No task used more searches with `objective`.

## Same count

Eight tasks were 5 of 5 on the first search in both conditions, one search in the chain, needle at result index 0: postgres, bun, stripe, rabbitmq, prometheus, helm, playwright, sqlite. The run-1 top URL was the same in both conditions for each of these.

Seven tasks were 0 of 5 in both conditions and stayed unresolved after 3 searches: terraform, nextjs, docker, vite, ansible, jest, webpack. On those run-1 calls the saved highlights did not contain the needle in any of the five results.

## Limits

One city, one ISP, one window of about a minute and a half. Lite only. The current endpoint only. This run does not include a measurement of an earlier Exa model.
