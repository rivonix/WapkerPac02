# Major upgrade verification

## 2026-11-08 — Unified tab, workspace JSON, import guide and board appearance

- Primary/prototype headings merged into แบบกล่อง; readiness stays on cards and
  current-size gates. Old prototype page links normalize; API compatibility stays.
- Projects now exports latest-state JSON with available images/hashes, restores
  as new IDs, and offers typed clear confirmation with snapshot/CAS protection.
  External or missing images carry explicit warnings; history is not in the backup.
  Pagination includes projects beyond the original first hundred. QA deletes only
  explicitly created fixture IDs, never an actual user's workspace.
- Import has real SVG/DXF examples, a 3-step preparation guide, analytic 2D line
  preview, physical unit/envelope reporting and honest limits before 3D assembly.
  SVG physical viewport scaling is fixed; canonical mm CAD origins are retained.
- Board-family profile changes now update colour as well as caliper; Solid,
  Basic and card edges follow stock-core colour. Actual GPU pixels, reload and
  caliper persistence are tested. Existing cut/fold/contact gates are retained.
- Unit 298/298; related browser 26/26 (3.9 min, zero retries/skips); typecheck/build
  pass, lint 0 errors / 3 old warnings. Earlier 6/6 cases overlap the 26. This is
  not a full-suite or remote CI pass. Restart retains exact QA OPD and R2 image.
- Initial unit 294/295 and browser 2/4 receipts remain; see
  `docs/audits/workspace-import-board-2026-11-08.md` for defects/fixes and boundaries.
  Source detector returned []; actual desktop/phone screenshots had no page errors.
- Evidence: `outputs/WapkerPac-Workspace-Import-Board-2026-11-08.zip`, 42 hash-verified entries,
  573418 bytes; SHA256 `fbc44ac6a9ac43fc362bf7977b47bb780d5905d93ee5ecf08ca2226501367d92`.
- No deployment, new physical sample approval or source-mechanism promotion.

## Paper workbench and catalog closeout — 2026-11-08

- Project-local Impeccable **4.8.0** and Hallmark **2.0.0** are pinned with
  licenses in `.agents/design-skills.lock.json`. No hooks, global Codex settings
  or application dependencies were changed. Workspace-local skill junctions
  point to these project copies; see `docs/tooling/design-skills.md`.
- User-confirmed paper/ink/deep-green theme, three primary task routes and
  contextual expert tools. The primary thirty keep their IDs/order and original
  `/api/library/ready` pagination. The new server-only catalog classifies **30
  default-size software prototypes, 3 development candidates and 1,621 metadata
  references (501 PackLib / 1,120 Packmage)**. References never acquire an OPD
  definition or Create Project action; six actual studies retain engineering links.
- View-only images use original 100% fold transforms, real caliper and window
  contours. Stock edges and open tray/display floors remain visible and the full
  object fits the card. No generator, hinge solver, geometry export or manufacturing
  rule was edited; default-size software status is not physical approval.
- Final local unit **288/288**, zero failures/skips; typecheck and production build
  pass. Lint: **0 errors, 3 pre-existing warnings** (collection image, flap hook
  dependency and unused tube-carton variable). Numeric receipts:
  `work/workbench-{test,typecheck,lint,build}-final.{log,exit}`.
- Full browser **68/68**, one worker, **zero retries/skips**, 17.4m:
  `work/workbench-e2e-final.log` / `.exit` (0). This includes the three new catalog
  cases and all 65 original cases, without editing their expectations: actual
  SVG/DXF/PDF downloads, current-board regeneration, all thirty previews,
  persistence/history, source-study gates, filters/retry/races, pointer/keyboard
  controls, inside/outside artwork, real UV/Foil raster/video pixels, WebGL loss,
  render capability and idle/concurrent local transport. This is local, not remote CI.
- After that full run, the first tab was clarified as the **primary** library
  (rather than suggesting its thirty include development/reference records), and
  editor-logo selector specificity was corrected to use the green theme. These
  two visual/copy changes were followed by **7/7** catalog, branding and dimension
  browser cases: `work/workbench-ui-closeout.log` / `.exit` (0). Those cases overlap
  the full run; this is not 75 distinct tests. Final production build uses this state.
- An earlier browser process stopped after **65 passing cases without a terminal
  exit receipt**. `work/workbench-e2e-interrupted.log` is retained and is not counted
  as a complete pass. The first typecheck caught
  an unsupported display-category comparison in the new view helper; it was fixed
  using the definition ID and the failed log remains `work/design-typecheck-first.log`.
- Real library render audit: **20 Floor / 5 Reflex / 2 warnings before**, **0 Floor /
  1 Reflex / 12 warnings after**, tool exit **1**. Kept wiring: 34/34 links, 1/1
  fields, 4/4 handlers, 3/3 test hooks. The remaining tall-card anchor Reflex and
  warnings have explicit manual dispositions in
  `docs/audits/workbench-redesign-2026-11-08.md` and `.hallmark/log.json`.
  This is not an automatic all-green or independent accessibility certification.
- Hallmark before/after comparison: `.hallmark/compare.html`, five screenshots
  each. Additional actual desktop/phone/reference/Quick View/editor images:
  `work/workbench-*.png`. Browser visual capture reports **zero page errors** and
  deletes its temporary project. Fresh-agent finish review was unavailable after
  a worker credit failure; the primary agent performed the documented visual review.
- The owned dev server was stopped and port 3000 released before production
  build. No deployment, live D1/R2 backup, vendor runtime inclusion or new physical
  assembly approval. Source-only mechanisms and existing export gates remain.
- Local evidence packet: `outputs/WapkerPac-Workbench-2026-11-08.zip`, **54 entries**,
  **3043401 bytes**, SHA256
  `a07dba1875c8a2dbd28374ddba7b9695cd9c7be79d8b9c714863686be6e23667`. Every archived non-manifest entry matches its recorded
  length/hash; the archive hash covers the manifest. Code backup targets private main.

## REA stage 4 — 3D presentation closeout — 2026-11-07

- Final unit **282/282**, no failures/cancellations/skips. Typecheck and build
  pass; lint has 0 errors and the same 3 existing warnings. Numeric receipts:
  `work/rea-stage4-{unit,typecheck,lint,build}-final.{log,exit}`.
- Related browser run **25/25**, one worker, zero retries/skips, 5.8 minutes:
  `work/rea-stage4-browser.log` / `.exit` (0). Includes actual PNG/JPG pixels,
  inside/outside artwork, foil/UV, decoded real-codec turntable, WebGL loss,
  render capability, source engineering and mechanism-candidate gates.
- After the final Inspect reset, independent toolbar double-click handling and
  Basic raster guard, presentation closeout **3/3**, 35.5 seconds:
  `work/rea-stage4-browser-closeout.log` / `.exit` (0). Two cases overlap the
  25-case run; this is not 28 distinct cases or a new full-suite/remote CI pass.
- Browser asserts project camera projection/FOV survive reload, source timeline
  scrubs real progress, Solid/Basic share all panel display matrices, exploded
  inspection changes no geometry/hinge/parameter, closing Inspect restores the
  assembly and Basic raster export rejection/recovery works. Assembled/exploded
  screenshots were visually inspected under `work/rea-stage4-*.png`.
- Camera unit checks cover primary templates, three poses, four oblique/axis
  views and narrow/wide/square aspect/FOV cases, including real stock depth.
  Existing finish pixel tests now locate sample points with the new camera
  envelope; their color, orientation, mask and decoding assertions are retained.
- Initial unit attempt failed at the new test's native-Node directory import;
  it was changed to the explicit template entry. Initial typecheck found two
  test import/argument errors. Original failed logs remain at
  `work/rea-stage4-unit.log` and `work/rea-stage4-typecheck.log`.
- Owned dev server was stopped and port 3000 released before the final build.
  Static evidence is 22 records, including Show3D's identified 78-type/752-method
  parent. No vendor execution, measured-paper approval or template promotion.
  See `docs/research/rea-presentation-2026-11-06.md` for confidence boundaries.
- Local packet: `outputs/WapkerPac-3D-Presentation-2026-11-07.zip`, 16 entries,
  1706456 bytes, SHA256
  `73e47eabfdfbbd3087adefd267d87b925af10afd2835d058da3b5557a93ff833`.
  Every non-manifest archived entry matches its recorded SHA256/length; the
  archive hash covers the manifest itself. Code backup targets private main.

## REA stage 3 — Materials and vector interchange — 2026-11-06

- Unit **278/278**, no failures/cancellations/skips. Typecheck and production
  build pass; lint has 0 errors and 3 existing warnings. Logs and numeric exit
  receipts: `work/rea-stage3-{unit,typecheck,lint,build}-final.{log,exit}`.
- Related browser suite **19/19**, one worker, zero retries/skips. Scope includes
  material/export, board material, source engineering, lock studies, engineered
  candidates and production workflow. `work/rea-stage3-browser-final.log` and
  `.exit` (0). This is not a new full-suite/remote CI receipt.
