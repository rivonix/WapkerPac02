# REA stage 4 — 3D presentation

6 November 2026 (Asia/Bangkok). Scope: fold order/keyframes, stock layers,
material presentation and camera behavior usable in WapkerPac. Inspection is
static .NET metadata/CIL only. No supplied program or assembly was run.
Software closeout continues on 7 November 2026.

## Evidence and interpretation

The supplied `Eprinter.PackMage.Show3D.dll` has SHA256
`80fa3241c76b9e8a9df2e20dfca70ebbde46f5dd1a69d807f7faa16094eec322`,
MVID `b3759e7d-0f85-48bf-acec-1b6b581f99e1`. Tokens below are local to that build.

- Full static member inventory: parent Evidence
  `ev_71bfef375d94de54132ed7d771749122a292649b17f311fcad905db463f3ff19`,
  linked summary `ev_480142546ba1cb1c575a3954d7badb3dc6a99157e49ae80d177e7f012dc365a7`.
  It reports 78 types and 752 methods, complete metadata/CIL coverage as reported
  by the producer. This does not mean every rendering path was understood.
- `View.Init` (`0x0600000a`, RVA 10032) sets the viewport from width/height and
  calls `gluPerspective(25, width/height, 1, 15)`, with a -4 Z translation.
  Its viewport-offset overload (`0x0600000b`, RVA 10180) follows the same
  perspective convention. These are normalized legacy viewing constants, not
  mm-scale manufacturing-camera limits to copy into our scene.
- `Box3D.simpleOpenGlControl1_SizeChanged` (`0x060001c5`, RVA 69412) reinitializes
  view and input bounds before redraw. Resize affects both the viewing and
  interaction paths; this is static caller evidence, not a reproduced native UI.
- `Box3D.SetPlaneShape` (`0x060001b5`, RVA 59396) reads a material parameter for
  displayed thickness, applies a 0.1 lower display bound when that selected value
  is smaller, then multiplies thickness by its display zoom. `DrawPlane`
  (`0x060001b6`, RVA 62540) uses half-thickness; `DrawThickness`
  (`0x060001dd`, RVA 75516) draws the edge surface with texture/vertex calls.
  A visually separated cap/edge does not establish adhesive contact or a valid
  finite-stock hinge. We do not copy its display clamp into cutting geometry.
- `Light.On` (`0x06000012`, RVA 10804) configures ambient/diffuse light and
  material specular/shininess through fixed-function OpenGL calls. These are
  appearance controls, not recovered PBR roughness/metalness coefficients or
  measured foil optics. WapkerPac keeps its own Three material/finish system.
- Linear phase-angle interpolation and the global source frame-count caller
  were already established in stage 1, with preserved axis order and raw
  keyframes. See `rea-lock-stage1-2026-11-06.md`; this stage does not replace
  them with a guessed universal body/bottom/top sequence.

The 22-record portable evidence bundle, including the prior twenty records and
this inventory/summary, is outside source at workspace
`work/rea-3d-2026-11-06/01-presentation.evidence.json`. A local field/method-resolved
listing was derived from its anchors for inspection. One view request used an
unsupported reference shape and returned no usable view; the saved full parent
record, rather than that response, supplies the rows used here.

## Implemented in our renderer

1. A reusable timeline exposes imported keyframe positions. Authored ordinary
   hinges expose completion milestones from their actual sequence timing;
   coupled candidate models expose neutral quarter-progress markers. Large
   keyframe sets have a bounded button row while the continuous slider remains.
   Scrubbing changes the existing fold progress and keeps its interpolation.
2. Shared presentation transforms apply existing display layer offsets once,
   then optional exploded inspection. Solid and Basic renderers use the same
   transforms. Physical stock thickness is preserved between both faces;
   the Basic fallback's faces are now centered around the same mid-surface.
   Exploded motion is an independently authored radial display operation,
   not assembly, disassembly, collision resolution or a recovered glue sequence.
3. Camera framing uses the current orientation, true stock envelope, aspect
   ratio and perspective depth instead of fitting a default isometric outline.
   At zoom=1, each stock vertex is bounded inside the fit margins and clip
   planes; user zoom/pan may intentionally crop. Orthographic projection uses
   its own depth-independent envelope. This is WapkerPac mathematics, not a
   reproduction of the legacy 25°/1–15 camera constants.
4. Optional studio projection/FOV are saved with the project. Existing projects
   without those fields retain Perspective/32°. FOV is bounded to 15–75° and
   ignored for orthographic scale. The toolbar and studio selector agree.
5. Own procedural paper micro-relief now follows the recorded grain angle and
   uses the available texture anisotropy. Lighting, roughness, metalness,
   artwork and Spot UV/Foil remain the existing independent material system.
   No vendor texture, shader or rendering engine was added.

The inspection readout shows board name, caliper and panel count. Exploded
inspection changes no OPD geometry, hinge, parameter, glue/lock relationship or
manufacturing gate. Save view and solid image/video capture reject an active
exploded view, including Basic raster export. Closing Inspect restores zero
separation. Toolbar double-clicks no longer trigger the viewport's Fit action.
Geometry exports receive no new exploded transform.

## Acceptance and remaining questions

| Question | Result / boundary |
| --- | --- |
| Preserve fold order and source keyframes? | Implemented, software-verifiable; native time/visual parity is still unobserved. |
| Show stock layers without altering the dieline? | Shared stock/display transforms and explicit exploded inspection; adhesive contact and Auto-lock closure remain separate unresolved qualifications. |
| Improve materials? | Grain-aware procedural relief and existing PBR/finish controls; no measured BRDF or physical flute/corrugation mesh is claimed. |
| Improve camera and resize? | Aspect/depth-aware framing plus persisted projection/FOV; export/GPU tests are recorded separately. |

Closeout on 7 November: unit 282/282; related browser 25/25 (one worker,
zero retries/skips), then a 3/3 presentation closeout after adding Inspect reset
and the Basic raster guard. Two closeout cases overlap the earlier 25; these
are not 28 distinct cases or a full-suite/remote-CI claim. Typecheck/build pass;
lint has zero errors and three existing warnings. PNG/JPG, actual foil/UV pixels,
real decoded turntable frames, WebGL loss and 8K capability/recovery are covered.
New unit checks bound stock vertices across the primary structures, poses,
aspects/FOVs and oblique angles; they do not substitute for camera pixel tests.

The initial unit attempt failed because the new test imported the library's
directory re-export under native Node; it now imports the explicit template
entry. Initial typecheck found a missing retained test import and a required
generator argument in that new test; both were corrected. Original failed logs
remain in `work/rea-stage4-{unit,typecheck}.log`. No production pass was claimed
for those attempts. Final numeric exit receipts are retained beside the logs.

Detailed receipts are recorded in `docs/verification/major-upgrade.md`.
No new Ready to Create admission, physical
paper approval, public deployment or live D1/R2 backup is implied.
