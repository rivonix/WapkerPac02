# Octagonal pre-glued flat-shipping tray - selected requirement

User decision: 2026-10-22, pre-glued at the converter and collapsible for flat
shipping, with a new corner structure. This is not the old taped tray and not a
request to add glue ears to the same rigid eight-wall mesh.

Status 2026-11-04: a separate 25-panel/24-hinge software candidate is implemented
at `/engineering/mechanisms`. Eight bounded glue-face pairs stay coupled from
flat shipping to erection; nine size/caliper inputs pass 101-pose stock checks.
Current-size trial DXF and a numbered print-only glue guide are available.
**No physical sample, factory cutting approval or claimed standard code exists.**
See `docs/algorithms/engineered-mechanisms.md` for topology, model exclusions and
pending paper/tooling acceptance. The requirements below remain the physical
acceptance specification, not a completed certificate.

## Compatibility boundary

- Preserve existing `template:faceted:octagon-tray:v1`, saved geometry and old
  projects. Its stated construction remains manually erected taped butt seams.
- Assign a separate generator ID/version only once actual scored topology and
  motion are implemented. Do not add a renamed copy to the ready library.
- Keep canonical mm and state size basis explicitly. Input caliper is not a
  measured-board certificate. Do not hide gussets/glue laps to make a render fit.

## Required assembly states

1. Diecut blank: source CUT/CREASE/SCORE and unbonded factory glue zones.
2. Factory gluing: each real lap has a named receiving surface, side/orientation,
   bounded footprint and documented adhesive exclusion around moving scores.
3. Flat shipping after glue: all declared bonds remain fixed; only designed
   scores move. Record the actual stacked-board envelope, not zero-thickness flat.
4. Erection: a coupled closed-loop path opens the tray without breaking glue,
   passing through material, stretching rigid panels or moving creases off axes.
5. Erected open tray: inside laps/gussets, correct usable space and stable corners.

The current nine-panel/eight-hinge taped model does not provide states 2-4. Its
coplanar-wall midpoint mismatch is 13.3939 mm at H35. This proves the need for
new topology rather than certifying any proposed replacement.

## Promotion gates

- Explicit corner subpanels and true scoring; every physical crease assigned.
- Fixed glue partners and contact footprints, not inferred from a closed image.
- Continuous material/glue constraints throughout at least 101 sampled poses,
  including shipping-to-erected and factory-to-shipping paths. Numerical residual
  thresholds must not be presented as factory tolerances.
- Positive-thickness layer clearance and swept interference checks. An all-rigid
  tree animation that separates a glued seam is a failed model, not a workaround.
- Compare at least three sizes and measured-board inputs against dimensioned
  source/export drawings. Validate curve/slot/corner relief, crease grain/tooling
  and practical adhesive area. No universal glue-area formula is assumed.
- Actual 1:1 samples with internal/external dimensions, photographs of inside
  corners and flat shipping, repeated erection and agreed load/cycle testing.
- Only after these pass, add a distinct library card, correct assembly guide,
  current-size export gates and a documented tested parameter envelope.

Reference distinction: the official FEFCO 12th-edition p66 glued-octagonal
drawings are not by themselves proof of a pre-glued collapsible shipping path.
Source complete crease/glue/assembly evidence or a validated clean-room mechanism
is still needed. Do not substitute an existing rectangular/six-corner tray and
label it octagonal or flat-shipping.

The existing internal PackLib catalog has an `F_0459` research candidate:
TreeNode 18577 / Document 12525 / Component 5316, GUID
`0672b011-bf39-4e7d-a57e-f7eb653e6dec`. It is metadata-only (`LEGACY_METADATA`,
zero recovered parameter definitions), not a recovered dimensioned die or a
validated fold-flat mechanism. Inspect source completeness before conversion;
neither the catalog label nor a thumbnail authorizes a ready-template claim.