- The first browser sweep was **17/19**; real readiness and leading-decimal
  input bugs were corrected. A later **18/19** run exposed an invalid fixture
  that blocked all scripts before expecting an input. The final test observes
  the actual initial disabled→enabled transition without blocking rendering.
  Both original logs/artifacts remain under `work/rea-stage3-*`; a separate
  focused 3/3 run preceded the final nineteen-case sweep.
- Initial unit **273/275** is retained: the source rule `of=cal` was restored in
  the expectation, and full-circle comparison now accepts reverse
  parameterization of the same cut locus without widening its tolerance.
- Static audit: 1,120 source files, 14 with CUR, 6,378 recovered analytic cubic
  segments, **0/14** complete rigid models. Six identified CIL method anchors
  and source hashes are retained. No vendor runtime was executed.
- Twelve caliper/layer coupon DXF round-trips have maximum sampled locus
  difference 2.0097183471152322e-14 mm (software arithmetic, not physical
  precision). Two SVG proofs were rendered and visually checked, including
  185×170 mm viewport dimensions and the separate non-cut 100 mm gauge.
- New input `.8`, current caliper/layer downloads, imported unit selection and
  unchanged box data are exercised in browser tests. The owned dev server was
  stopped and port 3000 released before the final production build.
- No new Ready to Create admission, measured-paper approval, native parity,
  deployment or live D1/R2 backup. H011/C013 cutter gates remain unchanged.
  Details: `docs/research/rea-materials-export-2026-11-06.md`.
- Packet `outputs/WapkerPac-Materials-Export-2026-11-06.zip`: 32 verified entries,
  971761 bytes, SHA256
  `359c6aa013700e9b2a7b8b4065fc99267e07e784fe96ab73b50e61f931195cfc`.
  Every archived entry except the manifest itself matches its manifest length
  and SHA256; the manifest is covered by the archive hash above.

## REA source fidelity — 2026-11-06

269/269 unit tests, 12/12 focused browser cases, typecheck and production build
pass; lint has 0 errors and 3 existing warnings. Browser scope covers source
studies, Packmage engineering and new mechanism candidates, not a new full
59-case sweep. Linear imported motion is persisted and legacy OPD easing remains
unchanged. H011 unresolved k2 is visible in UI and exported reports. Source
studies remain cutter-blocked and have no physical approval. The old H011 gap
receipt is retained alongside the new linear-motion result. See
`docs/research/rea-lock-stage1-2026-11-06.md` for exact Evidence and limitations.
Previous remote CI 41993345894 was cancelled during failing E2E; it did not pass.

## Mechanism candidates — 2026-11-04

- Distinct scored Snap v2 and pre-glued octagon candidates: nine size/caliper
  cases each, 101 surface/finite-stock poses, signed layer/glue-face checks,
  actual receiver underlap and current-size export gates. No physical approvals.
- H011 neutral coupling preserves authored candidate pair frames over six live
  regenerations; original source remains unchanged and cutter-blocked.
- Focused new UI run: 3/3 passed, including actual caliper changes, 25/15/20-panel
  GPU previews, invalid-size blocking, real DXF and numbered glue SVG downloads.
- First full browser run: **57/58**, NOT 58/58. The failed original finish-media
  case produced a real MP4 decoder-seek error at timestamp 456600. All three
  new mechanism cases and the three local transport cases passed. Original
  log: `work/mechanism11-web.log`; failing artifact preserved separately as
  `work/mechanism11-failed-turntable.video`. A passing replay is not substituted
  for this failed full-run receipt.
- A new forced-resize recording test found actual canvas writes to 1042×748
  during a nominal 1280×720 recording. Frame-end-only sampling initially missed
  these transient writes; native canvas setters reproduce the failure.
  Evidence: `work/mechanism11-video-race-before.log`.
- Renderer fix locks drawing-buffer dimensions and the current turntable angle
  across React/ResizeObserver redraws until recording stops; incompatible still
  capture is rejected, and cleanup restores the viewport/ratio. Codec preferences,
  resolution, bitrate and tests' decode assertions were not weakened.
- Focused after-fix resize/recovery tests: 2/2 pass, including real native encoder
  operation and 8K capability/error recovery. The original real-codec finish
  media case then passes 3/3 separate repeated runs, retaining PNG/JPG/Save view,
  seek/decode, pixel-color and differing-angle assertions. Codec log:
  `work/mechanism11-codec-repeats.log`.

Closeout verified **2026-11-05**:

- Full after-fix browser suite: **59/59**, zero retries/skips, 13.5 minutes.
  `work/mechanism11-web-final.log`. Includes real MP4 decode and the forced
  recording-resize regression. This supersedes, but does not erase, 57/58 above.
- Later hardening checks each complete ear patch against actual concave ear/
  receiver stock, opposing face normals and one-caliper center-plane contact.
  All nine octagon inputs retain complete coverage. Supplemental real-browser
  mechanism suite: **3/3** (`work/mechanism11-bounded-glue-web.log`).
- Final units: **266/266**, including signed Snap layer positions, opposed glue
  faces, off-grid glue closure, real notches/holes and edited-construction blocks.
  Typecheck and final production build pass (`work/mechanism11-build-final.log`).
- A late unit run returned **265/266**: the truncated-upstream fixture destroyed
  its origin on setImmediate without first establishing that the caller received
  a partial body. It could instead exercise a legitimate before-header 502.
  The fixture now destroys only after the outer caller receives `partial`, and
  asserts that receipt, one request and subsequent recovery. The bridge source,
  deadlines and no-retry policy are unchanged. Prior log:
  `work/mechanism11-unit-truncation-before.log`. Final suite passes, as do **10/10**
  repeated two-case bridge runs. An interrupted tenth repetition was retained
  separately, then completed by a fresh successful run; not counted as a pass.
- Both offline HTML viewers were opened, visually inspected, rotated by real
  mouse dragging and reset without page errors. Numbered glue SVG was rendered
  and visually inspected. Complete ear/receiver patches lie on actual stock.
- Trial packet: `outputs/WapkerPac-mechanism-trials-2026-11-05.zip`, 17 entries,
  45,884 bytes, SHA-256
  `2a1019fc6c94f01baef55f5ad3d750796221e5f4f9465e7fccceb8e2bc838f3a`.
  Every entry was checked against its manifest/source SHA-256. Two prototypes
  have nominal cutter files; Auto has only an explicitly unqualified report.
  Offline viewers show the baked 100% pose, not a paper-flex/strength simulation.

Final CI-source preparation: lint passes with zero errors and three pre-existing
warnings. Its two new test-only `this` aliases were refactored to closure/parameter
references, retaining native setter interception; the real encoder-resize case
passes again 1/1 (`work/mechanism11-turntable-final.log`). Typecheck passes again.

No physical-paper approval, public deployment or live D1/R2 backup is inferred.
Source backup targets the existing `rivonix/WapkerPac` private main under the
user's earlier commit/push authorization. GitHub API confirms `private:true`;
local and remote main matched before this checkpoint. Only source is staged;
ignored trial artifacts and local project/asset stores are outside Git.

Details and model exclusions: `docs/algorithms/engineered-mechanisms.md`.
Trial packet builder: `scripts/build-mechanism-trials.ts` (two nominal cutter
prototypes, separate glue guide and assembly texts, two offline shape viewers,
18-case matrix and an Auto report with no cutting file). All packets explicitly
retain zero physical approvals.

## Increment 9 - real slotted die revisions, 2026-10-29

Source base: main `268327d799124f9a512a0378a75fd50028d4988e`, plus the retained
local increment-8 work. These receipts cover source acceptance, not deployment,
live-data backup or physical manufacturing approval. GitHub backup authorization
for this accepted checkpoint is recorded below.

Implemented RSC v3 and 0202-0206 v2 with real stepped scores, correct nominal
reference profiles, caliper-aware relief/free edges and an inside return lap.
All 30 current primary defaults pass the software gate. The six original
versions remain blocked and lookup-compatible, not overwritten or exempted.
See `docs/algorithms/slotted-stock-revisions.md` for the deliberately four-level
rigid-stock prototype, size basis, uncalibrated allowances and physical limits.

