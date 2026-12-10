# Internal lock-mechanism source studies — updated 2026-10-21

2026-11-06: REA recovered the actual source-linear keyframe interpolator and
global phase-count caller. New `zwbox-3` imports persist that interpolation;
old saved OPDs retain their default easing. H011 now explicitly reports its
undefined k2 range target. Source raw bytes/axes/keyframe values remain intact;
the historical numerical motion receipts below describe the older interpolator.
See [stage 1 evidence and verification](rea-lock-stage1-2026-11-06.md). Neither
source study gained cutter or physical qualification.

2026-11-04 addendum: `/engineering/mechanisms` now exposes a separate H011 exact
neutral-bottom linkage study and a new authored scored Snap retention-bottom
prototype. H011 raw geometry/motions and C013 remain unchanged. Neutral-pair
hypotheses are not recovered source glue evidence or finite-stock approval;
H011 still cannot export a cutter die. New Snap v2 passes its own nine-input
101-pose whole-stock/underlap checks and offers 1:1 trial files, with zero
physical approvals. See `docs/algorithms/engineered-mechanisms.md`. The source
findings and historical receipts below still apply to the original documents.

The user asked us to use existing internal data before requesting new files.
This audit reused the parsed Packmage evidence and locally extracted Content/Lib
and Content/Images resources. No installer, vendor executable/DLL, network
capture or competitor runtime was executed. REA skill guided read-only artifact
scope/evidence separation; the actual custom-format work used our existing
non-eval `.zwBox` parser and fold code, not a new decompilation or REA setup.

## Recovered study pair (not production templates)

| Evidence | H011 | C013 |
| --- | --- | --- |
| Mechanism inference | Crash-lock-style articulated diagonal bottom; carry/handle carton | Snap-lock-style four notched bottom flaps |
| Source default l/w/d/cal | 200 / 100 / 260 / 1.5 | 120 / 100 / 200 / 1 |
| Surfaces / hinges | 20 / 19 | 15 / 14 |
| Observed bottom data | M6→M5 and M8→M7 have diagonal axes; 174° prefold, 8° settle | M5–M8 overfold to 135° in different source stages; settle 90° + caliper-dependent atan |
| Importer regeneration | Default, L+10%, W+10%, H+10%, cal×0.8, cal×1.2: 6/6 no importer findings | Same six cases: 6/6 no importer findings |
| Pose arithmetic | 101 finite vertex poses per case | 101 finite vertex poses per case |
| Stricter cutter gate (increment 7) | **Blocked**: 25/25 physical creases associated, but six continuous-edge gaps and 16 nominal sampled crossings; source shell/unit/contact mapping unverified | **Blocked**: 15/15 physical creases associated, but two nominal bottom insertion crossings; source shell/unit/contact mapping unverified |
| Glue/contact/physical proof | Not verified | Not verified |

Hashes of actual original `.zwBox` bytes:

- H011: `e2b70d32bcd28e542487ba66513c9921d9df3bc8b7d2b53adff9bd4f1e5550ba`.
- C013: `c4a1cc876ec381efda113f7797fda5c3a8a9ca138a5793e6fc9f4cae178a6a36`.

