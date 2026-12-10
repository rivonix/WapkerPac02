# WapkerPac architecture

Current source review: 2026-10-27. Earlier milestones remain in the dated progress log.

## Current workflow

The primary library contains 30 clean-room parametric prototypes. The 33 current/
study registry entries plus six lookup-only retained slotted revisions provide
39 compatible ID lookups; three incomplete lock studies
are excluded from the primary collection. The editor follows Structure/board,
Artwork, Studio and Export using the same canonical OPD throughout.
All 30 current defaults pass software checks. Original RSC v2 and 0202-0206 v1
remain cutter-blocked; v3/v2 replacements are selected by the primary library.
Old projects keep their own generator until an explicit Structure change.
None is physically certified.

OPD 1.1 is the source of truth and millimeters are canonical units. Deterministic
generators produce semantic cutting geometry, panels, hinge graphs and material
data. The 2D editor, Three.js solid-board renderer, Basic 3D fallback, inspection
and exporters derive their output from that definition. Renderer/canvas state is
not a second persistence model. Nominal L/W/H remain crease-reference dimensions.

Optional OPD 1.1 crease associations distinguish disjoint pieces on one physical
hinge (`additionalSegmentIds`) from continuous material edges closing loops
outside the transform tree (`creaseConnections`). Both retain original geometry;
neither creates guessed glue/lock contacts or a second parent. Canonical
transformed endpoints must remain coincident through the sampled motion.
Source shell/unit/assembly mapping remains a separate qualification gate, even
for a crossing-free pose. See `docs/algorithms/crease-connections.md`.

Local Vite transport removes the outer idle-close deadline and adds redacted
API request/cause diagnostics only during `serve`. A bodyless API read bridge
also drains the single original GET/HEAD after browser cancellation, using the
same local endpoint and auth headers; mutations/uploads/WebSockets bypass it.
Sixteen upstream sockets and a 30-second read inactivity bound limit its scope.
Existing server/write deadlines and production Worker behavior are unchanged;
no writes are replayed. The observed native abort path is mitigated locally;
native internals and intermittent exported-video seeking remain tracked rather
than cleared by a successful replay.
See `docs/verification/local-transport.md` and the current verification receipt.

## Ownership boundaries

| Owner | Responsibility |
| --- | --- |
| packages/packaging-format | Versioned OPD contracts, IDs, units, curves, panels/holes/components, hinges, artwork and material/view state |
| packages/artwork | Canonical sheet/panel artwork transforms, side reflection, clipping membership and shared GPU/glTF surface UVs |
| packages/dieline and packages/templates | Deterministic parameter regeneration, structural board rules and authored template intent |
| packages/folding | Renderer-independent recursive matrices, staged folding and articulated tuck studies |
| packages/geometry | Validation, sampled inspection, assembly assessment and combined current-size readiness |
| packages/import-* | Bounded parsers, format/units normalization and source evidence; unsupported geometry remains explicit |
| packages/library/server | Paginated source catalogs and generated primary-library pages with derived readiness summaries |
| packages/export | Structural preflight, vectors, rasters, meshes, portable viewer and assembly companions |
| app/components | Interaction, domain transactions, view state and presentation of owned assessment results |
| app/lib/projects, route handlers and db | D1 project/version persistence, R2 artwork and revision checks |

## Readiness and structural export

packages/geometry/src/model-readiness.ts combines the existing production and
assembly assessments. It distinguishes a blocked model, an incomplete-mechanism
study and a software-checked prototype. Physical verification stays unverified;
passing sampled poses does not certify contact, friction, locking or manufacture.

The same summary feeds library cards, Quick View, the editor and the historical
50-shape review. Cards describe their generated default size; interactive views
describe the current definition. use-model-readiness memoizes on the assessment
owner's fingerprint, including structural material, fold setup, line-group
membership, provenance and the explicit assessment revision. `assembly-2026-10-25-slotted`
invalidates earlier acknowledgements and sample bindings even for unchanged
geometry. Artwork, camera, appearance and live animation
progress do not invalidate structural qualification.