| Check | Actual receipt / limits |
| --- | --- |
| Fresh unit tests | **259/259**, zero fail/skip/cancel; `work/slotted9-read-bridge-unit-2026-10-29.log`. Includes 54 size/caliper cases at 101 poses, both crease endpoints, real CUT cycles, old blockers, adversarial edits and actual HTTP read cancellation/truncation. |
| Fresh typecheck | Exit 0; `work/slotted9-read-bridge-typecheck-2026-10-29.log`. The captured process exit is authoritative. |
| Focused new/legacy/export/save/watcher browser checks | **6/6**, retries 0, one worker; `work/slotted9-targeted-e2e.json` / `.log`. The six-model case downloaded all 18 actual SVG/DXF/PDF files after changing size/caliper; legacy 0204 stayed blocked with its saved geometry intact. |
| Corrected actual GPU artwork checks | **3/3**, retries 0; `work/slotted9-artwork-final-2026-10-27.json` / `.log`. Both printed sides, actual pixel colors, seam continuity, partial clipping, upload/drag/scale/rotate, history, OPD and GLB checks retained. |
| Read-bridge stress | **15/15**, zero skip/unexpected/flaky, 210157.707 ms; `work/slotted9-read-bridge-recovered-stress-2026-10-29.json` / `.log`. Five repetitions, one worker, retries 0, catalog cache bypassed. The interrupted Oct27 run is not substituted. |
| Complete browser sweep | **55/55**, zero skip/unexpected/flaky, 899882.724 ms; `work/slotted9-read-bridge-final-e2e-2026-10-29.json` / `.log`. One worker, retries 0; same owned server after all five stress rounds, with watched source/docs unchanged during the run. Includes all 30 current library previews and actual exports. |
| Final production build | **Exit 0**, after stopping the owned preview; `work/slotted9-final-build-2026-10-29.log`. Existing >500 kB chunk and static-route classification advisories remain. No lint run is claimed for this increment. |
| Live transport diagnostics | `work/slotted9-recovered-dev-2026-10-29.log`: zero native termination markers, fetch failed, ECONNRESET, diagnostic HTTP errors or incomplete responses across the completed stress and full runs before teardown. This is scoped evidence, not a native-runtime certification. |
| Visual/read-only export review | All six closed Solid screenshots reviewed. Six actual downloaded PDFs opened and rendered with PDFium; page sizes agree with SVG mm dimensions plus the declared margins/footer and native 1:1 labels. `work/slotted9-six-pdf-review.json` / `.png`. No physical paper cut or approval. |
| Independent actual SVG/DXF coordinates | Six actual downloaded pairs match every CUT/CREASE coordinate at 1e-6 mm precision after the declared Y-axis convention, with 50 CUT and 12 CREASE lines each; DXF INSUNITS=4. `work/slotted9-six-svg-dxf-review.json`. |

### Failure history retained

- The Oct25 baseline was **52/53**, 17.0 minutes, no retries: Mailer autosave
  exceeded the unchanged six-second UI assertion. Its PUT completed after 9.1 s
  while Vite emitted a burst of reloads for generated trace resource HTML under
  work/. App/test source was unchanged during that run. Original receipt and
  failure trace remain in `work/slotted9-baseline-e2e.*` and
  `work/slotted9-baseline-traces/`.
- The fix excludes generated-output paths from dev watching; it does not ignore
  app/packages/scripts source, raise save/request timeouts, retry writes or alter
  the production Worker. A new 20-file burst test checks a persistent browser
  sentinel, zero navigation, real persisted name and the original six-second
  saved assertion. This observed watcher cause does not prove the earlier inner
  Worker reset or MP4 decoder cause is solved.
- Initial new-source unit runs exposed stale legacy-ID/pass-fail expectations,
  full-width old hinge assumptions, a shorter-wall height witness and a mask
  fixture confusing absolute coordinates with sheet-relative placement. Tests
  now separately demand that new revisions pass and original revisions fail.
  Exact rules, physical-false assertions and pixel thresholds were not loosened.
- One first full new-source run was interrupted after two actual-pixel failures:
  old sample points assumed a zero sheet origin/old crease position. Corrected
  source-image rows are offset by actual sheet bounds and straddle the actual
  wall crease. The two-case replay passed; original failures remain under
  `work/slotted9-full-traces/` and `work/slotted9-full-e2e.*`.
- The first Oct27 full attempt was also interrupted, after the upload workflow
  expected a fixed 1020 mm initial Fit Sheet on a now-1019.5 mm blank. The expected
  initial fit now uses actual sheet bounds, still at precision 8; later edits
  must preserve that exact physical placement. Both side-pixel cases passed in
  that attempt, but it is not a complete passing suite. Evidence remains under
  `work/slotted9-final-traces-2026-10-27/` and its matching original JSON/log.
  The subsequent whole artwork file passed 3/3 before the final fresh sweep.
- The complete Oct27 `slotted9-final-verified` run was **54/55**, retries 0,
  736163.974 ms. UV pixel samples still used the old absolute sheet origin and
  landed outside the mask. Actual PNG differences were present (front up to 19,
  angled up to 35 channel levels). The same samples are now offset by actual
  sheet bounds, retaining all thresholds/control pixels. Its one-case replay
  passed 1/1; original screenshots/trace and four PNGs remain in work/.
- The subsequent complete `slotted9-closeout` run was **47/55**, retries 0,
  625061.430 ms. During catalog cancellation the native runtime printed
  `*** std::terminate() called with no exception`, then Miniflare dispatches
  returned fetch failed/500 continuously. The eight failures include seven
  downstream cases after that crash. Source/docs were unchanged throughout this
  run. Its JSON, traces and shared `slotted9-final-dev-2026-10-27.log` are retained.
- A serve-only read bridge now dispatches each bodyless API GET/HEAD exactly once
  through the original handler and drains the response after a caller abort.
  It preserves authentication/status/body, propagates real errors, bounds sockets
  and read idle time, and leaves mutations/uploads/WebSockets unchanged. No
  replay, dependency/vendor patch or production Worker change. This prevents the
  observed local cancellation path, not an asserted native C++ root-cause fix.
- The first Oct29 stress launch had **0/15**, all connection refused: vinext
  rejected startup because a stale lock's original Node PID had been reused by
  FileCoAuth. No live server existed. The runner was launched before its startup
  log/HTTP readiness was checked; this is a failed setup receipt, not a bridge
  acceptance result. The exact local lock was preserved under work/ after checking
  its recorded repository/PID, non-Node current owner and closed port. No process
  was killed. The recovered server returned HTTP 200 for API and library and
  reported the isolated bridge before the fresh stress launch.

No skipped tests, increased existing timeouts, weaker pixel comparisons, fake
glue partners, hidden crossings, metadata-only promotion or installer execution
is included. Application/test/runtime source is frozen during each live sweep.
Early documentation maintenance during the older 54/55 run caused CSS-only HMR;
it is not described as a byte-immutable CSS run. The later 47/55 run and final
bridge acceptance keep watched documentation frozen too. Ignored read-only QA
outputs do not trigger app reloads.
Current physical approvals remain zero. The pre-glued flat octagonal tray and
Auto/Snap mechanisms are not completed by this six-die repair.

The six-die software repair and this acceptance round are closed. Work remains
on measured paper/tooling, the separately selected octagonal mechanism,
H011/C013, native/media causes and later interoperability/release gates. Source
was accepted locally before GitHub backup. On 2026-10-29 the user authorized
commit/push of this checkpoint to `rivonix/WapkerPac` main; the GitHub API confirmed
the repository is private and the fetched remote matched the local base. The
exact resulting commit/remote verification belongs to Git history and the
handoff. Deployment and live-data backup remain separate work.

## Increment 8 - historical closure containment, 2026-10-22

The original 30-model audit introduced closure-layer/profile blockers, corrected
six misleading assembly guides and six polygonal side-lap receivers, and refused
three RSC paper packets. Baseline 180/180 inputs and 90/90 serializations had
passed the old coarse gate; after containment 36/180 inputs and 18/90 export
attempts were refused. Those are old-version results, not current new-die counts.

Unit 249/249 and typecheck passed. Focused browser checks were 7/8 (one new
selector matched stepper buttons as well as download), then its exact corrected
case passed 1/1. The full Oct22 run was **52/53**, no retries, 557,988.507 ms;
one old studio test still expected all 30 to pass. Its expectation was changed
to require the six known failures; the later five-case follow-up has only four
completed entries in the preserved log and is NOT a completed 5/5 receipt.
No final increment-8 build/full acceptance is fabricated from an earlier build.
The increment-9 baseline and final receipts above close the current work instead.

## Increment 7 — physical crease mapping and local transport, 2026-10-21

Source base is main `3da76d7e518eff661499858dd9db0d66d925b686`, the completed
user-authorized increment-5/6 backup. Private repository identity and remote
SHA were verified; no hosting publication or live-data backup is implied.
This increment changes our own importer/validator/Engineering UI and Vite dev
transport, not vendor binaries, dependency versions, original source bytes or
the production Worker. The Sites/REA workflows guided local preview teardown
and independent static evidence boundaries, not a new installer execution.