`MainParam/Desc/Value` explicitly identify 长/宽/高/纸厚. The working mapping
uses mm but original scale/basis has not been verified against paired native
exports. M/*-M.png, V2 partial and V3 closed source pictures exist; they are
illustrations, not physical samples or proof of the same parameter snapshot.
No explicit glue-pair/contact field or adhesive instructions were recovered.
Classification is geometry/motion/image-supported inference, not proven locking.

The installed-file inventory search was bounded to 4,709 records: no native
DXF/SVG was found there. Newly created SVGs are **source-derived study exports**,
not original reference exports, and do not qualify the cutter gate. They carry
source hash, working/verified unit distinction and no physical approval. Synthetic
construction axes are excluded from that visual study output; source OPD and
production validation are not silently altered. No native DXF is fabricated.

A diagnostic on a clone initially exposed orphan creases and C013 sampled
M5/M6/M8 crossings during insertion. On 2026-10-21 the exact straight-crease
reuse was applied to the importer (not a rewrite of original source bytes).
H011's 19 and C013's 14 hinges now reference the original crease IDs; all source
CUT/CREASE paths and 101 sampled signed fold transforms remain unchanged.
Partial matches/curved lines are deliberately not snapped. Increment 7 reconciles
the remaining physical creases as follows, without changing those source motions.

## Increment 7: physical crease ownership is not a transform-tree shortcut

- C013: `hinge:S4T` keeps primary `zw:21:0`, with `zw:20:0` as an additional
  disjoint physical crease on the same infinite axis and the same two panel
  boundaries. `zw:22:*` is the intervening CUT/notch, never bridged or converted
  into crease geometry. There are still 14 hinges, not a second parent for S4T.
- H011: six actual creases belong to both surfaces but close loops outside the
  single-parent tree: 59 M9↔M11, 60 M9↔M13, 70 M10↔M11, 71 M10↔M14,
  72 M10↔M12, 73 M10↔M15 (`zw:<number>:0`). These are continuous material
  edges, **not adhesive/locking pairs**. There are still 19 transform hinges.
- The inspector compares both transformed endpoints of each continuous crease
  at every sampled pose, before visual thickness offsets. Worst nominal gap is
  24.764060 working mm at 94% (60/71/73); the other three reach 1.060596 at 100%.
  The 0.01 mm numerical continuity threshold is not a manufacturing tolerance.
- Six-input C013 checks keep its known M5×M6 and M5×M8 insertion crossings;
  caliper 0.8 adds M4×S0TT. H011 still has 16 nominal surface crossings plus
  six gap findings. Association removes orphan warnings, not actual failures.
- Unknown shell/closure mapping adds `SHELL_MAPPING_UNQUALIFIED`. A test that
  zeroes every source motion has no crossings yet remains cutter-blocked.
  Renaming surfaces or deleting the authored 135° prefold is not proof of a lock.

No explicit source glue/lock pairs were recovered. The engineering report carries
`contactEvidence.gluePairs:null`, `lockPairs:null` and `status:not-verified`.
Do not infer partners from a closed picture, suggest a continuous crease is glue,
or glue a top lid merely because its source ID resembles another template.
Correct continuous-loop kinematics, source unit/vector comparison and measured
paper/contact evidence are still required before either mechanism is complete.
See `docs/algorithms/crease-connections.md` for representation and validation.

## Rejected or limited candidates

- 0215/0216: good notched-bottom topology, but live `tw1`/`tw2` formulas reference
  undefined `r`; 0215 produces 58 importer findings. Cached tw1/tw2 values are
  not a valid regeneration fallback. No guessed r→kr substitution was made.
- A034: missing primitive 2 and unresolved Filletrx/Filletgy-related formulas.
- L036: useful diagonal-bottom fallback; nominal works, L150→165 fails k2
  bounds and W is derived, not a primary input. Not a rectangular L/W/H pilot.
- A001B/A001BX: extra axes/images do not establish diagonal glue-bottom
  construction; do not rename them Auto-lock to fill a count.
- PackLib Automatic_Closure #18874 and F_0713_Extended #18677 have references
  but `geometryExtracted:false`, not a verified articulated fold graph.

## Delivered software boundary

The Engineering page and source API now expose H011/C013 in addition to the four
existing pilots. Both stay engineering studies; primary library count stays 30.
No auto/snap generator was relabeled/replaced or admitted to Ready to Create.
Study notice is tied to code + known source hash, not an arbitrary uploaded name.
Current dimensions/caliper regenerate live; invalid formulas/contours block
preview/export. Keep manual paper approval and source-vector comparison pending.

Reproducible source docs: `packages/library/data/packmage-lock-studies.json`.
Tests: `tests/lock-studies.test.ts`, `tests/crease-associations.test.ts`,
`tests/e2e/lock-studies.spec.ts`.
Historical increment-6 study bundle outside source: `outputs/WapkerPac-Lock-Studies-2026-10-21.zip`
in the parent workspace (10 entries, 29,579 bytes), SHA-256
`474CE0D830E1BB92CAFC9E787497BBD9BC5E25084FE104DB8FB75CBD2E81B92C`.
That bundle uses the study SVG exporter and omits reference-
only construction paths. Earlier 2026-10-20 bundles are historical snapshots,
not the current increment-7 graph/report receipt. Neither is a cutting approval. Raw installers
and native modules are not added to runtime.
