# REA stage 3 — Materials, curves and DXF/SVG

6 November 2026 (Asia/Bangkok). User-selected scope: caliper-dependent distances,
curves, insertion slots and vector interchange. REA reads supplied .NET CIL and
metadata statically. No Packmage executable/assembly was run, no engine was
installed, and no vendor runtime dependency was added to WapkerPac.

## Recovered material behavior

`EditGuide.get_GetMaterialParam` serializes choose/cal/inner/outer from UI controls,
converting their values to mm. In `<SetChangeMaterial>b__70_7`, if inner + outer
already equals cal, the split is kept. Otherwise:

```
inner = Round(2 * cal / 3, 2)
outer = cal - inner
```

`SetCalsValue` updates all three values and calls relation recalculation.
New `zwbox-4` imports reconstruct that UI fallback instead of multiplying saved
inner/outer ratios. C013 at cal=0.8 now uses 0.53/0.27, while its unchanged
1.0-caliper source split 0.7/0.3 is retained. Engineering shows the current split;
downloaded JSON and study SVG metadata record the policy. Saved OPD geometry
is not silently rewritten.

This is an observed UI rule, not a universal crease/bend allowance. Our canonical
double arithmetic and 1e-7 matching tolerance do not establish CLR Single/UI
formatting parity at boundaries. Midpoint rounding follows the documented
[Math.Round(double, digits) convention](https://learn.microsoft.com/dotnet/api/system.math.round).
WapkerPac's own template allowances remain explicitly prototype rules; material
compression, grain, tooling and measured inside/outside fit remain unqualified.

## Recovered curves and vector accuracy

REA establishes that `CUR`'s ten values are an origin (ox,oy), followed by four
relative cubic points: P0=(ox+v2,oy+v3), P1=(ox+v4,oy+v5), P2=(ox+v6,oy+v7),
P3=(ox+v8,oy+v9). `NShape.CurveToLines` supplies these to `GetCurveString`;
the nested `GetCurve`/`GetCurveString` delegates implement the cubic polynomial.
The importer now preserves analytic Beziers, rather than inventing a ten-value
Bezier layout or baking the source's 1–120-line approximation into vectors.

An exact 1,120-file input inventory selects PT001–PT014: all **6,378 CUR records**
become analytic cubics. **None of these 14 files gains a qualified rigid model**:
open contours/missing surfaces, and some composite-contour mappings, remain.
This is a curve-format recovery, not 14 additional Ready to Create structures.

DXF changes:

- LWPOLYLINE and 2D POLYLINE retain per-vertex bulges, including closing edges,
  negative sweeps and arcs over 180°. The importer uses theta=4 atan(bulge) and
  the corresponding chord/center construction. [Autodesk group-code reference](https://help.autodesk.com/cloudhelp/2017/ENU/AutoCAD-DXF/files/GUID-748FC305-F3F2-4F74-825A-61F04D757A50.htm).
- Full circular cuts export as CIRCLE; SVG uses two arc commands so coincident
  endpoints do not disappear. Native SVG circle/ellipse elements retain curves.
- Exported DXF has explicit mm headers. The analysis route applies supported
  declared units (inch/foot/mm/cm/m) and converts CAD Y-up to canonical Y-down.
  Unitless files require an explicit choice. The compatibility `parseDxf` API
  still returns raw CAD coordinates/units.
- Malformed coordinates, unsupported 3D/extrusions, wide/fitted polylines and
  unsupported splines fail visibly. Block definitions are not mistaken for
  placed geometry; INSERT/other unsupported entities are reported, not expanded.
- ARC angles retain 12 decimal places; coordinate/radius output retains six.
  Large-radius endpoint regression is below 0.000001 mm. This is encoding
  precision, not a hardware tolerance. ARC/CIRCLE parameter order may reverse
  while preserving the geometric cut locus.
- Mesh tolerances must be positive; exceeding arc/Bezier subdivision budgets
  fails rather than silently returning a coarse mesh as error-bounded.

## Real 1:1 slot trials

Board's allowance details now offer SVG/DXF **flat material-fit coupons** for
one/two layers at input caliper 0.1–10 mm. Slot opening is layers × caliper plus
trial clearance (-0.1, 0, +0.1, +0.2, +0.3 mm; nonpositive openings omitted).
Each capsule slot is 30 mm long with radius opening/2. Strip width is
30 − widest opening − 2 mm, preserving 1 mm end clearance from the round caps.
The sheet includes Ø4/Ø6 cut holes and a 100 mm SVG proof gauge. DXF contains
only CUT geometry; labels/gauge are excluded. SVG proof labels are a separate
group. Print Actual Size 100%; check the gauge before cutting.

The coupons do not change box geometry or automatically adopt a chosen clearance.
Actual caliper, grain, stacking, kerf/tooling and retention must be measured.
No physical fit, friction/load or assembly approval is inferred from a drawing.

## Evidence and reproduction

- EditGuide: `ev_e3c6a22eea4af3828e632089e32c091c5b170bb3bfb8ec69e8e41cfce4eed431`,
  source EXE SHA256 `5d0629dfdb36a41c8e1485e9365ee9ecbad48437f3b9d250b6046854145d223e`.
  Tokens 0x06000864 (getter), 0x06000885 (SetCalsValue), 0x060008a2 (fallback),
  RVA 847888 for the fallback.
- NShape: `ev_026d91d825b5a21e037d04e0f0e26c8998525c4be980a48699b894e94534a02b`,
  Resolution SHA256 `1daa517521656ed88698f8f9e22ef869e11c7f73426e0ec5b6b32c3a002a3ccd`.
  CurveToLines token 0x06000050, RVA 44828.
- Cubic delegates: `ev_15cf00b4b530f55ad35c562cb4f47eb2e2417a6e33455d1459f4e2cb362b5d9e`,
  same Resolution identity, enclosing type 0x02000006 (NShape); GetCurve X/Y
  tokens 0x06000314 / 0x06000315. Initial nested-name selection returned no types;
  matching the returned literal metadata names resolved it. Both records remain.
- The 20-record bundle is outside source at workspace
  `work/rea-materials-2026-11-06/03-curve-lambdas.evidence.json`.

```
node --experimental-strip-types scripts/research/audit-material-export.ts <absolute-REA-bundle.json> <absolute-Content/Lib>
```

The report carries six method anchors with SHA256/MVID/token/RVA/IL identities,
all selected source-file hashes/findings and twelve coupon/caliper round-trips.
These numerical checks do not resolve source assembly/contact qualifications.

## Verification boundary

Final local checks are recorded in `docs/verification/major-upgrade.md`.
The final local run passes 278/278 unit tests, 19/19 related browser cases with
zero retries/skips, typecheck and production build. Lint reports zero errors and
three pre-existing warnings. This is a focused browser scope, not a new full
suite or a remote CI result. Two rendered coupon proofs at 0.5 mm/one layer and
3.2 mm/two layers were visually checked; their SVG viewports match 185×170 mm.
Initial browser runs 17/19 and 18/19 are retained: a file-selection readiness
gap and leading-decimal input rejection were fixed; the script-blocking fixture
was replaced by an observation of the actual disabled→enabled input transition.
Initial unit failures included an incorrect expectation for source rule of=cal
and a test's assumption that full DXF circles retain parameter direction; both
were corrected against source/locus evidence without changing pass tolerances.

H011/C013 manufacturing gates, curved-fold deformation, paired native exports
and measured-paper trials remain pending. No new primary template, public
deployment or live project/asset backup is implied.