| Check | Result / limits |
| --- | --- |
| Final unit tests | **243/243**, zero fail/skip/cancel; `work/increment7-unit-final.log` |
| Final typecheck / build | Exit 0; `work/increment7-typecheck-final.log`, `work/increment7-build-final.log`. Existing chunk/static-route advisories remain. |
| Lint | Exit 0, zero errors, three pre-existing warnings: collection image, flap memo dependency, unused tube variable; `work/increment7-lint.log` |
| Initial focused live checks | **9/9**, one worker, retries 0: finishes persistence, four library pagination cases, two source cases, two new transport cases; `work/increment7-targeted-e2e.json` / `.log` |
| Full immutable regression | **50/51**, zero skip/retry/flaky, 801,899 ms; `work/increment7-full-e2e.json` / `.log`. One genuine exported-video seek failure; not a passing 51/51 run. |
| Focused final UI/decoder follow-up | **3/3**, one worker, retries 0, 41.9 s; `work/increment7-followup-e2e.json` / `.log`. Same source cases plus the failed video case, not three new features or a new full run. |
| Visual review | H011/C013 real Engineering audit screenshots; H011 gap summary rechecked after the full run. `work/increment7-mechanism-H011.png`, `work/increment7-mechanism-C013.png`. |
| Physical/manufacturing verdict | No new physical samples/approval; H011/C013 remain cutter-blocked and source glue/lock evidence stays null. Primary library remains 30. |

C013 associates disjoint physical crease 20 with existing hinge S4T/crease 21,
never bridging cut 22. H011 records six continuous-material loop constraints
outside its 19-hinge transform tree. All actual source creases are associated;
101 signed transforms and source CUT/CREASE geometry remain unchanged. H011
still has 16 crossings and six loop-gap findings (nominal maximum 24.764060
working mm at 94%). C013 still has two nominal bottom crossings, with a third
lid/tuck crossing in the caliper-0.8 case. Unknown shell mapping cannot pass by
zeroing motion/crossings. These are stricter diagnostics, not a solved latch.

The full run did not reproduce either old HTTP reset/fetch-failure case. Native
reuse beyond the old idle deadline and real idle-boundary/concurrent/abort cases
pass without retries. The outer dev deadline mitigation is scoped and tested;
the separate Miniflare private-Pool root cause remains open. See
`docs/verification/local-transport.md` for installed-source reasoning and the
rejected forced-close experiment. One incomplete fixture PUT at teardown was
logged, not swallowed or mistaken for HTTP 500.

### New media failure retained, not rewritten as a green run

PNG, JPG, Save view and actual 503,228-byte 1280×720 MP4 downloads succeeded.
The full run stalled in the decoder's seek await, not in HTTP/download. Reading
the **same saved file** in a separate native Chromium page produced metadata
duration 5.948333 s, then `PIPELINE_ERROR_DECODE` at requested time 0.2 s. File
SHA256: `8E47D0156AF4E6A5037F538B8B2D051F5C3857557A798BDA392D8E13302044DA`.
The old test only handled video errors during metadata load, so the later decode
error waited until its existing 180-second overall deadline and interfered with
fixture cleanup. The test now handles error + a bounded 10-second event wait
for metadata and each seek, rejects unusable duration, and preserves deletion
through a page-close failure. It still checks actual decoded, differing foil
frames; no pixel assertion, codec choice or application encoder was changed.

The final focused replay produced a different real MP4 that passed decoding.
That is evidence of intermittency, **not a codec fix**. Small independent native
canvas probes also passed and therefore did not establish a root cause or
justify changing the production codec. Preserve failed media/trace/screenshot
under `work/increment7-initial-media-failure/`; investigate the actual bad
encoded packets and reproduce before any format/encoder change. The one exact
timed-out QA fixture was identity-checked and removed with HTTP 204; no user
project, upload store or broad fixture cleanup was performed.

App source was frozen throughout the full run. Only the error-aware test and
clearer Engineering gap summary changed before the 3-case follow-up; final unit,
typecheck and build were rerun. The owned dev server was stopped after the live
checks. No timeout increase, automatic retry, skip, fake contact pair, suppressed
crossing, production deployment or manufactured paper approval is included.
After live checks, the diagnostic cause walker was additionally capped at 16
visited nodes (not merely eight unique output codes), with a deep unnamed-chain
unit regression. Final unit/typecheck/build checks cover this bounded change;
the earlier full-run inputs remain preserved in their original receipt.
Older receipts below remain historical, including their no-push statements.

## Increment 6 — reference axes / flap geometry, 2026-10-21

Local source continues from main `829fd76a28a5555b7c35605ac9658cac6ffc53eb`,
including the uncommitted increment-5 work below. No commit/push, dependency
change, vendor execution, new Site or hosted deployment was made.

| Check | Actual result / limits |
| --- | --- |
| `pnpm test` | **237/237**, zero fail/skip/cancel; initial `work/flap-increment-unit.log` and final `work/flap-increment-unit-final.log` |
| Typecheck / build | Exit 0; initial `work/flap-increment-build.log` and final `work/flap-increment-build-final.log`. Existing large-chunk/static-route advisories remain. |
| Targeted live browser cases | **5/5**: flap size/board/JSON/autosave, finish authoring, nine-file kit, H011/C013; `work/flap-increment-targeted-e2e.log` |
| Full browser regression | **47/49**, zero skips/retries/flaky classifications, 770,235 ms; `work/flap-increment-full-e2e.json` / `.log`. Do not call this a passing 49/49 run. |
| Exact failed-case replays, unchanged code | **6/6**: each of the two cases repeated three times, retries 0, 60,360 ms; `work/flap-increment-replays.json` / `.log`. These overlap the 49-case set, not six new features. |
| Actual screenshot reviewed | `work/flap-mailer-ui.png`: readable areas, spans, receiver IDs and no sidebar-width overflow at desktop. Existing sample-workbench mobile checks also passed. |
| Physical packet integrity | All 15 packets / 135 members independently opened/read with .NET, nine members each, manifest hashes and report/record structure-SHA match, all measured glue/lock/verdict fields unfilled. Zero physical approvals. |

Full-run failures were local development transport failures, not a passing
manufacturing result: finish-contract API polling hit `read ECONNRESET` before
the assertion; delayed-library-filter test showed zero cards plus Vite's
`BUILD ERROR: fetch failed` overlay and the application's retry fallback. Both
passed three unchanged replays on the same owned preview. Root cause of the
Vite/Worker connection failures is **not established/fixed**. No timeout increase,
assertion weakening, skipped case, swallowed exception or automatic retry was
added. The original two traces and library screenshot were copied to
`work/flap-increment-initial-failures/` before Playwright replaced its output.
Source/docs were frozen during the full and replay runs; the owned preview was
stopped afterwards. Do not attribute these resets to HMR edits in this run.

New geometry tests cover actual net/overlap areas for concavity, holes, components,
winding and translation; explicit glue/tuck receivers including reverse-bottom;
invalid hinge edits, unknown source pairs, all 30 default prototype measurements;
and 36 Mailer/Book-wrap/0426 size/caliper inputs at 101 inspected poses each.
Five-family packets exercise 15 family/size inputs through the real cutter gate.
Mailer 125% originally exposed a front-wall crossing after free-edge changes;
caliper-adjusted lid reach plus the existing pre-bend linkage resolved it.

Exact source-crease reuse was regression-tested against all four prior sources
and H011/C013: original CUT/CREASE paths unchanged and 101 signed transform
samples identical to the old reference-axis construction per source. Reversed
axes retain their authored order; partial axes are deliberately not snapped.
At nominal inputs, H011 reuses 19/19 creases but still has six orphan creases
and 22 fold findings (16 crossings); C013 reuses 14/14 but still has one orphan
crease and three fold findings (two crossings). Both remain cutter-blocked.
No glue/contact metadata or physical lock engagement is guessed from these.

Current physical kit bundle (supersedes the earlier eight-file paper packets):
`outputs/WapkerPac-Flap-Sample-Kits-2026-10-21.zip` in the parent workspace,
154,156 bytes, SHA-256
`F944D12AE41BE0D38B1A7A506D2DCE49CA859DF5AEE20C57F0BD361781819A8A`.
The rules remain uncalibrated prototype rules; software passing does not prove
adhesive strength, material compression, inward contact, friction, load or fit.

On 2026-10-21 a fresh `get_site` for the existing `.openai/hosting.json` project
returned `Sites project not found`. ID/audience/bindings were preserved; no
replacement Site was created. Hosted publication and owner/asset-isolation
release gates remain pending, not implied by a local build or GitHub source.

The increment-5 receipt below is historical; its eight-file kits and initial
duplicate-axis blocker are superseded by the current report, not retconned.

## Increment 5 — local verification finalized 2026-10-21

Source base is `main` at `829fd76a28a5555b7c35605ac9658cac6ffc53eb`; this
increment is local and uncommitted. No new dependency install, migration,
configuration replacement, vendor execution or external source publication.

