# WapkerPac

**New machine or new chat? Read [START_HERE.md](START_HERE.md), then the focused
[handoff](docs/HANDOFF_2026-11-10.md).** Copy [RESUME_PROMPT_TH.md](RESUME_PROMPT_TH.md)
to resume without the old conversation. Private migration payloads and checksums
are attached to the `handoff-2026-11-10` Release; see the [backup receipt](docs/backups/handoff-2026-11-10.json).

WapkerPac (formerly OpenPack Studio) is a clean-room, browser-native parametric packaging CAD foundation. The primary library now curates six prototype families: RSC, corner-glued Mailer, straight/reverse tuck, corner-glued Tray and taped Book Wrap. It retains semantic dielines, panel/hinge graphs, recursive folding, artwork, durable save/reload and exports. The other 27 current designs remain in Development. Old project IDs retain their original generators; no stored project is silently migrated.

The WapkerPac brand covers navigation, editor identity, page/social metadata, icons and presentation/download labels. Existing OPD schema/type names, template IDs, generator provenance, local preferences and event names retain their historical `openpack` identifiers for compatibility. The repository URL and existing Site identity are unchanged. Regenerate the code-native brand SVG raster assets with `node scripts/render-brand.mjs` after changing their vector sources.

```powershell
pnpm dev
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm lint
pnpm build
```

The library separates three availability scopes:

- **แบบกล่อง** — six selected prototype families. New core revisions add 101-pose finite-stock and explicit glue/tuck receiving checks. Glue-free ear-lock Mailer and locking Tray remain outstanding; the current variants explicitly require corner glue. No physical sample is certified.
- **กำลังพัฒนา** — 27 current designs awaiting the new acceptance criteria, including sleeves, polygon studies and incomplete locks. Existing routes and projects remain accessible.
- **คลังอ้างอิง** — 501 PackLib plus 1,120 Packmage metadata records; no inferred manufacturing geometry or Create Project action.

The supplied PackLib packages were analyzed statically and documented under `docs/source/`. They are not runtime dependencies, were never executed, and no proprietary geometry is presented as recovered when it was not verified. The 501-record catalog is server-side and reaches the browser only through the paginated `/api/library` endpoint; it is not bundled into the editor client.

Useful routes:

- `/` — redirects to the single starting point, `/library`
- `/library` — six selected families, All by default; larger development/reference scopes retain eight-record lazy loading
- `/library/[template]` — bookmarkable template Quick View
- `/projects` — saved-project browser with Open, Duplicate, and confirmed Delete actions
- `/projects/[projectId]` — production editor
- `/import` — SVG dieline import and normalization report
- `/reference/packlib` — searchable PackLib reference library
- `/api/library?q=&category=&page=1&pageSize=24` — paginated reference API
- `GET/POST /api/projects` — list and create projects
- `GET/PUT/DELETE /api/projects/[projectId]` — load, rename/autosave, and delete one isolated project
- `/dev/geometry` — geometry, topology, and identifier debugger
- `/dev/legacy` — read-only legacy source inspector
- `/admin/legacy` — PackLib extraction audit

See `docs/ARCHITECTURE.md` for boundaries and `docs/exec-plans/progress.md` for exact status.

See `docs/product/core-catalog-2026-11-09.md` for curation, compatibility and remaining mechanism work. Regenerate exact-OPD studio images with `pnpm exec node --experimental-strip-types scripts/render-core-previews.ts` against the local dev server. Generate the 54-case report and default SVG/DXF/OPD/assembly files with `pnpm exec node --experimental-strip-types scripts/qualify-core-six.ts`. Neither job creates a physical approval.

Every project has a unique URL-safe ID. The exact OPD definition and template-version ID are preserved in D1, so opening or autosaving one project never overwrites another. The legacy `demo-rsc-project` row remains readable through its normal `/projects/demo-rsc-project` URL when it exists, but new projects never reuse that ID.

## Flap dimensions and physical samples

Step 01 → **ระยะและพื้นที่ลิ้น · คู่ประกบ** reports net panel area (holes and
sampled curves included), hinge span/reach, tip inset and authored receiving
panels. Parallel-plane projected overlap is an upper bound, not bonded area,
inward-side proof, locking force or a physical certificate. Mailer free edges
now follow caliper and use staged tuck insertion; corner-tab reach is bounded
by the receiving span. Glue width stays the explicit user parameter.

