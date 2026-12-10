# Workspace tools, import preparation and board appearance

User requests: merge the duplicate primary/prototype headings, add clear and JSON
memory controls to Projects, explain and demonstrate dieline preparation, then
check automatic 3D paper colour/caliper changes. The existing Paper workbench
system is preserved. No new style theme, dependency or template admission.

## Delivered behavior

- One primary **แบบกล่อง** tab; Development and References remain distinct.
  Legacy prototype page links normalize to primary; the API stays compatible.
- Workspace JSON snapshots preserve latest OPDs and deduplicate available image
  bytes with hashes. Restore creates new IDs/asset keys. Missing/external images
  are explicit warnings, not a falsely complete offline archive. Histories are
  explicitly excluded; clear removes selected histories together with projects.
- Typed native-modal clear confirmation uses explicit version stamps. The actual
  three-statement SQL plan is tested against in-memory SQLite before live QA.
  A stale stamp prevents all three mutations; unselected/new projects remain.
- Project totals/paging include work beyond the old first hundred. Redundant
  decorative heading/workflow hints were removed above the data tools.
- Import provides mm/1:1 and layer guidance, actual SVG/DXF examples, supported
  entity limitations and an analytic preview with unit/envelope readouts. It does
  not infer hinges, glue/locks, panels or 3D assembly from line files.
- SVG physical document units now scale correctly. Canonical WapkerPac mm
  exports retain their original CAD origin instead of translating by display pad.
- Board profiles had changed caliper while retaining the former stock's face
  colour. Cross-family profile selection now updates the face; same-family
  changes retain deliberate finishes and kraft identity. Mesh/Basic/card cut
  edges follow the stock core, not a hard-coded brown or metallic face.

## Actual verification

- Unit **298/298**, zero failed/skipped: `work/workspace2-test-v3.{log,exit}`.
- Typecheck/build pass. Lint **0 errors / 3 pre-existing warnings**.
  Receipts: `work/workspace2-typecheck-v4`, `workspace2-lint-v4` and
  `workspace2-build-final`, each `.log` / `.exit`.
- Related browser **26/26**, one worker, zero retries/skips, **3.9 minutes**:
  `work/workspace2-browser-final.{log,exit}`. Includes six new cases, old project
  lifecycle/history/navigation/paging, material/coupon/current-size production
  downloads, source units and actual UV/Foil PNG pixels. This is not a new
  whole-suite or remote CI pass. An earlier **6/6** focused run overlaps it.
- 3D appearance checks measure actual GPU pixels, caliper, persisted material
  after reload and Basic's stock/core styles. White 0.5 mm → corrugated 7 mm →
  white is captured in `work/workspace2-paper-{white,corrugated}.png`.
- Browser screenshots of desktop/phone Projects and Import, the line preview and
  confirmation were inspected together. No page errors were recorded; only the
  temporary visual fixture was deleted. A post-build restart check confirms the
  exact QA OPD and its actual R2 image both survived, then deletes that fixture.
- Impeccable source detector: **[]**, exit 0 (`work/workspace2-design-detect.json`).
  This is not an independent accessibility or physical-manufacturing approval.

## Retained failures and scope

The first unit sweep was **294/295**: generic SVG viewport normalization moved
the padded canonical origin. The original curve round-trip test was kept, and
explicit validated mm exports now preserve that origin. Final 298 includes the
subsequent stock/core and legacy-reference cases; no tolerance was widened.

First browser **2/4** exposed the all-workspace backup rejecting legacy external
image links; the UI download consequently timed out. The policy now preserves
those links with repair warnings, and restore reports the same limits. Original
logs and traces remain locally under `work/workspace2-*`. Initial typecheck found
new-fixture syntax/inferred-type errors; final typecheck is clean. None of the
failures are removed from the record or counted as passes.

QA clear requests submit only explicitly created fixture IDs; no actual user's
workspace clear or cloud DB backup was performed. Shared images are retained.
No physical trials, production certification, deployment, curved-fold solver,
Auto-lock/Snap-lock approval or glue/contact gate change is implied.

See `docs/product/workspace-and-import.md` for the exact backup limits, ownership
boundary and file-preparation instructions.