| Check | Result / scope |
| --- | --- |
| Final `pnpm test` | **231 / 231 passed**, 0 fail/skip/cancel; `work/increment5-lock-unit-verified.log` |
| `pnpm typecheck` | Passed after the new source/test types were corrected |
| `pnpm build` | Exit 0; `work/increment5-build-final.log`. Existing large-chunk/static-route classification advisories remain; no deployment is inferred. |
| Full regression, immutable inputs, one worker | **46 / 46 passed**, 0 skip/flaky, retries 0; 591,532 ms; `work/increment5-serial-e2e.json` / `.log` |
| Engineering regression after H011/C013 extension | **9 / 9 passed**, 0 skip/flaky; 42,865 ms; `work/increment5-lock-e2e.json` / `.log` |
| Source replay with bottom camera and human-rounded input | **2 / 2 passed**; `work/increment5-lock-camera-e2e.log` |
| Five-family packets | All 15 size/family combinations generated. Each has eight files, actual 1:1 working units and an unfilled SHA-bound test record. ZIPs were independently opened/read with .NET and matched manifest hashes. No paper approval. |
| Source-pose arithmetic | H011/C013: six inputs each, 101 finite poses per input. This is importer arithmetic, not the stricter production/contact gate. |

The 46-case run preceded the two-source API/Engineering extension; the subsequent
nine cases cover both new sources plus the seven existing Engineering cases.
The last two-case replay overlaps those nine. Do not sum them as distinct tests
or describe them as a new all-48 single run. Actual media/persistence/board/
history/unsupported-path checks from the full run still pass; surface code was
not changed by the source extension.

Observed failures were addressed, not hidden by retries or weaker assertions:

- First targeted UI run: 0/2. Acknowledgement could be clicked before hydration;
  disabled inputs until ready. A structural equality check crossed Node and
  Chromium trig results (~1e-16 last-bit difference); compare subsequent mask
  edits against the exact saved browser-generated baseline, without rounding
  canonical geometry. CPU tests separately show mask helpers are non-structural.
- Unbounded default full run: 41/46 passed using ten workers. Two old tests
  selected all file inputs and became ambiguous after the second uploader;
  added a specific `artwork-file` test ID. Three cold-hydration/load timeouts
  occurred under concurrent local Worker/GPU load. E2E now defaults to one
  worker, with explicit CLI override for a separately provisioned load run.
  No application capacity/load certification is inferred from serialization.
- A later targeted run saw local Worker HTTP 500 / `Network connection lost`
  at `workers/runner-worker/index.js:107`. Restarted the owned preview without
  source changes; the fresh 2/2 targeted run passed, followed by the full 46/46.
  Cause of this development-runner failure is not established or patched.
- Reviewed screenshots exposed overlapping inherited numeric styles; scoped
  the mask controls and added a sidebar-bounds assertion. Independent source
  images and actual browser isometric/bottom screenshots were inspected.

Artifacts outside source:

- `outputs/WapkerPac-Sample-Kits-2026-10-20.zip`: 131,131 bytes; SHA256
  `C99A834620DF1F82BA67C831F454C2D89FCBEC1FF170F05BD0D34D5A9093E776`.
- `outputs/WapkerPac-Lock-Studies-2026-10-21.zip`: 29,579 bytes; SHA256
  `474CE0D830E1BB92CAFC9E787497BBD9BC5E25084FE104DB8FB75CBD2E81B92C`.

All source study SVGs are derived, unvalidated working-mm output, not original
paired reference exports or a cutting approval. Actual units, glue pairs,
contact/friction and physical fit remain unverified; the primary library stays
30 prototypes. See `docs/research/lock-mechanism-studies.md`.

Hosting lookup again returned `Sites project not found` on 2026-10-21 for the
unchanged manifest ID. No substitute Site, deployment or new GitHub push.
Owner/session isolation, asset lifecycle and tested D1/R2 backup/restore remain
separate public-release gates. Historical results below retain their own bases.

## Local Windows integration — 2026-10-19; handoff finalized 2026-10-20

Current local base: clean `main` at `04c0f350accf88759dcf8930bc0990816b853816`.
Input `WapkerPac-main_2-upgraded.zip`: 6,324,138 bytes; SHA256
`92eca6944ddd416950c71cb4ae333d4bfb08cbad543e4ac15a4fc98fe6a00d6f`.
765 entries / 8,312,208 uncompressed bytes passed traversal, symlink,
case-collision and member/total-size checks before separate extraction. All 27
manifest SHA/size entries verified; baseline matched raw or LF-normalized hashes.
Applied 22 source/doc/manifest paths, not a whole-tree copy. Six historical logs
remain in the separate inspection tree, not as new local test results.

Windows, Node 24.13.0, pnpm 11.25.0, Three 0.180.0, Playwright 1.62.1 Chromium.
No install, migration or runtime-config replacement. Local QA used port 3000 and
isolated created/deleted QA projects, not production projects or real uploads.

| Fresh command/run | Run / pass / fail / skip |
| --- | --- |
| Post-merge unit suite | 216 / 216 / 0 / 0 |
| Final unit/material/loader suite | **221 / 221 / 0 / 0** |
| `pnpm typecheck` | Exit 0 |
| `pnpm lint` | Exit 0; 0 errors / 1 existing collection-review image warning |
| Final `pnpm build` | Exit 0; client/server outputs built, existing chunk/classification advisories |
| Final discovery | 44 in 19 files; discovery only |
| First targeted browser run | 7 / 5 / 2 / 0 |
| UV/foil targeted rerun | 3 / 3 / 0 / 0 |
| Extended acceptance first run | 4 / 3 / 1 / 0 |
| Window/glue + work-budget rerun | 2 / 2 / 0 / 0 |
| Interrupted initial full attempt | 15 completed: 14 pass / 1 fail; not a completed 44-case sweep |
| Inspection/context-loss post-fix | 1 / 1 / 0 / 0 |
| Second interrupted attempt | 33 completed: 31 pass / 2 fail (runtime HTTP 500 and inverse menu overlap); not a full sweep |
| Final targeted UI/window/context regression | 3 / 3 / 0 / 0 |
| Final full E2E | **44 / 44 / 0 / 0**, no flaky tests; 675,570.609 ms (11.3 minutes), fresh server, no retries |

The final run started `2026-10-19T16:41:16.873Z`. Its report is
`work/upgrade2-e2e-final.json`; all 44 cases completed against the final runtime
source. Final handoff edits affect documentation/receipts only. The local preview
is no longer listening at port 3000 at handoff; no public deployment occurred.

### Failures explained and fixes

1. Inside foil test clicked the intentionally disabled outside-artwork proof
   button. Select the actual artwork side before checking the finish rejection;
   no gate or assertion was removed.
2. UV is view-dependent clearcoat, not white ink. Head-on samples differed by at
   most 2 RGB bytes; the added oblique view differs by 7, with outside-mask pixels
   unchanged. The test requires localized >2 response, unchanged uncoated samples
   in BOTH views and a different angular response. No fake albedo brightening.
3. New window test assumed `#f1f5f9`, while the actual studio default is
   `#f0f3f8`. Exact expected RGB now comes from the studio contract, not a changed
   screenshot golden or relaxed tolerance.
4. Actual inspection/context-loss testing found the inspection toolbar blocked
   open renderer-menu clicks. The trace reports `inspection-toolbar intercepts
   pointer events`. Open menus now rise above that layer. The regression retains
   inspection, actual WebGL loss and normal mouse clicks; no force-click bypass.
   The next attempt exposed the inverse overlap: a raised menu could cover the
   inspection checkboxes. Inspect view now closes its popover automatically; the
   Mailer test asserts this and reopens it for later actions. Both directions and
   context recovery pass the final targeted run.
5. A window-case reload received HTTP 500 before mounting the editor. Its trace
   records `internal error; reference = l6hqkdiruhr7i3tt3ok3jkcl` from
   `workers/runner-worker/index.js:107`, not a pixel mismatch. No retries or
   assertions hide it. The exact case passed again in the final targeted run.
   The last full run uses a fresh local server after build with no source/doc
   edits during execution; the failed trace is retained.

Code review also found synchronous baking could block cancellation inside one
panel. Cooperative row-baking now shares the reference compositor, yields within
a panel and checks abort before publishing a mesh. CPU work has a 64-layer /
32 M sample budget, alongside existing texture/image budgets. Tests prove
byte-identical reference/async maps, event-loop service, mid-panel abort and
over-budget error/recovery. The Three adapter supports legacy CSS board colors
without rewriting OPD. Loader cleanup releases owned image handles.

### Actual evidence and boundaries

Fresh `work/upgrade2-*.log` / `.json` and exported fixtures are included in the
separate evidence ZIP. Handoff `manifest.json` hashes source/evidence;
`source.diff.patch` includes new files. Original `UPGRADE-MANIFEST.json` describes
the input ZIP, not the final local fixes.

- PNG partial/rotated foil outside/inside, UV on/off front/oblique, missing-asset
  failure and repair are real browser downloads. Sheet masks span panel seams
  without per-panel fitting; inside reflects once.
- Folded PNG/JPG, viewport Save view and dramatic-light PNG share the ready scene.
  The real-codec 1280×720 video decodes foil-bearing, differing orbit frames;
  `finish-video-inspection.json` records codec/name/bytes and frame evidence.