`/qualification` lists six current families at three size points, including repaired
RSC v3: 18 nine-file, SHA-bound candidate packets with blank per-flap
records. Old 12/15-packet bundles are historical, not current approval.
Regenerate after a board/size edit or
assessment revision. No physical sample is yet approved. H011/C013 no longer duplicate
exact crease axes. All their physical creases are now associated, including
C013's disjoint pieces and H011's continuous-material loop edges; real crossings,
H011 loop gaps and unverified units/glue/lock evidence still block cutting.
Engineering shows these findings, not a false closed/qualified label.
See `docs/algorithms/flap-engineering.md` and the current verification receipt.

The local Vite dev server has a scoped idle-socket mitigation and redacted API
diagnostics. Current engineering acceptance: 307/307 unit tests, 54/54 discrete
core cases, typecheck/build pass. Full browser was 76/78 with two old count
expectations; after correction the final related 16/16 passed. No second full
78-case run is claimed. Exact receipts are in
`docs/audits/core-catalog-acceptance-2026-11-09.md`. A native runtime
crash was reproduced during API cancellation; a serve-only read bridge now
drains original reads without replaying writes. Native internals and intermittent
MP4 seek/decode errors are not certified fixed by a passing replay. See
`docs/verification/local-transport.md` and `docs/verification/major-upgrade.md`.
Private Git history contains reviewed source; the handoff Release separately
contains the local-state/data snapshot. Neither implies hosted deployment,
cloud-data backup or measured-paper approval.

## Inspection and recovery

- L/W/H labels focus the matching dimension editor. The canonical dimensions remain crease-reference sizes; inside/outside values are neutral-plane thickness estimates, not certified internal capacity. Flat-sheet bounds remain separate.
- Camera orbit can start on artwork. Rotate/select modes, inside/outside coloring, transparency and top-flap visibility support inspection.
- Fold inspection reports sampled crossings, protruding tabs and coarse closure gaps. Cutting preflight samples 51 poses; new slotted versions also check convex stock volumes, exact die/mesh edges, real score profiles and return-seam planes. Shared-hinge bend zones, compression, adhesive forces and continuous collision response are not certified. Open trays/sleeves are labeled folded, never closed.
- Saves use mandatory expectedUpdatedAt compare-and-swap. Stale tabs cannot overwrite newer work and can save a separate copy. Each successful update retains the previous saved definition; the history UI lists the latest 50 versions and restores through the same revision guard.
- PDF/DXF preflight checks basic geometry and lets the user choose cut/crease/score/perforation layers. PDF is vector, true-scale with a gauge; print Actual Size. Exports contain structure only, not artwork/color separations. Cut and fold a physical prototype before production.
- Extreme-dimension tests exercise 18 templates at four aspect ratios, three thicknesses and five folding poses for finite geometry. They do not establish safe manufacturing ranges.

## Current 50-shape development collection

The /library/collection-50 route currently distinguishes 19 software prototypes, three incomplete mechanism studies and 28 source-only candidates. Four clean-room adaptations provide triangular, hexagonal and octagonal sleeves plus an octagonal taped tray. Sleeves have open ends; the tray needs taped corner seams. Original PackLib vectors have not been recovered for the 28 remaining records.

Structural export checks the current cutting sheet, graph, 51 fold poses,
end-pose closure slab spacing and named slotted-profile proportions. Findings
block PDF/DXF/SVG cutting export; a rendered closed box does not override them.
The historical 30-model audit is in `docs/verification/assembly-audit-2026-10-22.md`;
current six-die repairs are in `docs/algorithms/slotted-stock-revisions.md`.
Continuous contact, curved-crease deformation and physical Auto/Snap-lock fit
remain outstanding. The **pre-glued flat-shipping octagonal tray v1** now has
authored scored corners and a glue-preserving coupled software mechanism in
`/engineering/mechanisms`; physical qualification remains open. Scored Snap v2
also exists as a separate prototype. Existing taped-tray IDs/projects are preserved.
## Ordered engineering upgrade

The editor now has a Solid 3D preview using the same millimeter fold matrices, extruded board thickness, clipped artwork and measured material profiles. Camera and fold progress update matrices without rebuilding the mesh. Basic 3D remains the fallback when WebGL is unavailable.

