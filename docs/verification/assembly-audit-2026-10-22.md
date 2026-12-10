# Assembly and closure audit - 2026-10-22

Historical receipt for the ORIGINAL revisions. On 2026-10-27 the six repairs
were implemented as distinct revisions; old IDs remain blocked and preserved.
Current rules/status: docs/algorithms/slotted-stock-revisions.md and
docs/verification/major-upgrade.md. Do not apply the 24/6 split below to the
new primary registry, or relabel this old receipt as physical certification.

Source base: `268327d799124f9a512a0378a75fd50028d4988e`. This follow-up is
local source work, not a deployed release or a physical manufacturing approval.

## Findings and implemented containment

The user's objection is valid: our earlier passing tests did not adequately
check construction joints and positive-thickness closure layers. A finite mesh,
a covered aperture and an exported vector are not a complete assembly proof.
Equal opposing flaps, however, are not inherently wrong or self-locking; they
must be assessed against the intended meeting/overlap design and fastening method.

Audited all **30 primary generators**, six inputs each: default, uniform 75%,
uniform 125%, L75%, W125%, and twice default caliper (**180 cases**). These are
sampled inputs, not exhaustive parameter-space coverage. Also attempted each
default's actual structural SVG/DXF/PDF serializers (**90 attempts**).

Before this change all 180 passed the old software gate and all 90 serializers
returned data. Independent contour-overlap measurements exposed these end-pose
slab conflicts even after the renderer's layer offsets:

| Default model | Conflicting pair | Projected overlap mm2 | Layer spacing mm | Board mm |
| --- | --- | ---: | ---: | ---: |
| RSC / regular-slotted-carton | bottom 1 / bottom 3 | 2382.18 | 0 | 3 |
| FEFCO 0202 | top 1 / top 3 | 17836.58 | 0 | 2 |
| FEFCO 0203 | top 1 / top 3 | 119210.00 | 0 | 2 |
| FEFCO 0204 | top 1 / top 3 | 43278.16 | 0 | 2 |
| FEFCO 0205 | top 1 / top 3 | 25075.31 | 0 | 2 |

`inspectBoardClearance` previously selected only shell panels. The surface
crossing test also intentionally excluded coplanar overlaps. Added a separate
end-pose closure slab check using actual triangulated contour overlap and the
same displayed layer transforms. It does not simulate compressible board,
swept-volume contact or validate adhesive strength. It never invents glue pairs.

The five current FEFCO 0202-0206 clean-room approximations also contradict the
basic schematic flap proportions. An explicit nominal-profile gate now refuses
their structural cutting output, while retaining the full fold diagnostics.
The gate is not a production allowance formula or certification. Its numerical
comparison threshold must not be read as a factory cutting tolerance.

**Current containment:** six default models (RSC and 0202-0206) are blocked for
structural SVG/DXF/PDF. They stay editable and viewable; no saved project or
cutting geometry is silently overwritten. On the same 180-input batch, 36 cases
are now blocked and 144 remain software prototypes. Of 90 default export
attempts, 18 are intentionally refused and 72 return structural prototype data.
None of the 30 is physically production-certified.

## Reference comparison