- Window/glue PNGs test a real hole against exact background and explicit glue
  opt-in. Supported masks survive Length/Board, undo/redo, autosave, reload,
  history restore and OPD download. Existing all-33-generator unit tests cover
  physical transforms through L/W/H/caliper, not every GPU combination.
- Basic/GLB/proof and inspection capture remain gated. Slow loads remain
  interactive; replacement/cancellation and actual context-loss recovery run.
- `finish-work-budget.json` records a three-layer scene's elapsed time, baked
  pixels and three-map byte count. These bytes are NOT a peak heap/GPU-memory
  measurement or hardware-independent speed guarantee. Image limits are checked
  AFTER browser decode, not a peak-decode sandbox; original artwork may retain
  additional decoded textures.

Final measured three-layer reload-to-ready time was 5,926 ms, including page
startup, loading and rendering (not isolated bake time): 4,188,056 baked pixels,
50,256,672 map bytes before mipmaps. Final MP4 was 274,186 bytes, 1280×720;
the two decoded sample frames had 2,222 and 2,218 foil-colored pixels and different
image signatures. Both are single-device observations, not performance targets.
Fresh machine-readable summary: `upgrade-spot-uv-foil/local-windows-checks.json`.

This is bounded RGB software presentation, not press separation, calibrated
foil matching or physical assembly certification. Channel/invert/opacity/ordered
overlap combinations have CPU/material tests, not exhaustive GPU screenshots.
Peak-decode/upload safeguards, mask-authoring UI, emboss/deboss, finish GLB/proofs,
complete locks, physical samples, ownership and backup/restore remain separate.
No commit/push/deploy/public beta, remote config change or legacy execution.
REA MCP identity was verified; no new competitor capture/recovered shader claim.

## Retained Spot UV / Foil ZIP preparation — 2026-10-19

This is the latest checkpoint for the upgraded ZIP. It supersedes prior
contract-only finish statements, while retaining dated local Windows / REA / git
history below. Input: `WapkerPac-main_2.zip`, SHA256
`14d713f2e36403b71890ef482627bc083dd0c6982580e727fec5592f0dbd04ce`.
The ZIP had 749 regular files, extracted separately after path checks. Its
package.json/lockfile matched available dependencies; no install or dependency
change was needed. Node 24.19.0, Linux, Three 0.180.0. Commands used the installed
local binaries directly; this did not modify package scripts.

| Fresh check | Actual result |
| --- | --- |
| Baseline `node --experimental-strip-types --test tests/*.test.ts` | 200 passed / 0 failed |
| Upgraded same unit command | **216 passed / 0 failed**, including 16 new finish/material/loader tests |
| `./node_modules/.bin/tsc --noEmit` | Exit 0 |
| `./node_modules/.bin/eslint .`, after build output exists | Exit 0; 0 errors / 1 pre-existing `collection-review.tsx` image warning |
| `./node_modules/.bin/vinext build` | Exit 0, client/server builds complete; existing large-chunk and route-classification advisories |
| `./node_modules/.bin/playwright test --config=playwright.e2e.config.ts --list` | Exit 0; 39 tests / 18 files discovered, including 3 new cases. **Discovery only.** |
| Browser/GPU/actual new PNG/video tests | **NOT RUN in this environment**. No available permitted browser-control workflow; no substitute preview server/browser launched. Run locally using the handoff. |
| Synthetic bounded CPU bake | 26 panel sides / 4,180,128 pixels in 1,258 ms, one run with one 1×1 mask and no artwork; not GPU/FPS/export/network or a device-independent performance guarantee |
| Canonical structure and compatibility | New tests check unchanged OPD/readiness after bake; existing all-33-generator mask/artwork preservation and 200 regressions pass |
| REA / remote writes / data | No new REA connection/capture/setup, legacy binary execution, commit/push/merge/deploy or production D1/R2 mutation |

Raw baseline/unit/typecheck/lint/build/discovery logs and machine-readable check
status are under `docs/verification/upgrade-spot-uv-foil/`. The manifest records
baseline and upgraded hashes for changed/new files so local Codex can merge
without overwriting newer work. Original package/lockfile, DB schema, runtime
config, canonical geometry and existing fixture data remain unchanged. ESLint
alone gains `dist/**` in its generated-output ignores: a post-build check found
that the prior rule scanned vinext output and reported bundled third-party JS.
The final lint result above uses that ignore; no source rule was disabled.

### Implemented and verified at CPU/material level

Spot UV and foil share artwork's mm/UV frames on separate inside/outside faces.
The new compositor defines linear-luminance versus alpha, bounded inversion,
opacity×strength, ordered coating/foil overlap and standard Three map channels.
Per-panel geometry preserves real holes and side winding. Scene-pixel and
decoded-asset budgets are explicit. Missing/unreadable assets and stale anchors
raise errors; the loader aborts when a preview is replaced. Original artwork and
finish readiness are both awaited before Solid capture. Type-only and disposal
paths were reviewed; actual WebGL lifecycle still requires local acceptance.

Basic, GLB and SVG artwork proof stay blocked for active masks. Active
emboss/deboss, including mixed documents, remains unimplemented and base-only
with presentation blocked. Inspection coloring/transparency must be off for
finish capture. OPD retains every mask; explicitly structural exports keep their
existing scope. No finish controls, relief geometry, print separations, ICC/CMYK
or manufacturing qualification are implied. Texture resolution is bounded to
1024 per side and 4 MP/scene even for a higher-resolution raster capture.

### Required local acceptance before authoring UI

Run `finish-rendering.spec.ts`, `finish-masks.spec.ts`, `artwork-sheet.spec.ts`
using the existing E2E config, repair failures, then run the full suite. Inspect
actual PNGs on both sides, partial/rotated masks and crease continuity, UV on/off
and foil/UV overlap, windows, glue, Board/LWH, undo/history/reload, asset failure
and repair, context loss/unmount, Save view and turntable. Full directions are
in `CODEX-UPGRADE-PROMPT-TH.md`. Earlier browser results below are historical,
not fresh validation of this renderer. This upgraded ZIP is reviewable code
with passing software checks, **not completed browser or physical acceptance**.

## Private source checkpoint validation — 2026-10-19

The user authorized commit/push after the local research checkpoint. An
authenticated read-only GitHub API check confirmed `rivonix/WapkerPac` is private,
default branch `main`, with push permission. Fresh fetch matched the reviewed
local base (0 ahead / 0 behind). No visibility, hosting or live-data change.

Fresh `pnpm test` (200 passed), `pnpm typecheck`, `pnpm lint` (0 errors / one
existing image warning) and `pnpm build` passed before commit. The existing build
chunk/route-classification advisories remain. Logs are app-local ignored
`work/github-checkpoint-{test,typecheck,lint,build}.log`. No new browser sweep was
run; earlier precise results below remain unchanged.

Reviewed candidates are source/tests/docs only: 42 files. Bounded credential
pattern/path checks returned zero findings, not a full history/security audit.
No config/secret backup, research payload, dependency cache, installer, user
upload or database content is included. Remote-ref comparison after push is the
publication check; source backup does not certify production fit or back up D1/R2.

## REA setup and first live research checkpoint — 2026-10-19

This later section supersedes the earlier REA availability/deferral statements,
not the historical artwork test results. The user resumed the REA master prompt
and explicitly approved the reviewed Codex-only registration, backup and matching
skill installation. Full findings, actual Evidence IDs, origin scope, artifact
digests and unanswered questions: `docs/research/rea-findings.md`.

