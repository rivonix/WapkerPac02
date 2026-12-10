# Packmage integration and acceptance — 2026-10-17

## Current supplement — 2026-10-21

Four original pilots remain, with H011/C013 now available as two additional
mechanism **studies**, not Ready to Create templates. Existing source data was
reused before asking for new user files. Twelve importer input cases and 101
finite poses/case pass, while the stricter cutter/contact/physical gates remain
blocked. Study SVG/report UI and nine post-extension browser checks pass.
Details and original hashes: `docs/research/lock-mechanism-studies.md`.
The 2026-10-17 matrix below is a dated baseline, not a claim that only four
sources are currently available or that the two new locks are production-ready.

## Implemented and reviewable

The browser-native implementation is available at `/engineering`, linked from `/library` and `/import`. It uses independently written TypeScript readers, arithmetic interpretation, contour reconstruction, motion evaluation and sheet planning. No supplied EXE/DLL is executed or installed. Original source files remain unchanged.

| Work item | Acceptance check | Result |
| --- | --- | --- |
| `.zwBox` container/schema | Read source fields, primitive IDs, surfaces, axis references and angle strings; validate CRC and bound sizes | All 1,120 supplied files parsed by the native reader; unrecognized body text is retained as a blocker |
| Catalog | Search server-side, bounded pages and no duplicate records | 1,120 reference records, 12 per response; browser scroll/button loading |
| Parametric recomputation | Recompute derived parameters instead of reusing old snapshots | 0201 and A001 examined at 0.8×, 1×, 1.2× dimensions; browser changes also tested |
| Arithmetic | Support finite arithmetic, trigonometry, Min/Max, step rounding, Grade, ABC basis, authored math functions | Unit-tested bounded interpreter; unsupported rules/dependencies become findings |
| Dimension bases | Distinct inside/outside/crease branches | ABC 1/2/3 preserved; relation bounds and regenerated clearance variables checked; external dimensional equivalence pending |
| Folding | Keep source axis endpoints/direction and authored angle holds/prebend/settle | Optional OPD `motionTrack`, ordered finite keyframes, eased interpolation and exact flat/final states |
| Source 3D | Reconstruct actual closed contours, not a generic replacement box | Complete study previews for 0201/A001 (13 panels each), A017 (21 panels, including two disjoint M7 strips sharing one transform), and 0427 (19 panels) |
| Elliptical cuts | Preserve conic parameters and mirrored source normals, including inactive/active size variants | Analytic OPD ellipses, tight bounds, SVG A paths, native DXF ELLIPSE export/import, mesh-only tessellation and PDF cubic approximation; 0427 tested at heights 199/200/201/250/300 mm |
| Disjoint rigid regions | Preserve all material regions without filling or bridging empty space | Optional OPD `Panel.components`; shared solid/basic rendering, camera bounds and GLB/OBJ shapes; production contact gate remains blocked |
| Holes | Triangulate outer and interior contours without filling openings | Shared hole-aware Shape builder for WebGL and GLB/OBJ; cap-area test 100 − 4 = 96; basic SVG faces retain even-odd holes |
| Step & Repeat | Keep placements inside margins; respect gap, rotation and grain lock | Bounding-rectangle grid plans, count/utilization/sheets/surplus, SVG study export |
| Cost estimate | Round sheets up; compute material and setup totals from user-entered rates | Tested arithmetic; excludes printing/cutting/glue/shipping/tax |
| Provenance/report | Identify source and distinguish engineering results from production qualification | Source filename/SHA-256, basis, resolved parameters, findings and pending acceptance in downloadable JSON |
| UI/interactions | Load source, upload locally, resize, orbit, fold, download report, narrow screen | Playwright acceptance covers API, browser upload, mouse drag, dimension changes and mobile overflow |