The shell sweep is supplemented by an end-pose closure slab check using actual
triangulated contours and displayed layer offsets. Named 0202-0206 profiles also
face a nominal-schematic proportion check, not a calibrated board allowance or
standard certification. The six new versions encode actual four-level scores
and a one-caliper return seam, without the old display shim. A scoped convex
stock-prism test samples nonadjacent volumes, alongside die/mesh edge ownership
and actual lap-plane/profile checks. Shared-hinge bend zones, adhesive forces,
compression and continuous-time collisions are not certified. Details:
`docs/algorithms/slotted-stock-revisions.md`; the 2026-10-22 audit is historical.

Authored clean-room simple facet chains map a side glue lap to their final
facet; imported sources still require independent partner evidence. Assembly
guides distinguish taped butt seams, real paper laps and actual tongues. The
qualification workbench recomputes this same readiness for size/caliper changes:
RSC v3 restores its three candidate cases, giving 15 current packets across
five families. Old 12/15-packet archives are historical. Physical records remain
blank; no packet is an approved physical sample.

PDF/DXF and the explicit prototype SVG exporter share the current-size gate.
Raw SVG serialization also exists for non-cutting proofs. Export acknowledgement
belongs to structural inputs, output format and effective layers, and resets
when those inputs change. The existing policy permits explicitly labelled
mechanism studies as prototypes; it does not promote them to complete assemblies.
Structural vectors contain no artwork/color separations.

## Library and source evidence

The browser-safe template registry is separate from the source catalogs.
PackLib has 501 reference records and Packmage has 1,120 reference records,
served through bounded server APIs. Reference counts are not counts of qualified
templates. Four Packmage engineering pilots have study previews; source grammar,
units/basis, vector equivalence, contact and physical gates remain separate.

The historical 50-record collection retains 22 generated entries and 28
source-only candidates: current assessment gives 19 software prototypes and
three incomplete studies. Dated 22-generator reports retain their
history and do not replace live current-size assessment.

The requested factory pre-glued, flat-shipping octagonal tray is a future
separate topology/version, not the existing taped tray relabeled. Scored corner
panels, glue-preserving closed-loop motion and physical flat-shipping tests are
required; no completed new generator is implied by its design document.

Legacy installers, DLLs and EXEs are static research inputs, never web runtime
dependencies. No runtime code calls a proprietary geometry engine.

## Routes and persistence

/ redirects to /library; /library/[template] is Quick View. /projects and
/projects/[projectId] manage unique project records. /import, /engineering,
/reference/packlib and developer/admin tools retain their distinct purposes.

D1 stores definitions and template-version IDs. Autosave uses expected revision
checks; stale tabs cannot overwrite newer work. Version history/restore and
independent duplicate projects are implemented. R2 holds uploaded artwork.
Project and asset ownership/session isolation is still required before public
multi-user use; a random project ID or asset key is not an authorization check.

Artwork accepts bounded PNG/JPEG/WebP and SVG uploads with existing signature
and SVG-content checks. SVG responses use a restrictive content security policy.
Those controls do not substitute for ownership checks or a broader security review.

## Remaining boundaries

- Artwork supports legacy panel-local and full-sheet millimeter placement; supported outputs and print-finish limits are described below.
- Solid rendering and GLB/OBJ/raster/video exports exist; codec, resolution and material support are output/device dependent.
- Curved-crease deformation, continuous compliant-board contact, compression and real lock engagement are not implemented.
- Imported unknown holes/disjoint regions retain contact-qualification gates.
- Exact inside/outside dimensions and board allowances require measured calibration and physical samples.
- Source archives do not contain live D1/R2 user data; saved projects/assets need separate data backup.

## Cross-panel artwork (2026-10-19 local increment)

One OPD `ArtworkPlacement` can use `coordinateSpace: 'sheet-mm'`. Its x/y are
millimeter offsets from `definitionBounds` top-left; width/height are physical
millimeters, scale is unitless and rotation is degrees about the image center.
The legacy/omitted `panel-local` space keeps centered panel-relative offsets.
Both regenerate from the domain state, not transient renderer state.

`packages/artwork` owns the forward/inverse frame and UV transform. Sheet art
uses a single frame across every panel; it is not independently fitted to each
face. The 2D SVG proof clips the transformed image against actual panel contours,
including holes and disjoint components. GPU/glTF use hole-aware triangulation
and the same UV mapping. GPU fragments outside image UV bounds are discarded;
glTF bakes the physical image into transparent per-panel textures (4 px/mm,
128–2048 px per axis). Panel clipping does not invent material over a window.