| Check | Actual result |
| --- | --- |
| ZIP / official GitHub / npm identities | Kept separate. npm latest checked 6.7.0; supplied ZIP 6.7.0; GitHub main moved between two observations while still declaring 6.7.0. Not treated as identical bytes. |
| Scoped doctor before setup | Exit 1: Node 24.13.0 healthy, Codex registration and skill missing. Native engines are optional and unrelated to static JS. |
| Setup dry-run / approval | Exact config/backup/skill paths shown; human approved. Refreshed plan before apply because unrelated config changed while approval was pending. |
| Approved setup | Exit 0, configured_codex + installed_skill; actual pre-apply config backed up and retained unchanged as the new config's prefix. No other client/provider/app dependency change. |
| Scoped doctor after setup | Exit 0; Codex registration and matching skill v42 aligned. Broader optional environment is not fully provisioned. |
| Separate production-stdio self-test | Passed startup, version 6.7.0, protocol 2025-11-25, 207/207 tools, 6/6 prompts, matching catalog digest and target-free binary_session request. Not an active-chat connection test. |
| Registered Windows launcher | `cmd.exe /d /c npx -y rea-agents@6.7.0 mcp doctor` also passed through the normal npm cache, with scripts ignored/optional dependencies omitted during acquisition. Report outside app source: `work/rea-registered-runner-self-test.json`. |
| Current chat REA tool inventory | Still absent; reconnect needed to verify actual in-chat tools/server identity. CLI is functional; no repeated setup is needed. |
| Public catalog/detail captures | Both succeeded; requested final DOM/accessibility/screenshots captured and hashes verified. Network-content coverage partial at explicit budgets; limitations retained. |
| mm/length interaction | All 7 declared actions completed. Observed mm switch, 120→150 length edit and final 150×60×160 readout. Requested artifact/event scope complete, not website-wide coverage or manufacturing verification. Popup URL is unknown. |
| Script export | Rejected CLI-wrapper input retained; extracted unchanged full Evidence then accepted. 129 exported / 8 unavailable. No refetch or execution of exported source. |
| Selected static analysis | 4 CDN-origin sources, 58,124 bytes, 0 parse failures. 125 inventoried files unselected; semantic coverage partial/truncated at declared ceilings. No shader/anchor/resize algorithm recovery claimed. |
| Evidence reuse | Authenticated inline summary, module page and exact source-module views succeeded without rerunning analysis. |
| Fresh WapkerPac regression | `pnpm test`: 200 passed / 0 failed; `pnpm typecheck`: passed. Logs in app `work/rea-checkpoint-unit.log` and `work/rea-checkpoint-typecheck.log`. |
| App UI/browser/build | No application source/lockfile/runtime storage change in this REA checkpoint. Earlier build/lint/browser evidence retained below, not claimed as freshly rerun. |
| Legacy execution / remote writes | No supplied legacy EXE/DLL execution, WapkerPac commit/push/merge/deploy or production storage mutation. |

REA capture commands completed normally with owned temporary browser lifecycle;
no existing user browser or project was attached and no WapkerPac server was
started. Research artifacts remain outside the app/compiler/Git source tree.
No config/backup contents or captured third-party scripts were added to source.
Finish masks remain data-only; physical samples, lock qualification and ownership
isolation remain unverified. This checkpoint does not mark those features done.

## Earlier local integration and artwork checkpoint — 2026-10-19

This section supersedes only current capability/result claims in the retained
ZIP snapshot below. Source checkout: `rivonix/WapkerPac`, `main`, unchanged base
`83fb231c09dda6e844959113adbc5c9240719452`. Node v24.13.0 and existing pnpm
11.25.0 runtime were used. No dependency/version or MCP configuration changes.

### ZIP integration

- Input: `C:/Users/spind/Downloads/WapkerPac-main (1).zip`; SHA256
  `AA041FA8C2252EB57BD85DD84E5ED33D86CF8494539C75F60B91F50C2B56E4C6`.
- 822 archive entries, approximately 8 MB uncompressed. Entry paths and symlink
  attributes were checked before separate extraction; no whole-directory overlay.
- Compared source: 571 exact matches, 149 line-ending-only matches, 18 substantive
  additions/changes; no newer local-only tracked source found at the initial clean
  checkpoint. Preserved config, lockfile, assets, secret/storage/hosting identity.
- Applied readiness changes: collection-review/library-client/model-readiness/
  production-export/ready-template-card/use-model-readiness; architecture/progress
  and these plan/verification docs; export preflight/production/SVG; geometry
  model-readiness; library collection-50 and ready-page server/client; readiness
  regression tests. No staging, commit, branch merge, push or deploy.
- Retained extraction:
  `C:/Users/spind/Documents/Codex/2026-08-26/files-mentioned-by-the-user-packlib800setup/work/zip-import-1b67e06066a246428a3db3c1bebdaa7a/WapkerPac-main`.
  It was moved out of the app's TypeScript include tree after the compiler
  exposed an obsolete archived call signature. This was an inspection-path
  problem, not a reason to compile/edit the archived copy or change tsconfig.

### Executed checks

| Check | Actual local result |
| --- | --- |
| Re-run imported baseline | 187 unit tests; typecheck, lint and build passed |
| Baseline browser smoke | 3 branding/structure-change cases passed |
| Current complete unit suite | 200 passed, 0 failed |
| Current TypeScript | Passed |
| Current lint | 0 errors; one pre-existing collection-review image warning |
| Current production build | All 5 environments passed; existing >500 kB chunk advisory and Vinext unknown-route classification remain |
| Focused artwork/mask browser suite | 4 passed, including actual outside/inside PNG pixel checks, history/reload and export files |
| Complete functional browser suite | 36 exercised: 35 passed, 1 camera accessible-name failure; fixed, then 5 relevant cases passed on rerun (see exact scope below) |
| Visual evidence | Real 2D/folded and flat GPU screenshots inspected; no golden screenshots blindly regenerated |
| Physical cut/fold or print-color qualification | Not performed |
| REA-produced analysis | None; actual availability blocker described below |
| Remote commit/push/branch merge/deploy | Not performed |

Commands from the app source root:

```powershell
pnpm typecheck
pnpm test
pnpm lint
pnpm build
pnpm test:e2e branding.spec.ts structure-change.spec.ts --workers=1
pnpm test:e2e artwork-sheet.spec.ts finish-masks.spec.ts --workers=1
pnpm test:e2e --workers=1 --reporter=list,json
pnpm test:e2e artwork-sheet.spec.ts mailer-render.spec.ts tuck-preview.spec.ts --workers=1 --reporter=list,json
```

On resumption the normal shell PATH no longer exposed pnpm/git, but the same
already-installed bundled executables were available. A command-local PATH
addition was used, without installation or global configuration changes.
The first complete browser run was interrupted by later user messages, with no
completed report. A resumed cold-start collided with Vinext's active startup lock;
the same owned server was allowed to become ready, then the suite was rerun with
`PLAYWRIGHT_SKIP_WEBSERVER=1` and JSON output `work/e2e-final.json`. These are
environment/interruption events, not passing application checks.

The new unit cases cover shared sheet/panel frames, inverse transforms,
inside reflection, UV continuity, real window holes, regeneration/explicit Fit,
normalization/legacy compatibility, structural/proof separation and all four mask
kinds. All 33 generators preserve mask data while geometry/material/readiness
match an equivalent unmasked definition. Invalid mask versions/assets/transforms,
duplicate IDs and unsupported displacement are rejected.

Browser acceptance uploads the numbered SVG through the real asset route;
checks one placement across 12 non-glue RSC faces, 13 after explicit opt-in;
drags/scales/rotates it, Undo/Redoes, changes L without resizing art, reloads,
restores history, and downloads actual embedded SVG, GLB and OPD. GLB contains
12 artwork nodes with the sheet space metadata. PNG samples confirm red-above-
blue and matching color across a crease from both physical print sides.
The final run also exercises partial-image edge clipping against bare kraft.
Finish-contract browser acceptance covers save/edit Board/edit L/reload/history/
OPD and confirms PNG/GLB/proof fail explicitly while masks remain stored.

Failures found during development were not relabelled as passes: float rounding
and the existing upload route's 200 status were corrected test assumptions;
drag Undo exposed a real deferred-reference bug, fixed by capturing the original
domain before the queued updater. Side editing after restore exposed missing
selection synchronization, now fixed. The initial inside-pixel sample hit the
mirrored number glyph rather than flat color; source-to-sheet sample coordinates
were corrected after inspecting the actual PNG, not by loosening color thresholds.

### Local proof artifacts (ignored generated work, not source backup)

- `tests/fixtures/artwork-seam.svg`: source fixture with numbers 1–4, right arrow,
  red/green/blue bands and crease guides. SHA256
  `5CA307306790E87501A93592E00127E56E260913A108CF101CAF20402D03A711`.
- `work/artwork-sheet-2d.png`: transformed 2D blank and folded GPU preview together.
- `work/artwork-sheet-flat-3d-outside.png`, `work/artwork-sheet-flat-3d-inside.png`:
  both physical faces viewed from their correct camera sides.
- `work/artwork-sheet-pixels-outside.png`, `work/artwork-sheet-pixels-inside.png`:
  actual 2048² GPU downloads used for pixel assertions.
- `work/artwork-sheet-partial.png`: partial frame / no clamped-edge painting check.
- `work/artwork-sheet-proof.svg`, `work/artwork-sheet.glb`,
  `work/artwork-sheet.opd.json`: actual downloaded output files.
- `work/finish-masks.opd.json`, `work/finish-masks-contract.png`: persisted mask
  contract and the honest base-preview/export limitation notice.
- `work/e2e-final.json`: completed full-suite report before the camera-name fix
  (35 passed, 1 failed, 435.2 seconds); retained without rewriting the result.
- `work/e2e-camera-retest.json`: post-fix targeted report (5 passed, 0 failed,
  57.6 seconds), including the previously failing partial-image case.

Browser cases use independently created QA projects, not user projects. Completed
cases remove their own project records; interrupted cases are not grounds for
speculative deletion of unrelated records. Asset ownership isolation is still
an explicit public-beta blocker, and test fixture uploads are not an authorization
test. This source increment is not a D1/R2 data backup.

### Evidence ledger — not REA-issued IDs