The independently written DXF ellipse serializer uses the standard center, axis vector, ratio, start/end parameter and normal fields documented by [Autodesk's ELLIPSE group-code reference](https://help.autodesk.com/cloudhelp/2024/ENU/AutoCAD-DXF/files/GUID-107CB04F-AD4D-4D2F-8EC9-AC90888063AB.htm). Source container/interchange mapping was examined statically; no legacy implementation is called at runtime.

## Explicit release gates

The 1,120 catalog records remain reference records. These checks must be satisfied per template before promotion into the ordinary editable/qualified template registry:

1. **Source completeness:** no unknown body grammar, missing IDs, unresolved dependencies or unsupported primitive types. CUR semantics cannot be replaced with straight chords. EL center/axis/ratio/radians/normal mapping is implemented; additional source families still need independent checks. Interpret composite `Cover`/H surfaces explicitly.
2. **Parameter semantics:** confirm parameter labels, ranges, enumerated styles, board compensation, units and inside/outside/crease bases. New zwbox-4 imports preserve a matching source split, otherwise use the REA-observed UI fallback inner=Round(2*cal/3,2), outer=cal-inner. Native numeric parity and measured bend allowances remain unverified; see docs/research/rea-materials-export-2026-11-06.md.
3. **Reference vectors:** compare at least three, preferably five sizes (including thickness changes) with DXF/SVG exports from the same source design. Initial software comparison target: ≤0.01 mm endpoint/curve deviation after normalization; record discrepancies rather than declaring them repaired. This is a software target, not a hardware cutting tolerance specification.
4. **Surface/hinge qualification:** verify surface contours, holes, slits, axis membership, parent graph, handedness and authored angle tracks. Mesh endpoint joining uses a 0.005 mm study tolerance; curve meshes use 0.05 mm sampling. Analytic source segments retain their full computed values. Mesh approximation cannot replace cutting geometry.
5. **Assembly mechanism:** distinguish glue tabs, tuck tongues, slots and scored subpanels. Verify intermediate poses, layer order and full closure. Native motion tracks support the kinematics; board/contact compliance, compression and real snap/crash-lock engagement are not implemented by this work.
6. **Physical samples:** export and print/cut at 1:1 with a scale gauge, use the intended board, test at least the nominal and limiting sizes, record inner/outer measurements, glue steps and lock engagement with photographs/assembly notes. The source data in this workspace does not provide these results.
7. **Production gate:** preserve the existing cutting-export checks. Imported engineering previews use source axis references as construction data and are not silently added to Ready to Create. Hole-bearing structures keep a contact-qualification blocker until inspection can account for the holes.

## Remaining implementation

- CUR origin/control-point semantics are recovered in stage 3; qualify its 14 source files' incomplete surfaces, unknown body fragments and composite covers. A017 and 0427 have complete engineering previews, not production certification.
- Add explicit material compensation calibration and a tested source DXF/SVG comparison harness when paired reference exports are supplied.
- Map imported source semantics into production crease references and verified glue/lock mechanisms; then support editor project persistence/regeneration for these imported definitions. The current engineering workspace exports a report/study sheet, not a saved production project.
- Extend collision/contact inspection to interior contours and flexible/curved folds before enabling their cutting gate.
- Extend grid Step & Repeat to polygon nesting and mixed orientations with a measured quality/runtime objective.
- Add operation-based quotations only after rates, spoilage, printing, cutting, glue, tax and currency requirements are defined.

Stage 4 presentation work is documented in
`docs/research/rea-presentation-2026-11-06.md` (research 6 November, software
closeout 7 November): source/authored timeline navigation, shared stock/display
transforms, exploded inspection, grain-aware relief and persisted camera
projection/FOV. Native visual parity, measured optics and physical layer/contact
qualification remain open; presentation changes do not satisfy release gates.

## Verification and publishing

Run `node --experimental-strip-types scripts/audit-packmage.ts <extracted Content/Lib>` for the corpus/pilot report (`work/packmage-native-audit.json`). The source folder is a local research input, not a runtime dependency. `scripts/prepare-packmage-pilots.ts` prepares server-only reference metadata and the four pilot source documents. The app does not bundle all template formulas into the initial library page.

Engineering regression tests are `tests/packmage.test.ts` and `tests/e2e/packmage-engineering.spec.ts`; existing folding, template, export, project and pagination tests remain relevant.

The native corpus reader parsed 1,120/1,120 supplied files. Pilot audit cases now include all four complete nominal study previews, nine sampled finite/complete transform poses per valid case, A017 lengths 120/150/200 mm, and the 0427 ellipse branch boundary. Scaling A017 to 0.8× or 1.2× still violates authored parameter constraints and is correctly blocked. These results do not satisfy the external-vector, contact or physical-sample release gates. Current software test results are recorded in `progress.md`.

The retained Sites project `appgprj_6a8f19aede648191a113572d092e8ac0` returned `Sites project not found` on 2026-10-17. Local source identity and storage configuration were preserved. Publishing has not succeeded; no replacement Site was created.