Primary reference: [FEFCO official 12th edition](https://www.fefco.org/sites/default/files/files/FEFCO%20Code_WEB%287%29.pdf),
visually checked pages 5, 18-20, 23, 53, 66 and 86. The large PDF was rendered
locally with bundled PDFium because the web reader rejected its 30 MB size and
the bundled Poppler wrapper could not resolve its executable path. No vendor
installer/runtime was executed or proprietary CAD geometry copied.

Basic schematic depth patterns, before verified board allowances:

| Code | Reference pattern across L/W/L/W walls | Existing default depths, top |
| --- | --- | --- |
| 0202 | all equal `(W+o)/2` | 162.4 / 128.8 / 162.4 / 128.8 |
| 0203 | W / W / W / W | 260 / 109.2 / 260 / 109.2 |
| 0204 | W/2 / L/2 / W/2 / L/2 | 187.2 / 88.4 / 187.2 / 88.4 |
| 0205 | L/2 on all four | 160 / 160 / 160 / 160 |
| 0206 | W / L/2 / W / L/2 | 145 / 104.4 / 145 / 104.4 |

For our 0204 default L380/W260, the reference pattern is 130/190/130/190,
not the current 187.2/88.4 pattern. Our 0206 also uses different top/bottom
profiles. These are not caliper-sized discrepancies. The implemented change
blocks the current approximations; it does **not** claim their dies are repaired.
Board/size basis, slot clearance, glue footprint and stacking order still need
a verified generator revision and paper samples.

Patisserie 0217 and 0426 are still explicitly unverified family adaptations.
0217 currently delegates to the mailer generator; the reference is a different
tube/handle/bottom construction. 0426 uses a generic glued-corner mailer rather
than the reference's roll-end/ear construction. Existing names/IDs are preserved
for project compatibility, not asserted as code compliance. B4022 is also not
certified against an original dimensioned source.

## All 30 primary models

"Prototype" below means only the current software gate, never factory approval.
Glue counts describe actual modeled paper laps, not verified adhesive bonds.

| Model slug | Glue laps | Existing construction / current audit action |
| --- | ---: | --- |
| mailer-box | 4 | Corner laps and front tongue; test bonds/fit on real board |
| straight-tuck-end | 1 | Side lap, two separate tongues; friction/fit unverified |
| window-tuck-carton | 1 | Tuck carton plus real opening; film is a separate operation |
| regular-slotted-carton | 1 | **Cutting blocked:** bottom closure slabs overlap |
| double-door-mailer | 0 | Tape corner and lid seams; corrected guide has no invented tongue/laps |
| simple-tray | 4 | Inside corner laps; glue/sample testing required |
| counter-display-tray | 4 | Sloped-wall corner laps; adhesive/load testing required |
| book-wrap | 0 | Tape butt seams; existing front tongue, no corner laps |
| reverse-tuck-end | 1 | Opposite bottom lid, two tongues; sample testing required |
| simple-sleeve | 1 | Glued sleeve, intentionally open ends |
| fefco-0200-half-slotted | 1 | Side lap and four bottom flaps, open top; corrected guide |
| fefco-0202-slotted-container | 1 | **Cutting blocked:** profile and top slab conflict |
| fefco-0203-full-overlap | 1 | **Cutting blocked:** profile and top slab conflict |
| fefco-0204-slotted-container | 1 | **Cutting blocked:** profile and top slab conflict |
| fefco-0205-overlap-container | 1 | **Cutting blocked:** profile and top slab conflict |
| fefco-0206-full-overlap-bottom | 1 | **Cutting blocked:** profile mismatch; not a verified 0206 |
| patisserie-box-b4022 | 1 | Tuck-family adaptation, not source/standard certification |
| patisserie-box-fefco-0426 | 4 | Generic mailer adaptation, not a reproduced 0426 mechanism |
| patisserie-box-fefco-0217 | 4 | Mailer adaptation is not a reproduced 0217 construction |
| triangle-sleeve | 1 | Side-lap receiver now mapped to final facet; ends open |
| hexagon-sleeve | 1 | Side-lap receiver now mapped to final facet; ends open |
| octagon-sleeve | 1 | Side-lap receiver now mapped to final facet; ends open |
| octagon-tray | 0 | Existing taped-butt-corner tray; not pre-glued flat-shipping |
| triangle-gift-carton | 1 | Side-lap receiver now mapped; tape cap rims, no landing laps |
| hexagon-gift-carton | 1 | Side-lap receiver now mapped; tape cap rims, no landing laps |
| octagon-gift-carton | 1 | Side-lap receiver now mapped; tape cap rims, no landing laps |
| hexagon-tray | 0 | Tape vertical butt seams; no corner glue laps |
| triangle-tray | 0 | Tape vertical butt seams; no corner glue laps |
| window-mailer | 4 | Corner laps/front tongue; film and actual bonding unverified |
| window-sleeve | 1 | Glued sleeve/open ends/window; film is separate |

Three incomplete legacy Auto-lock/Snap-lock/F2060 lookups remain readable but
outside the primary 30. H011/C013 remain source studies with their earlier real
crossing/continuity/contact blockers. This audit does not promote any lock.

## Corrected assembly instructions and pair mapping

Six guides previously implied corner tabs that are absent in those definitions:
octagon/hexagon/triangle trays, book-wrap, double-door and 0200. Double-door
also has no front tongue. Guides now distinguish tape-bridged butt joints,
actual paper laps and slotted bottoms. Polygonal cap instructions require tape
across free rims, not assumed load-bearing edge glue without landing area.

Six polygonal sleeves/gift cartons had real side glue laps but a null intended
receiver because the mapper only accepted four body panels. Authored simple
facet chains now identify their final facet as the intended receiving wall;
imported sources still receive no guessed partner. Projected overlap and physical
verification remain separate. The correction does not prove adhesive contact,
inward-side clearance, fold-flat capability or bond strength.

Qualification fingerprints now include `assembly-2026-10-22`, so old cutting
acknowledgements/paper-packet SHA bindings do not imply acceptance under the new
checks. RSC's three kit sizes are refused; the other four families still produce
12 candidate packets. Earlier 15-packet ZIPs are historical, not current approval.
No old archive, project, upload or physical record was deleted.

Regenerated only the 12 remaining candidates into the workspace output bundle
`outputs/WapkerPac-Prototype-Packets-2026-10-22-assembly8.zip` (outside the repo),
129,141 bytes, SHA-256
`6248FBD9BC95DC80F59EE37BCED9955E7F67BF968203DAE7FEF60AEC58433917`.
An independent .NET reader opened all 12 inner ZIPs and verified all 108 member
hashes against the manifest. Physical/flap verdict fields stay null, calipers
are input defaults rather than measured board, and three RSC rejections are
listed explicitly. All 12 PDFs were opened with PDFium, checked for one page
and 1:1/Actual Size labels, and visually reviewed as a contact sheet. No paper
was actually cut or signed off. This bundle excludes the unfinished pre-glued
octagonal and Auto/Snap mechanisms.

## User-selected new octagonal requirement

The user chose a **pre-glued, flat-shipping tray with redesigned corners**,
not a taped tray and not an erect-on-site tray with extra glue ears.
Keep that as a separate future generator/version. Do not change `octagon-tray`
in saved projects or rename its current fold pose as a factory-ready product.

The existing eight rigid walls on a rigid octagonal base cannot preserve all
glued corner joints in a completely planar shipping pose. At wall midpoint
17.5 mm (H35), adjacent 45-degree facet turns give a minimum 13.3939 mm corner
edge separation over all inward/outward coplanar wall choices. This point lies
below the rounded top cuts. This is a counterexample for our existing topology,
not a claim that redesigned octagonal flat-shipping trays are impossible.

Required new work: real scored corner subpanels/gussets, explicit bounded glue
zones and receivers, factory-gluing and flat-shipping states distinct from the
diecut blank, a glue-preserving coupled erection path, layer clearance and paper
fit/load/open-close evidence. A glued tray diagram alone does not establish
collapsibility. See `docs/design/octagonal-preglued-flat.md`.

## Verification receipts

- Before/after 30-model diagnostic JSON/logs: `work/closure-audit-2026-10-22.*`
  and `work/closure-audit-after-2026-10-22.*`; baseline data preserved.
- New independent regressions: `tests/assembly-closure.test.ts`; reviewed
  blocker fixtures are independent of the implementation's pass/fail result.
- Unit tests: 249/249 after core changes; final revision/preview receipt is in
  `docs/verification/major-upgrade.md` when finalized.
- Historical 2026-10-12 22-model reports remain historical. Tests no longer
  demand that six known bad defaults pass; they require rejection of all three
  cutter formats and preserve earlier unsafe-input diagnostics.
- No source geometry repair, physical certification or hosted publication is
  inferred from these software tests. The new octagonal mechanism is not yet
  a completed generator or a new Ready to Create entry.
