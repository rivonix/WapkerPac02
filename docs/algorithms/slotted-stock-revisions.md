# Scored slotted revisions - implemented 2026-10-25, reviewed 2026-10-27

These are clean-room **physical-sample candidates**, not standard-certified
converter dies. The reference is the official FEFCO 12th-edition nominal
schematics, pp18-20; real board compression, grain, bend radius, tooling,
adhesive and load still require measured-paper calibration.

## Revisions and compatibility

| Construction | Retained blocked ID | Current ID |
| --- | --- | --- |
| RSC / 0201 | template:rsc:v2 | template:rsc:v3 |
| 0202 | template:packlib:fefco-0202:v1 | template:packlib:fefco-0202:v2 |
| 0203 | template:packlib:fefco-0203:v1 | template:packlib:fefco-0203:v2 |
| 0204 | template:packlib:fefco-0204:v1 | template:packlib:fefco-0204:v2 |
| 0205 | template:packlib:fefco-0205:v1 | template:packlib:fefco-0205:v2 |
| 0206 | template:packlib:fefco-0206:v1 | template:packlib:fefco-0206:v2 |

The primary library still has 30 designs, not six extra count-padding entries.
Its 33 current/study registry entries plus six lookup-only retained revisions
provide 39 compatible ID lookups. Old projects keep their old generator and
remain cutter-blocked. An explicit Structure selection is required to upgrade;
review sheet artwork after the different blank origin and seam placement.

## Real blank geometry

The owner is `packages/dieline/src/slotted-layout.ts`; the new factory is
`packages/templates/slotted/index.ts`. L/W are neutral wall spans. H is the
outermost score-to-score envelope, not the height of every individual wall or
the certified internal capacity. t is the positive input caliper, not a measured
board certificate.

Nominal flap depths across the four L/W/L/W walls:

- 0201: W/2 on all four.
- 0202: (W + o)/2 on all four. Our selected prototype o is
  max(4t, min(0.08W, 30 mm)); that selection is NOT a FEFCO requirement.
- 0203: W on all four.
- 0204: W/2, L/2, W/2, L/2.
- 0205: L/2 on all four.
- 0206: W, L/2, W, L/2, at both top and bottom.

A free edge approaching an opposite wall is shortened by at most t. Longer
reference flaps are not arbitrarily clipped to fit: an unsupported aspect ratio
is blocked. The slot inset per side is t at supported inputs; free corners have
an additional t bevel. CUT and CREASE paths are regenerated with the panel
contours, not scaled drawings.

This implementation deliberately uses four staggered rigid closure levels:
top score Y = [t, 3t, 0, 2t], bottom score Y = H - top Y. The score offsets are
in the actual die, including short cut reliefs next to partial common wall
creases. They are not a claim that every industrial 0201 die uses four levels.
They provide an explicit nonpenetrating rigid-stock prototype that must be
calibrated against the intended converter's scoring process.

The fourth wall is W-t wide. Its right-end return glue lap folds onto the
inside of wall 1, with a nominal neutral-plane gap of t and full projected
coverage. Its bevel is min(0.2g, 0.1 times its available height, 2t). The first
three wall widths remain L/W/L. This is a real paper lap and receiving surface,
not a tape joint renamed as glued, and not a detached display overlay.

All hinge offsets are zero; every hinge axis is an exact shared production
crease. `hinge:slotted:*` bypasses the old renderer's layer shim because its
clearance is already encoded in geometry. Basic/Solid/GLB, validation and
structural exporters use the same matrices and definition.

## Assembly and dimension meaning

Pre-bend the return lap, erect the unbonded blank, bond it to receiving wall 1,
then close bottom 2 -> 4 -> 1 -> 3, followed by top in the same order. Secure
with tape/glue. This is NOT a self-lock or a verified pre-glued flat-tube
erection animation; adhesive is not treated as fixed during the initial tube
forming motion. The separate flat-shipping octagonal mechanism is unfinished.

The UI's conservative inside estimates for this construction are L-t, W-2t
(extra lap stock at the seam), H-7t (four stacked levels at each end). Outside
estimates are L+t/W+t/H+t. These are neutral-sheet estimates, not calibrated
capacity. Height's 2D witness uses wall 3, whose actual score span is H, rather
than falsely labeling a shorter stepped wall H. Unsupported caliper inputs
remain finite for preview and explicitly fail cutting checks.

## Checks and limits

- The old end-pose closure slab check remains active; legacy failures are not
  exempted or made to pass. New constructions also verify their actual profile,
  wall spans, hinge direction/angles, lap contact-plane gap and edge ownership.
- Every atomic panel edge must match exactly one CUT or a shared CREASE. Missing
  or moved cutting geometry cannot pass behind an unchanged preview mesh. Tests
  independently check a single connected closed CUT cycle.
- A scoped convex-prism separating-axis test samples actual board thickness
  during folding for the six new versions. It tests nonadjacent stock only;
  shared-hinge bend zones, compression, adhesive forces and continuous-time
  collision are not certified. Numerical 1e-7 mm contact epsilon is not a
  factory tolerance. Changing fold order can fail despite a fitting final pose.
- 54 input cases (six styles x three sizes x three calipers) test 101 poses,
  including both endpoints of every neutral crease. The broader existing
  270-case collection regression remains, as do legacy negative fixtures.
- Production defaults inspect 51 poses; software passing never becomes a
  physical approval or a guarantee for arbitrary dimensions/material/tooling.

Reference: [FEFCO official code](https://www.fefco.org/technical-information/fefco-code).
Final acceptance/failure history: `docs/verification/major-upgrade.md`.