IDs below are local WapkerPac research IDs, not evidence fabricated as REA output.
They record the checks before the later, separately deferred REA master prompt.

| Evidence ID | Classification / target and reference | Observation, input/version/hash and limit |
| --- | --- | --- |
| WP-20261019-ZIP-01 | OBSERVED · supplied WapkerPac ZIP / entry and normalized-source comparison | SHA256 above; 18 real source differences, not a wholesale replacement or proof of runtime correctness |
| WP-20261019-REA-01 | OBSERVED · enabled tool inventory, command discovery and relevant Codex config sections | No REA/reverse-engineering MCP declared, `rea` command absent, no REA registration found; configuration not changed or printed with secrets |
| WP-20261019-REA-02 | OBSERVED · `C:/Users/spind/Downloads/rea-main.zip`, README and package metadata only | `rea-agents` 6.7.0, CLI entry `scripts/rea.mjs`, Node `^22.19 \|\| ^24.11 \|\| >=26`; archive SHA256 `6970EA4DCFB2913165EF362339B947739217B3BB566888DD8E956C5D5932D97A`. Source archive does not establish installed providers/session/CLI |
| WP-20261019-REA-03 | OBSERVED · installed-package/PATH checks and plugin discovery | Global npm prefix missing and no cached npx package found; plugin search did not find REA. No doctor/setup/provider install or binary analysis was run |
| WP-20261019-PAC-01 | OBSERVED public vendor claim · [structural design page](https://www.pacdora.com/resource/structural-packaging-design) | HTTP 200 at 2026-10-18T21:10:22Z (2026-10-19 Bangkok); decoded UTF-8 HTML 203,996 chars, SHA256 `F2CD5DB8B317DD702A80BE099124ABA99308308EAA8E3DCFEFE41B2AF9E59A0C`. Claims size/artwork/3D workflow; no internal transform observation |
| WP-20261019-PAC-02 | OBSERVED public vendor claim · [render technology page](https://www.pacdora.com/introduction-to-pacdora-3d-rendering-technology) | Same observation time, HTTP 200, decoded UTF-8 HTML 87,594 chars, SHA256 `076DA87E95BC17A677DE7A3E87C7D5A87D965D133C85B4D33F27FD910331161B`. Claims finish/material rendering; actual mask schema/shader implementation unknown |
| WP-20261019-MAP-01 | DERIVED · WapkerPac `packages/artwork/src/index.ts`, `three.ts`, mapping tests and seam fixture | Own invertible mm/UV transform, panel clipping and side reflection, verified against own rendered PNGs; not a recovered Pacdora algorithm or external-vector equivalence |
| WP-20261019-MASK-01 | DERIVED · `packages/packaging-format/src/finishes.ts`, 33-generator and persistence tests | Independent v1 appearance contract and fail-closed output capability guard; not rendered effects, separations or geometry displacement |
| WP-20261019-RESEARCH-01 | INFERRED design direction | Separate substrate, artwork and appearance masks is a useful independent architecture; the cited public pages do not prove a competitor's internal architecture |
| WP-20261019-UNKNOWN-01 | UNKNOWN | Competitor server code/equations/shaders, exact resize policy, proprietary mask formats, physical fit, calibrated allowances, print-color separations and current REA provider behavior remain unverified |

HTML hashes describe decoded response text, not wire-byte archives. Vendor pages
have no reliable software version; content is time-specific. No proprietary code,
assets or template vectors were copied and no legacy EXE/DLL was executed.
REA did not answer the research questions in this increment: connection/setup is
the bounded blocker, while independent source work proceeded normally.

### Current capability and handoff limits

Cross-panel artwork is implemented and tested, not print-color qualified. Basic
raster/CSS is an approximate fallback, not perspective/PBR parity. GLB is a
static pose with 128–2048px per-panel baked textures (4 px/mm), not lossless print
resolution or animation. Structural PDF/DXF/SVG have no artwork or separations;
OBJ/HTML remain structural-only. SVG artwork proof is embedded RGB proof only.

Print-Finish Masks are **data contract/persistence only**. Even the stored
emboss/deboss shading-only mode is not rendered yet. Active masks warn and block
presentation output; hidden/zero-strength/zero-opacity masks permit base proofs.
No finish UI, displacement, print separations or material-parity claim is made.
Next: shared Spot UV/Foil rendering and output capability tests before controls;
handle the newly supplied REA setup/research instructions separately after this
checkpoint, per the user's latest ordering. Physical samples and project/asset
authorization remain mandatory gates before production/public beta.

### Final functional result and scope

The completed 36-case sweep had 35 passes and one failure when choosing the
already-active Front view after reload. Its accessible name was `Front ✓`, while
the same control was named `Front` when inactive. The application now supplies a
stable preset `aria-label` and marks the decorative tick aria-hidden; aria-checked
still communicates selection. No test selector or assertion was loosened.

After that small accessibility change, all 5 relevant browser cases passed:
the full-sheet/persistence/export workflow, outside pixels plus partial-image
edge rejection and repeat Front selection, inside pixels, Mailer renderer modes,
and tuck preview/camera/folding. This is a completed whole-suite sweep plus a
targeted post-fix rerun, **not a claim that a new 36-case sweep was all green**.
Unit/typecheck/lint/build were rerun against the final application source.

Final reproducibility hashes (SHA256):

| Input/report | Hash |
| --- | --- |
| packages/artwork/src/index.ts | BB6C564FEDE75DB77BDA1D79E42E3B69B783E034003103713B141FD4D5AEAC95 |
| packages/artwork/src/three.ts | 9952D5ABAA415D504B56ADAA9CD18D57CEE5F7E80E38B38BBD49F545510EBF2C |
| packages/packaging-format/src/finishes.ts | 85C954D5B68D18BACA6E55CAD9B02B8838A2AEADF89865E6915B0B12C418BDD6 |
| work/e2e-final.json | BE8F41DF12B40D282F7514EC493BEBA43AECAC88A020F223CA288A98BC1D4787 |
| work/e2e-camera-retest.json | 28C22184951EF4FFAE99B4507FD816B3B994264E0E9F5A01AB9EF4C9F8884A3D |

The sweep also passed all 30 primary previews with size/Board changes, existing
22-preview checks, CRUD/isolation/revision races/history, four-step Studio actual
downloads, video/error recovery, lazy pagination/filter races and mobile layouts.
The physical/manufacturing, mask-rendering and ownership limits above remain.

---

## Retained supplied-ZIP verification — increment 1 (historical)

Executed 2026-10-19 against the supplied source snapshot using Node v24.19.0.

| Check | Result |
| --- | --- |
| Baseline unit suite | 179 passed, 0 failed |
| Updated complete unit suite | 187 passed, 0 failed |
| TypeScript | Passed |
| Changed-source ESLint | 0 errors; one pre-existing collection-review image-element warning |
| Vinext/Vite production build | Passed all five environments; client and server outputs produced |
| Browser/E2E/visual QA | Not run: managed preview requires control-browser, unavailable in this session |
| Physical sample qualification | Not performed; explicitly remains unverified |
| REA external investigation | Not run: this increment is source-repository analysis with no external behavior question |
| Deployment/remote push | Not performed |

Commands executed from the WapkerPac source root:

```bash
node --experimental-strip-types --test tests/*.test.ts
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/eslint packages/geometry/src/model-readiness.ts packages/export/src/preflight.ts packages/export/src/production.ts packages/export/src/svg.ts packages/library/src/ready-page.ts packages/library/server/ready-page.ts packages/library/server/collection-50.ts app/components/use-model-readiness.ts app/components/model-readiness.tsx app/components/production-export.tsx app/components/ready-template-card.tsx app/components/library-client.tsx app/components/collection-review.tsx tests/model-readiness.test.ts
./node_modules/.bin/vinext build
```

The eight new tests cover:

- All 30 primary defaults retain sampled-prototype status without physical certification or mutation.
- Three incomplete lock studies stay visibly incomplete while preserving the previous study export policy.
- Invalid current geometry is blocked by prototype SVG, PDF and DXF consistently.
- Window provenance changes invalidate the generated-hole exemption and preflight acknowledgement.
- Board, layer membership and fold-staging changes invalidate acknowledgement; format/layer changes also reset it.
- Artwork, appearance, camera, generated timestamp and live pose changes do not invalidate structural assessment.
- Default library summaries agree with the live assessment of their exact definitions.
- The historical collection separates 19 prototypes, three mechanism studies and 28 source-only records.

No browser interaction, screenshot approval, physical fit, external source-vector
equivalence or authorization readiness is inferred from these unit/build results.
The build retains the existing large-client-chunk advisory and reports significant
Google Fonts plugin time. Routes listed as unknown by Vinext static classification
are a framework analysis limitation, not a completed runtime route test.

The source ZIP preserves the supplied layout and original files, adds the source,
regressions and engineering notes for this increment, and excludes installed
dependencies and generated build/runtime output.