Circular arcs and cubic Beziers are stored as optional segment curves. SVG retains paths, DXF retains ARC/SPLINE, and PDF uses cubic pieces for circular arcs. Mailer finger relief demonstrates parameter regeneration. Rigid fold validation rejects curved crease axes until a deformable-shell model is implemented.

Export → GLB / Blender downloads the current folded pose with embedded artwork and meter scaling. Blender's glTF importer can use this file; it contains panel/hinge metadata but is not an animated assembly or an editable CAD solid. Export → OBJ / CAD reference provides a millimeter structural mesh for importing as a reference in a CAD tool. No Plasticity/Parasolid native binaries are bundled into the web app and no live Blender bridge has been installed. Imported files still require assembly and unit checks in those applications.

PNG/JPG rendering uses the active Solid 3D renderer at the selected 2K/4K/8K resolution. The encoded image dimensions are checked: a silently downscaled raster is rejected rather than downloaded under an incorrect resolution label. Save view captures the visible canvas. PackLib source profiles remain defaults; the current measured thickness is authoritative, and the recorded grain angle is metadata rather than a material-deformation solver.

## Four-step studio (2026-10-18)

Primary navigation is deliberately limited to Choose packaging, My projects and Import. Engineering/reference tools live under More tools. The editor has four tasks: Structure/board → Artwork → Studio → Export. Each task keeps the same canonical OPD data; changing structure resets the camera to the new family's view and asks the user to review artwork placement. Existing projects, undo/redo, revision checks and history remain available.

The historical 30-model collection included rectangular and polygonal variants.
The current primary shelf has six families; the other 27 current designs are in
Development. Polygonal end caps and some corner seams require tape/glue; window
film is a separate operation. Auto-lock, Snap-lock and the adapted F2060 are not
presented as physically approved locking assemblies.

- SVG/PDF/DXF: true-scale structural vectors in mm, behind the current-size prototype audit and an acknowledgement to test a physical sample. No AI/native Illustrator export or print-color separations are claimed.
- PNG/JPG: 2K/4K/8K selectable; explicit failure when the device limit is lower. Solid rendering uses the saved background, lighting/exposure and shadow settings. Save view remains a viewport-sized capture.
- 360° turntable: browser-native 1280 × 720 recording, approximately six seconds. MP4 only when the browser supports its encoder; otherwise WebM with its real extension. No fake MP4 renaming.
- GLB: solid folded pose, materials and embedded panel-local/full-sheet artwork; OBJ: millimeter structure reference. Neither replaces a cutting dieline.
- HTML: portable, offline, structure-only interactive viewer in the saved fold pose; no external libraries or private artwork URLs. OPD JSON retains the editable source.

Every implemented feature is available without a paid tier. AI artwork/background generation, Illustrator cloud plugin, deformable curved folds, flexible packaging and a full multi-object studio are not implemented. Public multi-user rollout still needs project ownership/session isolation; the current local workspace data must not be exposed as a shared public project list.

