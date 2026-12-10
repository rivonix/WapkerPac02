# Engineered mechanism candidates — 2026-11-04

These are separate software prototypes/studies. No physical-paper approval,
standard-code equivalence, adhesive strength or factory tooling approval exists.
The current primary library has six curated families (2026-11-09); these separate
mechanisms are not primary or physically approved. Old Auto/Snap and taped-octagon
project IDs are unchanged.
Use `/engineering/mechanisms` for current-size checks, 3D poses, prototype DXF,
assembly text and the separate print-only octagonal glue guide.

## Pre-glued octagonal tray v1

`template:octagon-preglued:v1`: octagonal floor, four trimmed long walls, four
chamfer walls, eight fillers and eight articulated ears: 25 panels/24 physical
hinges. A glue loop is not represented by an invented second-parent crease.
Floor chamfer = 0.24 min(L,W); long-wall score length ≥ 2.7H; H ≥ 8 calipers.
L/W are the floor crease-outline bounds; H is a score length, not usable capacity.

Local corner C: X along long wall, Y outward. Trim its end through D=(H,H)
and G'=(1.20710678H,0.5H). The filler joins the chamfer wall on C→PB and ear
on a partial C→G score, with PB=(-H/√2,H/√2), G=(0.5H,1.20710678H).
It fills the trimmed opening after erection. Only a bounded tab on the middle
60% of D→G glues to remaining wall material. Three-caliper corner-tip relief
prevents solid penetration. All scores are actual shared panel/DXF boundaries.

Factory fold (0–35%): apply adhesive only to the E patches before folding.
Long walls stay flat; chamfer/gusset packs fold over the floor. Press eight
matching E/R patch pairs together at 35%; let adhesive cure flat.
Erection (35–100%): for long-wall angle a, chamfer angle b solves

```
A cos(b) + B sin(b) = 1
A = (cos(a) − 1 − √2) / √2, B = sin(a)
b = atan2(B,A) − acos(1 / hypot(A,B))
```

Rigid frame matching supplies the filler/ear angles analytically at arbitrary
progress. Reflected corners retain signed axes. All pivots are on the +t/2
surface; ear/receiver glue-facing vertices remain coincident after bonding
(observed residual < 3e-13 mm in the grid). This is numerical residual, not a
factory tolerance. Shipping stock envelope = 2t in this surface-axis model.
Its positive-Z floor has a matching presentation rotation across GPU, fallback,
metrics and exports; canonical millimeters are unchanged.

Contact is also clipped against the actual concave paper contours: the entire
E patch must be covered by both its ear and receiver, with opposed face normals
and a one-caliper mid-plane gap. Matching transforms for points outside the
paper cannot qualify a glue pair. Current nine-input coverage remains complete.

Nine tested inputs: 180×135×18.75, 240×180×25, 300×225×31.25 mm, each at
t=0.35/0.5/0.8 mm. All pass 101 sampled full-blank surface/stock poses and eight
glue-face constraints, including 35%; extra off-grid poses verify glue closure.
Outside this grid the live gate still runs; physical/tooling qualification does
not expand automatically.

## Scored retention-bottom / Snap-lock v2

`template:snap-lock:v2` is an authored retention-bottom prototype, not an asserted
ECMA/Packmage reproduction or certified elastic 1-2-3 snap lock. Fifteen panels,
14 hinges; side return seam inside wall 1 at one caliper. Actual stepped rows,
relieved supports, notched receiver and two opposite 90° neck scores provide
layering. No visual shim is used.

Order: erect walls; side supports; receiver; preform neck; close main flap with
tongue below receiver; top dust flaps and tuck last. Non-overlapping bottom
tracks prevent receiver/support races. Top relief scales with tuck length and
caliper to avoid the long-carton insertion crossing.

Neck score spacing = 3t; main/support/receiver/tongue final planes = H−2t, H−t,
H, H+t. Actual concave-panel underlap is positive; face separation is zero at
one-caliper center-plane gap. Nominal underlap = 766.26 mm² at 165×75×120,
t=0.5. This is a rigid geometric stop, not measured retention force.

Tested sizes: 123.75×56.25×90, 165×75×120, 206.25×93.75×150 mm, each with
t=0.35/0.5/0.8; all pass full-box 101-pose surface/stock inspection. Closely
spaced scores need actual tooling/paper trials. Never glue the retaining tongue.
The sequence starts from an unbonded blank; factory pre-glued flat-tube erection
is not modeled for this candidate.

## Auto-lock H011: neutral linkage only

`study:H011:coupled-bottom:v1` preserves known H011 cut/panel arrays and assigns
a separate persisted `neutralCoupling` to nine hinges. Raw source/old motions
and saved projects are not overwritten. Drive δ smoothly from 0 to 90° after
the bottom prefold at 40%:

```
bottom θ = 180° − δ
tube α = 2 atan(sin δ)
return-wall angle = 180° − α
diagonal γ = acos(1 − 2 cos α)
```

Authored hypotheses M6→S1B and M8→S3B retain invariant full neutral-sheet frames
through erection (< 5.4e-10 working mm in six regenerations). Coincidence does
not establish positive-caliper face contact. No source adhesive map was recovered.
Six source-loop gaps belong to the handle top; top/bottom crossing findings
remain. `NEUTRAL_MECHANISM_UNQUALIFIED` plus source shell/unit gates block all
cutting exports. This solver does not repair the entire H011 carton.

Offline follow-up, `scripts/research/auto-axis-offsets.py`: 31 poses of this fixed
neutral-angle trajectory were fitted with constant axis-Z offsets, then with
constant in-plane glue-patch relocation and paired score-row translations.
For nominal H011, the unconstrained least-squares fits have sampled maximum
component residuals of approximately 0.372, 0.272 and 0.257 per unit caliper,
respectively, for either contact-face choice. These are residuals of the fits,
not minimum-max-error bounds or manufacturing tolerances. This rejects those
specific compensation shortcuts; it does not prove that other Auto geometries,
angle paths or compliant crease models cannot work. No trial cutter is emitted.
The diagnostic reads the generated Auto study packet and uses NumPy only for
offline research; it is not an application/runtime dependency.

## Inspection and acceptance boundary

New gates regenerate authored scored topology and compare real contours/layers,
hinge drivers/axes/offsets, staged mode and caliper. A label/pass flag cannot
qualify a damaged construction. Both prototype gates always inspect 101 samples,
including when a caller requests 2.

`stock-interference.ts` triangulates concave outlines/holes into finite-caliper
triangular prisms and applies separating axes. Contact epsilon = 1e-7 mm;
positive penetration fails. Direct hinge pairs are excluded as flexible bend
zones. This is sampled rigid stock, not continuous swept proof, crease-radius/
compression simulation, adhesive film or strength modeling.

Pending: measured stock/grain/tooling; 1:1 assembly and source/vector comparison
where applicable; cured-glue/repeated erection for octagon; neck tooling and
retention for Snap; internal dimensions and load/cycle tests. Auto also needs
finite-stock bottom contact design and a corrected/replaced handle top.

Evidence: `tests/engineered-mechanisms.test.ts`, `tests/e2e/engineered-mechanisms.spec.ts`.
Glue SVG is print-only; colored patches never become DXF CUT/CREASE entities.
