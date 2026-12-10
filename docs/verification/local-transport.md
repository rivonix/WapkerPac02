# Local development transport — 2026-10-21

## 2026-10-29 - observed native crash and isolated read boundary

The Oct27 closeout reproduced a persistent failure, not just a slow assertion:
native stderr printed `*** std::terminate() called with no exception` immediately
before Miniflare fetch failures/HTTP 500s during catalog cancellation. Seven
later cases also failed because the runtime stayed unavailable. Actual full
receipt: 47/55, no retries, `work/slotted9-closeout-e2e-2026-10-27.*`; original
native log: `work/slotted9-final-dev-2026-10-27.log`, first fatal marker at 13:20:44
Asia/Bangkok. No source/docs changed during that run and no HTML reload storm
preceded this crash. The project-local registry was already configured.

Installed plugin source forwards the incoming request's AbortSignal through
createRequest -> toMiniflareRequest -> dispatchFetch -> Undici's runtime Pool.
An upstream Windows accept-loop investigation reports a similar fatal signature
on reset connections ([workerd issue 6913](https://github.com/cloudflare/workerd/issues/6913)).
That is a possible native mechanism, not proof of our discarded C++ exception or
of the issue's separate tail-consumer scenario occurring here.

`scripts/local-dev-read-bridge.ts` is a serve-only boundary for bodyless API
GET/HEAD. It forwards once to the accepted socket's own local endpoint using a
private recursion marker, preserving auth headers, method, URL, status and body.
After the browser stops waiting, the original read is drained instead of resetting
the pending inner socket. There are at most 16 upstream sockets, backpressure for
live readers, and a 30-second read inactivity limit. Real failures stay errors.
Mutations, uploads and WebSockets pass unchanged; there are no automatic retries,
write replays, vendor patches or production-runtime changes. This is an observed
local-path mitigation, not universal Windows runtime or production certification.

Unit checks cover caller abort, exactly one original handler call, preserved 503,
truncated-response failure, continued service and auth header preservation.
Browser stress now bypasses the catalog HTTP cache in every loop so it really
exercises the boundary. Fresh stress **15/15** (five rounds) and full **55/55**
passed on the same recovered server, one worker, retries 0. Its log records zero
native termination, fetch failed, ECONNRESET, diagnostic HTTP-error or incomplete
response markers before teardown. The owned preview was stopped before the final
successful build. Exact JSON/log paths are in the current major verification
report. The Oct27 stress session ended after 11/15 entries, not a completed pass;
the first Oct29 launch had a stale-lock setup failure, also retained there.

## 2026-10-27 update - a separate reproduced HTML watcher failure

The 2026-10-25 full baseline was 52/53: a Mailer PUT took 9.1 seconds and missed
the existing six-second UI save assertion. Its dev log shows a large burst of
page reload messages for generated trace resource HTML under work/ during that
same save. No application source was edited during that run. Generated output
was mistakenly inside Vite's watched set.

Vite now ignores work/, .next/, artifacts/, test-results/, playwright-report/
and snapshot folders. Application/packages/scripts source remains watched;
request deadlines, retries, CAS and the production Worker are unchanged. A real
20-file generated HTML burst requires no navigation, an unchanged page sentinel,
the actual persisted project name and the ORIGINAL six-second saved assertion.
The focused burst/lifecycle checks passed. Final full results are in the current
major-upgrade receipt. This reproduces/fixes this watcher failure only; it does
not establish a universal cause/fix for the older inner Miniflare fetch failure.

The original transport investigation below remains historical evidence.

## Evidence, not a combined root-cause claim

The increment-6 full run had two distinct failures. The finish-contract API GET
reset about 6.01 seconds after the preceding response. Installed Node 24.13.0
uses a 5-second keep-alive idle timeout plus a 1-second buffer. Its installed
HTTP Agent and Playwright's keep-alive client leave a plausible idle-boundary
reuse race. The old trace does not record `reusedSocket`; timing alone does not
prove that attribution. The separate old-filter request really returned HTTP
500 from Vite→Miniflare `dispatchFetch` with `fetch failed`; it was not evidence
that a stale category replaced the current one.

Installed Miniflare uses a private Undici Pool and dispatch reset handling.
Changing Node's outer listener, a global Undici setting, or a request timeout
cannot be claimed to fix that separate inner failure. No vendor patch,
dependency change, catch-to-200, replayed write or automatic retry was applied.

## Shipped scoped mitigation

`scripts/local-dev-transport.ts` is a Vite **serve-only** plugin. It sets the
outer HTTP server's `keepAliveTimeout=0`, removing the idle-close deadline rather
than just moving it to a larger timeout. Clients still close sockets and Vite
teardown closes the server. Header/request deadlines remain unchanged. This
local-development choice retains idle connections until the client/teardown
closes them; it is not a production server/load-hardening policy and does not
alter the deployed Worker.

API responses gain a dev request ID. Diagnostics retain HTTP status and bounded
error name/code chains, stripping query strings/project IDs/asset paths and
excluding bodies, credentials and exception messages/URLs. Error middleware
passes the original error on to Vite. Incomplete responses are observed, not
silently retried. Request IDs are diagnostic correlation, not authorization.
Cause traversal is limited to 16 visited nodes and eight output codes, including
cycles/aggregate chains with repeated or missing names.

A proposed `Connection:close` response policy was tested and **rejected**:
Windows native fresh sockets could still reset, including an escalated run.
That forced-close policy is not in shipped code. Native debug evidence remains
under `work/increment7-http-native-debug.log`.

Node's documented semantics: [HTTP keepAliveTimeout](https://nodejs.org/docs/latest-v24.x/api/http.html#serverkeepalivetimeout),
[reusedSocket reset caveat](https://nodejs.org/docs/latest-v24.x/api/http.html#requestreusedsocket).
The installed version, not the current documentation header, is 24.13.0.

## Verification and remaining work

- Native HTTP tests retain exact body/status, one request per call, no retry,
  socket reuse beyond the fixture's old idle deadline **including its buffer**,
  redacted 503 diagnostics and bounded cyclic cause handling.
- Real local API: one POST, then five GETs on a keep-alive agent with idle gaps
  5.8/6.0/6.2/6.4 seconds, reused sockets and unchanged saved data/timestamp.
- Real browser: 80 concurrent/aborted catalog fetches; only expected AbortError,
  no HTTP 500 or stale category replacement. Both cases pass in the focused
  9/9 set and full 51-case run, with no automatic retries.
- Full run: **50/51**, no `ECONNRESET`, `fetch failed` or HTTP 500 recorded.
  One incomplete PUT response was diagnosed during a fixture's page teardown;
  this is not silently classified as a successful full response or proof of a
  server crash. The owning test passed and cleanup returned 204.
- Remaining failed full-run case is an actual exported MP4 decoder-seek error,
  not HTTP transport. Its unchanged encoder passed the focused replay; that
  does not prove the intermittent media bug fixed.

Keep the inner Worker/Pool cause open. On recurrence, preserve the request ID,
cause codes, status, current runner/version and trace before restart, distinguish
client abort from reset, and reproduce that exact hop before changing it. A
quiet single run is not proof of permanent stability or a capacity certificate.