The workflow was informed by public primary references, not copied templates/code/assets: [Pacdora](https://www.pacdora.com/), [shipping packaging](https://www.pacdora.com/resource/shipping-packaging), and [box design guidance](https://www.pacdora.com/tools/ai-box-packaging-design). Browser video capability is detected per [MDN MediaRecorder](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/isTypeSupported_static).

The dated 22-generator audit, 50-record research collection and 30-model/270-case
receipts are historical. Current primary qualification is the 54-case six-family
matrix at 101 poses, with current-size gates and browser workflows. Unsafe
combinations remain blocked, not silently repaired or certified.

Board changes in Editor and Quick View now apply the board family's nominal caliper and regenerate assembly-dependent cuts, reliefs, notches and corner fillets. Measured Thickness overrides are used by 2D geometry, 3D, persistence and exports; foil changes appearance only. The allowance readout shows current values. L/W/H remain crease-reference dimensions; size-limited reliefs may stop increasing at their safe cap. These are explicit prototype rules, not calibrated production bend allowances: print/cut at 1:1 and measure the actual board before production.

## Private source backup

The existing remote is [rivonix/WapkerPac](https://github.com/rivonix/WapkerPac), renamed from `rivonix/openpack-studio`. GitHub API verification on **2026-11-10** confirmed it remains private, defaults to `main`, and the account has push access. The user authorized publishing the complete current checkpoint and a portable handoff. Use Git history/the tagged handoff for the published revision. A source push is not an application deployment.

The checkpoint includes source, lockfile, schema, metadata, tests, visuals,
research records and a focused new-session handoff. It is not a verbatim chat
export. Spot UV/Foil authoring and Solid rendering are already implemented.
Next priorities: full-suite closeout, real-paper trials of six families, true
glue-free Mailer/locking Tray, advanced mechanisms and ownership isolation.

Secrets, environment values, debug logs, dependencies/build outputs and third-party
installer archives are excluded. Local D1/R2 data and selected deliverables are
separate private Release assets, not source files. The current snapshot has zero
saved projects/history/asset rows and 189 R2 objects; it does not recover old deleted
or remote work. See the handoff/backup receipt for exact scope and restore limits.

To recover published source on another trusted machine, clone the private repository and use `main` (or an explicitly chosen published backup tag), run `pnpm install --frozen-lockfile`, configure runtime storage/secrets separately, then run the relevant checks and `pnpm dev`. GitHub checkpoints are not continuous autosynchronization; later local changes need their own commit and push. Free local functionality does not make the private repository or saved project data public.

## Artwork across folds — local increment, 2026-10-19

In a project choose Step 02 → Artwork coordinate space → full sheet / ข้ามรอยพับ
and upload PNG/JPG/WebP/safe SVG. One image spans multiple faces using a common
millimeter frame. Choose outside/inside and optionally print on glue flaps;
actual panel/window outlines clip the result. Drag, corner-scale and rotate in
2D; Undo/Redo, autosave, reload and history preserve the placement.

Changing L/W/H or Board keeps the artwork's physical size and sheet-top-left
offset. Use **Fit Sheet** explicitly to contain-fit the image again. Legacy
panel-centered artwork retains its earlier interpretation. Inside art is viewed
from inside in 3D; its canonical outside-coordinate 2D proof is mirrored in X.

Export has a separate embedded **Artwork SVG proof** with side selection. It is
an RGB visual proof, not a cutter file or press-ready separations. Solid raster
captures await texture loading; GLB embeds baked per-panel artwork textures.
Prototype SVG/PDF/DXF, OBJ and HTML retain their structural-only meaning.

Print-Finish Masks v1 has a validated/persisted contract independent of board
thickness. **Solid 3D now renders Spot UV clearcoat and colored metallic foil**
with the same mm/inside/outside frame as artwork. PNG/JPG, Save view and the
turntable await that shared surface. Missing/unreadable assets or excessive
image/compositing work fail visibly instead of downloading a base-only image.
Basic, GLB and artwork SVG proof still reject active finishes. Step 02 now has
spatial UV/Foil mask upload/replace, mm transforms, both sides and layer controls.
Emboss/deboss remain unimplemented; OPD JSON retains their data. No relief
geometry, print separations or physical material certification are claimed.
See `docs/finishes-surface-v1.md`, the current plan and
evidence/results in `docs/exec-plans/major-upgrade.md` and
`docs/verification/major-upgrade.md`.

The resumed REA research checkpoint, setup approval/backup, exact external
Evidence IDs and partial-coverage/unknown boundaries are recorded separately in
`docs/research/rea-findings.md`. REA is a development research tool, not a web-app
runtime dependency; captured competitor source/assets are not part of WapkerPac.

`/qualification` provides six-family physical sample packets (three sample sizes,
measured-caliper input, structural 1:1 SVG/DXF/PDF/OPD, assembly guide, 100 mm
proof gauge and a blank test record). Packets are not physical approvals or
production certificates. Auto-lock/Snap-lock remain excluded studies. See
`docs/exec-plans/fifty-template-qualification.md` for the evidence-gated 50 goal.

Engineering now also opens internal H011 (articulated auto-bottom study) and
C013 (notched snap-bottom study), with live size/caliper, source-driven 3D and
explicitly unvalidated SVG/report exports. Twelve importer input cases and 101
finite poses/case do not prove glue linkage, contact, original scale or physical
locking. They remain outside Ready to Create; stricter cutter preflight is still
blocked. See `docs/research/lock-mechanism-studies.md`.
