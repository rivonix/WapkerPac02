# Flap geometry and paper-test boundary — 2026-10-21

## What is computed

`packages/geometry/src/flap-engineering.ts` derives measurements from the current
OPD, not a catalog thumbnail or a fixed area table. Canonical lengths are mm,
areas mm². Net area is the sum of rigid outer contours minus their holes. Curved
free edges use the same sampled polygon as the folding mesh; this is not a new
analytic curve-area or calibrated die-tooling calculation.

For each modeled flap/glue panel it reports hinge span, maximum perpendicular
reach, minimum lateral inset at the furthest free edge and actual net area.
These are not all rectangle dimensions: tapered/rounded/notched flaps lose area.

Intentions are explicit for our generated topology only:

- Four-wall tube/sleeve side seam: `panel:glue` → `panel:body:4`.
- Left/right rear corner tabs → back wall; front corner tabs → front wall.
- Mailer front tuck → front wall.
- Tube top/bottom tuck → the opposite major wall (reverse-tuck bottom → body 1,
  not body 3). The ordinary tuck is NOT relabeled a positive locking latch.

The receiver is checked in the actual full-fold rigid transforms, even after
advanced hinge edits. Only parallel planes get an overlap calculation. Both
contours are triangulated with holes/components, projected into the receiver
frame and clipped triangle-by-triangle. No bounding-box contact approximation.
Work is bounded to 250,000 triangle pairs per declared pair; unavailable results
remain null, never fabricated zeros/passes. Reported mid-plane gap excludes the
renderer's layer offsets. Projected overlap is an **upper bound**, not actual
bonded area, inward-side verification, interference clearance or locking force.

The runtime does NOT infer glue/contact metadata for H011/C013 or arbitrary
legacy uploads. Those sources have no verified pair definitions. Source studies
remain blocked on unassigned creases and sampled crossings even after removing
duplicate reference axes. Auto-lock/Snap-lock generators remain incomplete.

## Applied free-edge rules (prototype, not a production standard)

`board-allowances.ts` centralizes these deterministic rules:

- Tube tuck depth: `max(2, min(22, .22 W, .25 H) - .5 t)`.
- Mailer lid reach: `W - 2t`; front tuck depth: `H - 2t`.
- Mailer free-tip side inset: `min(.15 L, 1 + 2t)` per side, tapered back to
  the full shared crease. The straight hinge is never shrunk or translated.
- Corner-tab reach: `max(0, min(.55 H - t, .18 L - t, (L - 2t)/2))`.
  This removes the old `.2 H` floor that could exceed a short receiving span.
- Glue-lap width remains the explicit user's `glueFlap` value. The bevel changes
  with caliper; the report shows the resulting net/overlap area. A depth at most
  two calipers is a review warning, NOT an adhesive strength criterion.

These rules remain subject to the existing size/caliper/geometry preflight;
clamping a reach to zero does not make an impossible board configuration valid.
They are not supplier-calibrated crease allowances. No universal adhesive,
grain, coating, load or factory tolerance is guessed. The coefficients require
physical calibration before manufacturing claims.

Mailer tongues now use the existing authored insertion linkage: pre-bend to
125° before the lid settles; combined rotation is constrained during approach.
This fixes an observed sampled front-wall crossing on the 125% mailer. Book-wrap
reuses the same free-edge shape and linkage rather than rebuilding the old
full-height, full-width tongue. Nominal L/W/H stay crease-reference dimensions,
not promised internal sizes. Existing saved projects regenerate with the new
generator when edited, so re-check/re-cut them rather than reusing old paper kits.

## Physical test procedure and evidence

`/qualification` now generates nine-file packets, including `flap-report.json`
and version-2 `sample-record.json`. Both are bound to the actual structural
SHA-256. Each flap gets a separate record for measured reach, edge clearance,
insertion, actual bonded footprint, receiver confirmation, stays-inside,
lock engagement, cycles, photographs and verdict. All physical results start
null. No software action creates a physical pass.

1. Agree size tolerance, load, cycle count and adhesive/tooling with the maker.
2. Measure actual stock caliper/grade/grain; regenerate at that caliper.
3. Print/cut Actual Size 1:1; measure independent 100 mm X/Y proof gauge. Never
   send that gauge to the cutter; CUT and CREASE have distinct purposes.
4. Mark the OPD flap and receiver IDs on a blank sample before gluing. Dry-fit
   first; photograph flat, intermediate, inside and final states with a ruler.
5. Measure actual reach, insertion/edge gaps and contacting glue footprint;
   do not copy a projected area into the measured bonded-area field.
6. Verify tabs remain inside, do not buckle or tear, hold the agreed load and
   survive the agreed cycles. Record every failure against the same SHA.
7. Any geometry/caliper change invalidates that sample comparison. Create a new
   packet. Compact/nominal/large are sample points, not certified range limits.

Physical samples have **not** been cut/folded by this software agent. Five-family
sample preparation is not certification, and does not complete Auto/Snap-lock.