The authored +Z face is outside; inside art is supplied as viewed from inside,
mirrored in the canonical outside-coordinate sheet proof, and rendered on the
negative-Z surface with reversed winding. Full-sheet art excludes glue flaps
unless explicitly opted in. Side changes select the edited artwork so the
sheet proof switches to that side rather than apparently losing the image.

`resizeBehavior: 'physical-size'` preserves placement values through board/LWH
regeneration. The sheet top-left remains the anchor (it may move in absolute
coordinates when the blank bounds change). Fit Sheet is an explicit,
aspect-preserving contain operation; scope changes preserve the current frame.
Drag/scale/rotation use grouped undo transactions. Capturing the pre-edit value
before a queued React state updater fixes the old drag-Undo null-ref race.

Solid GPU PNG/JPG/video, Basic fallback raster, 2D proofs and GLB consume the
same placement contract. Texture loading must finish before presentation capture;
failed artwork is an explicit export error. Basic raster is an orthographic
painter approximation, not GPU lighting/perspective parity. GLB is a static
folded pose, not an animated assembly or a CAD solid.

Artwork SVG proof embeds images and is explicitly an RGB visual proof, not a
cutting file, press-ready PDF or color separation. Prototype SVG/PDF/DXF remain
structural-only and use the shared readiness gate. OBJ and portable HTML remain
structure-only; OPD JSON preserves editable artwork and mask data.

## Print-Finish Masks v1 — contract and bounded Solid surfaces

Optional `finishMasks` preserves old OPD 1.1 files without forcing migration.
Each version-1 record has asset references/hash, side, coordinate space/anchor,
mm transform, physical-size policy, glue opt-in, luminance/alpha channel,
inversion, opacity/visibility, kind and validated parameters. Spot UV has
strength/roughness; foil also color/metalness; emboss/deboss store positive
relief millimeters and `mode: 'shading-only'`. Geometry displacement is rejected.
The optional asset hash is syntax-validated declared metadata, not a claim that
an asset's bytes or ownership have been independently verified. Existing global
appearance presets remain distinct from spatial finish masks.

Masks survive editor/domain conversion, all 33 generators, autosave, history,
reload and OPD export independently of structural material/caliper/readiness.
Missing legacy panel anchors are retained for later review rather than silently
deleting masks during a structure change. Step 02 now includes spatial mask
authoring via `finish-mask-editor` and shared `finishes/authoring` frame helpers.
All edits commit domain snapshots; replacement preserves the original frame.
Signed numeric drafts commit once on Enter/blur, restore invalid drafts, and
do not set dimensions to zero while typing. The structural positive minima
remain unchanged. Active emboss/deboss stay unsupported, not silently dropped.

`packages/finishes` composites artwork and Spot UV/Foil into albedo, physical and
coating maps, then uses standard Three physical materials on the existing
hole-aware surface geometry. Side/UV/physical frames come from `packages/artwork`;
inside reflects once. No structural inputs, caliper or readiness are changed.
The Three adapter normalizes legacy CSS board colors only in derived render data.

GPU preview, PNG/JPG, Save view and turntable await the same surfaces. Async
row-baking yields within a panel and aborts on replacement/unmount before meshes
can be attached. Textures are limited to 1024 px/axis and 4 MP/scene; CPU work is
limited to 64 layers/surface and 32 M pixel-layer samples/scene. Image raster
limits are checked after browser decode, not a claimed peak-memory sandbox.

Active relief/mixed unsupported kinds remain base-only with presentation blocked.
Basic, GLB and artwork proofs reject active finishes rather than silently losing
them. Inspection coloring/transparency blocks finish capture until normal view
is restored. Hidden/zero-opacity/zero-strength masks permit a base proof.
Structural vectors, OBJ and HTML retain their explicit structure-only scope.
See `finishes-surface-v1.md` for channels, compositing, budgets and acceptance.

Flap engineering is derived from canonical OPD contours and full-fold rigid
transforms, not stored UI numbers. `geometry/src/flap-engineering.ts` computes
net mesh area and hole-aware projected overlap only for explicitly authored
receiver intentions. It never synthesizes legacy glue/lock pairs or physical
approval. Step 01 displays/downloads the report; sample-kit version-2 records
bind blank per-flap measurements to a structure SHA. Board free-edge prototype
rules live in `dieline/src/board-allowances.ts`, not in the React presentation.
