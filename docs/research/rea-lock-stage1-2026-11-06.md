# REA — H011/C013 stage 1, 6 November 2026

Later same-day stage 3 recovered the source UI material fallback and added
zwbox-4. The proportional inner/outer policy described below is historical;
see [materials/export evidence](rea-materials-export-2026-11-06.md).

เริ่มจากไฟล์เดิมของผู้ใช้และหลักฐานที่สำรวจไว้ ใช้ REA 6.8.0 อ่าน .NET metadata
และ CIL โดยไม่โหลด assembly เข้า CLR ไม่เรียกโปรแกรม Packmage และไม่ติดตั้ง
Ghidra/Hopper รอบนี้แก้ความตรงของการนำเข้าข้อมูล ยังไม่ใช่การรับรองกลไกผลิตจริง

## Findings and changes

| Question | Result and boundary |
| --- | --- |
| Source motion interpolation | **Observed static implementation:** `FoldLine.GetCurrentAngle` interpolates linearly. `Box3D.SetPlaneShape` records the maximum phase-array length; `DrawPlane` supplies that global count. Phase coordinate is `(maxCount-1)*progress`; shorter tracks hold their last value. |
| WapkerPac playback | New imports use `zwbox-3` with persisted `motionInterpolation:linear`. Old OPDs without the optional field retain quintic easing. Keyframe values, source axis order and CUT/CREASE geometry remain unchanged. The independently authored neutral H011 study explicitly retains its own eased prefold. |
| H011 constraint coverage | Source declares `k2=[w/2-cal,w/2]` but provides no value for k2. Undefined comparisons previously went silently unchecked. `sourceConstraintFindings` now reports `RANGE_TARGET_UNRESOLVED`, shown in Engineering and downloaded JSON/SVG metadata. Numeric geometry remains inspectable; this is not a constraint pass or a guessed k2→k7 repair. |
| Cached values | H011 regeneration changes g 30→25, k7 49→50, kr8 7→3.5 and t4/t5 4→8.53076561 at nominal inputs. These cached numbers cannot replace live relations. Native evaluation parity is not established by our evaluator. |
| Caliper formulas | C013 explicitly supplies bottom corrections using atan(cal/k2), atan(cal/h1) and atan(cal/k1), plus staged 135° prefolds. `inner`/`outer` proportional rescaling and inclusive treatment of source inequalities remain WapkerPac importer policies, not recovered manufacturing laws. |
| Units | The DXF code compares scale against `UnitHelper.ConvertUnit(1,4,selectedUnit)` and sets `InsUnits`. In the supplied netDxf assembly, Constant-table value 4 is `DrawingUnits.Millimeters`. This supports an mm conversion convention; a matching native export, inside/outside basis and measured sample are still missing. `sourceUnitsVerified` stays false. |
| Glue and lock partners | No explicit contact/adhesive-pair declaration was recovered in the two raw field sets or selected NPlane/NFoldLine/Plane/FoldLine fields. This is a bounded result, not proof that no other module or external data contains assembly information. M6→S1B and M8→S3B remain authored hypotheses. |

C013 at progress 5/9 still has M5/M6/M7/M8 at 135° with both interpolation
models, and bottom crossings remain. Source-linear timing corrects playback;
it does not solve insertion or stock contact. At nominal 101 samples H011 has
six continuous-crease gaps, worst 25.09200510 working mm; the retained legacy
easing receipt is 24.76406004. Both remain cutter-blocked by shell/unit/contact
qualification. The primary library remains 30.

## Evidence identity

| Artifact | SHA-256 |
| --- | --- |
| H011.zwBox, 139 decoded fields | e2b70d32bcd28e542487ba66513c9921d9df3bc8b7d2b53adff9bd4f1e5550ba |
| C013.zwBox, 112 decoded fields | c4a1cc876ec381efda113f7797fda5c3a8a9ca138a5793e6fc9f4cae178a6a36 |
| Update Resolution DLL | 1daa517521656ed88698f8f9e22ef869e11c7f73426e0ec5b6b32c3a002a3ccd |
| Update Show3D DLL | 80fa3241c76b9e8a9df2e20dfca70ebbde46f5dd1a69d807f7faa16094eec322 |
| Update netDxf DLL | eb46e6a08f5a33a35e3d3369574e4b0303591dabc5dd9a795e5811bb75c49e7a |

Exact REA parent Evidence:

- `ev_537998420235d3a98b70007325c68a8050f43683d94b809558a6a0cccf708ec8`:
  Resolution NBox/NPlane/NFoldLine, MVID f7cf7d35-3142-4ccd-9ae9-a070dd13e125.
  DXF method token `0x06000042`, RVA 36952; conversion at IL 0x00b2.
- `ev_2b0b8bb703a0133a9bf94a304346273cea347b8a7967335120ec00be28543080`:
  Show3D Plane/FoldLine, MVID b3759e7d-0f85-48bf-acec-1b6b581f99e1.
  GetCurrentAngle token `0x0600015f`, RVA 43496, file offset 35816,
  IL SHA-256 a094f833afa84d19d132ba6d2a66488e35819b54c4751dd15c028c246e10a86a.
- `ev_5ba5fc9c0757a61e258217785ecc9b3742d5c846801f5c37d788d19cb6ab9291`:
  Show3D Box3D. SetPlaneShape token `0x060001b5`, DrawPlane `0x060001b6`;
  DrawPlane IL 0x0238–0x0242 supplies anglePercent/maxAngleStep to GetCurrentAngle.
- `ev_b94dbfcbd98c7d7ce5b943e3a4533a3e9e24bcfb2b505540b3e0c4e52e6d7a6a`:
  netDxf DrawingUnits member identity. Numeric constants were independently read
  from the same hashed file's CLI Constant table using existing dnfile tooling.

The complete 12-record bundle and unit-table diagnostic remain outside source
under workspace `work/rea-locks-2026-11-06/04-stage1-restored.evidence.json` and
`drawing-unit-constants.json`. A later export returned zero records after a
session-state loss; it was not treated as complete. The earlier 10-record
export was successfully imported, unit evidence restored, then 12 records
exported. No original observation was replaced by an invented record.

Reproduce the bounded report from the source root:

```
node --experimental-strip-types scripts/research/inspect-packmage-rea-evidence.ts <absolute-exported-REA-bundle.json>
```

## Verification and remaining work

- Unit **269/269**, typecheck, production build; ESLint 0 errors, 3 existing warnings.
- Focused browser **12/12**, no retries: two source studies, seven Packmage
  engineering workflows and three mechanism prototypes. Screenshots reviewed;
  H011's unresolved constraint is visible and present in the downloaded report.
- Initial unit run 268/269 retained in `work/rea-stage1-unit-before.log`: the
  old H011 gap bound described quintic timing. The updated regression checks
  exact new and old numerical receipts, preserving all six failing loops.
- Earlier GitHub run 41993345894 was cancelled during E2E after multiple failed
  cases; build was skipped remotely. Local checks above do not turn that run
  green. Remote runner failures still require a separate diagnosis.
- Remaining: determine native relation/material-policy parity, inspect any
  external assembly instructions/glue records, compare paired vectors, solve
  finite-stock glued linkage and handle-top loops, then cut/fold measured paper.
  No cutting approval, physical qualification or deployment is claimed.
