# Packmage — ผลวิเคราะห์ไฟล์และแผนนำมาต่อยอด OpenPack Studio

อัปเดต 6 พฤศจิกายน 2026: REA ถอดความหมาย CUR สิบค่าและสูตรตั้งค่า
inner/outer เมื่อเปลี่ยนความหนาได้แล้ว พร้อมแก้ตัวนำเข้าและ DXF/SVG ดู
[ผลรอบวัสดุและส่งออก](../research/rea-materials-export-2026-11-06.md)
ข้อความด้านล่างเป็นผลตรวจเดิม ไม่ใช่สถานะรับรองการผลิตปัจจุบัน

วันที่ตรวจ: 17 ตุลาคม 2026 · วิธีตรวจ: อ่านข้อมูลไฟล์, ZIP/MSI/CAB, PE, metadata และ IL ของ .NET แบบสถิติ

## ผลที่ยืนยันได้

ชุดนี้มีข้อมูลเทมเพลตที่อ่านได้จริงครบ 1,120 ไฟล์ `.zwBox` พร้อมสมการพารามิเตอร์ รายการเส้น ผิวกล่อง แกนพับ และชุดมุมพับ ข้อมูลมีรายละเอียดพอสำหรับพัฒนาตัวอ่านและตัวแปลงของ OpenPack ต่อได้ แต่จำนวนไฟล์ไม่เท่ากับจำนวนกล่องที่ผ่านการทดสอบตัดประกอบแล้ว

ไฟล์ที่ได้รับเป็นตัวติดตั้งและอัปเดตไบนารี ไม่พบไฟล์โครงการซอร์ส เช่น `.sln`, `.csproj`, `.fsproj`, `.cs`, `.fs` หรือ debug symbols จึงวิเคราะห์สถาปัตยกรรม รายชื่อเมธอด และการเรียกใช้ภายในได้ แต่ยังไม่ใช่การกู้ซอร์สโค้ดต้นฉบับครบถ้วนพร้อมคอมเมนต์และประวัติพัฒนา

| รายการ | ผลตรวจ |
| --- | ---: |
| `PackmageSetup4en.exe` | 138,764,991 bytes |
| `PackmageUpdateFile.zip` | 35,506,436 bytes; 69 entries |
| ไฟล์ใน MSI/CAB | 4,709 files; 153,653,759 bytes |
| ไฟล์ `.zwBox` | 1,120 |
| ภาพ JPG / PNG ใน MSI | 2,234 / 1,311 |
| โมดูล managed ที่ตรวจ metadata/IL | 26 |
| โมดูล native thumbnail ที่ตรวจ PE | 2 |
| Type definitions / Method definitions | 3,906 / 28,281 |
| IL method bodies ที่อ่านสำเร็จ | 27,043; parse errors 0 |
| รายการเส้น/รูปทรงใน `Body` | 136,775 |
| Surface records / FoldLine records | 25,420 / 23,404 |
| ไฟล์ที่มีข้อมูล `FoldLine` | 1,065 |
| ไฟล์ที่มี angle track มากกว่า 2 ค่า | 1,023 |

Method definitions ที่ไม่มี IL body รวม interface, abstract และ imported methods; native thumbnail DLL ตรวจระดับ PE/imports ไม่ได้ถอด machine code ทั้งหมด ไลบรารี third-party ที่เหลือมีรายการไฟล์และ hash ประกอบ แต่ไม่ได้อ่าน implementation ทุกเมธอด

MSI ประกาศ ProductVersion `3.2.301`; ชื่อ `Setup4en` ไม่ใช่หลักฐานยืนยันว่าเป็น CAD major version 4 ให้ใช้ version resources ของแต่ละไฟล์ประกอบเมื่อต้องเทียบรุ่น ZIP เปลี่ยนไฟล์ 33 รายการ เพิ่ม 6 รายการ และเหมือน MSI 30 รายการ ส่วนที่เพิ่มรวมโมดูลคำนวณจัดวาง F# และ quotation/reporting

## โครงสร้างข้อมูล `.zwBox`

ตัวอ่านที่เขียนขึ้นใหม่อ่าน container framing, ภาพ PNG ภายในพร้อมตรวจ CRC และบล็อกข้อความ Base64 ได้ครบ 1,120/1,120 ไฟล์ ข้อความในชุดนี้อ่านได้โดยไม่ใช้โมดูล Packmage และไม่ใช้การถอดรหัสด้วยกุญแจ

| ฟิลด์ | ความหมายที่พบ | ประเด็นสำหรับ OpenPack |
| --- | --- | --- |
| `BoxNo`, `BoxName` | รหัสและข้อความชื่อแบบ | เก็บรหัสต้นทาง; บางชื่อว่าง ต้องมีชื่อแสดงผลที่เขียนเพิ่ม |
| `MainParam`, `Desc`, `Value` | ตัวแปรหลัก คำอธิบาย และค่าเริ่มต้น | สร้าง UI จาก schema; ไม่สมมติว่าทุกแบบมี L/W/H สามช่องเท่ากัน |
| `OrgRelations` | การกำหนดค่า เงื่อนไข `lock`, ช่วง และสูตร `ABC<...>` | ต้องสร้าง parser/ตัวประเมินและ dependency graph ที่กำหนดไวยากรณ์ชัดเจน |
| `DefaultParamList` | ค่าตัวแปรที่บันทึกไว้ | เป็น snapshot ไม่ใช่ตัวแทนการคำนวณใหม่หลังแก้ขนาด |
| `ValueCodes` | นิพจน์สเกลาร์ที่ใช้เป็นค่าพิกัด | ประเมินจากตัวแปรที่คำนวณครบแล้ว; เก็บ precision และหน่วย |
| `Body` | primitive ID, style และ coordinate indices | รักษา ID เพื่อเชื่อมเส้นกับผิวและแกนพับ |
| `ID`, `Base` | surface ID และความสัมพันธ์ฐาน/parent | แปลงเป็นกราฟพับ; ต้องแยกผิว ชิ้นส่วน และช่องเจาะ |
| `Contant`, `Cover` | รายการ primitive/contour และข้อมูลประกอบผิว | มีทั้ง comma และ semicolon; ห้ามตัดทิ้ง contour ภายใน |
| `FoldLine`, `Angle` | พิกัดแกนพับอ้าง `ValueCodes` และมุมหลายช่วง | รักษาลำดับปลายแกน เครื่องหมายมุม และ keyframes |
| `CustomFunc`, `Params`, `Detail` | นิพจน์ฟังก์ชันที่นิยามเพิ่ม | 404 ไฟล์มีฟิลด์นี้; ต้องจำกัดภาษาและจำนวนขั้นคำนวณ |
| `Remark`, `Panel`, `Symmetry`, `Tran`, `Yidu`, `ToSort` | dimension annotation, กลุ่มพารามิเตอร์ และ metadata เพิ่ม | ต้องเก็บไว้พร้อมแหล่งที่มาและตรวจ semantics ก่อนใช้ |

`l`, `w`, `d`, `cal` พบบ่อย แต่มี `d1`, `d2`, `h1`, `h2`, รัศมี และตัวเลือก `sty...` ด้วย คำอธิบาย `cal` ในตัวอย่างระบุความหนากระดาษ สูตรตัวอย่างมี `inner`, `outer` และระยะเผื่อหลายตัว การ map `d` เป็น H และการเลือกขนาดภายใน/ภายนอกต้องตรวจเป็นรายแบบ

Primitive codes ที่พบ: `L` 94,434 รายการ, `C` 29,834, `PL` 6,009, `EL` 120 และ `CUR` 6,378 ส่วนใหญ่มี style `S`/`D` การยืนยัน style เป็น cut/crease และรหัสเพิ่มเติมต้องทำกับไฟล์ส่งออกอ้างอิง ประเภท `CUR` ในชุดนี้มี 10 ค่าอ้างอิง ไม่ควรสมมติว่าเป็น cubic Bezier 4 จุดโดยตรง ส่วน `L` มีหนึ่งรายการที่ใช้ 6 ค่าแทน 4 ค่า

## ผลตรวจข้อมูลและข้อจำกัดของผล

ตรวจกราฟ parent, primitive references และ coordinate indices ทั้งคลัง พบจุดอ้างอิง primitive ที่ยังอธิบายไม่ได้ 1 จุดใน `A034.zwBox` (`M0` อ้าง primitive `2`) ต้องเทียบกับโปรแกรมหรือไฟล์ส่งออกต้นทางก่อนสรุปว่าเป็นข้อมูลผิด

ตัวประเมินที่เขียนขึ้นใหม่ใช้ arithmetic AST และฟังก์ชันคณิตศาสตร์ 8 รายการ โดยไม่ใช้ `eval` หรือ execute source code ตรวจนิพจน์ `ValueCodes` 218,422 รายการจาก `DefaultParamList`:

- 1,087 ไฟล์ให้ค่าจำกัดได้ครบจาก snapshot ที่บันทึกไว้
- อีก 33 ไฟล์มี 138 นิพจน์ที่ยังประเมินไม่ได้ เช่น ตัวแปรไม่ได้อยู่ใน snapshot หรือค่าที่ต้องผ่านเงื่อนไขก่อน
- ผลนี้ยังไม่ได้รัน `OrgRelations` หรือเปลี่ยนขนาด จึงไม่ใช่การพิสูจน์ว่า 1,087 แบบปรับขนาดหรือผลิตได้ และไม่ได้พิสูจน์ว่าอีก 33 แบบเสีย
- 55 ไฟล์ไม่มี `FoldLine`; อาจเป็นชิ้นงานตัด ชิ้นส่วนแทรก หรือโครงสร้างที่ใช้คำจำกัดความอื่น ต้องจำแนกก่อนสร้างสถานะในคลัง
- 354 ไฟล์มี `Cover` ที่ไม่ว่าง; 373 ไฟล์มี surface ที่ไม่ระบุ parent มากกว่าหนึ่งรายการ จำนวนนี้รวมรูปแบบช่องเจาะ/ชิ้นส่วนได้ ไม่ใช่จำนวนกล่องหลายชิ้นที่ยืนยันแล้ว
- `EL` พบใน 14 ไฟล์ และ `CUR` พบใน 14 ไฟล์ ต้องพัฒนาการอ่านรูปทรงเหล่านี้แยกจากเส้นตรง/ส่วนโค้ง

ไม่มีการตรวจระยะจริงบนชิ้นงานกระดาษ ไม่มีการทดสอบ collision แบบต่อเนื่อง และไม่มีการเปรียบเทียบกับ DXF/SVG ที่ส่งออกจากโปรแกรมในครั้งนี้

## เทคโนโลยีและฟังก์ชันที่นำมาพัฒนาต่อได้

| ระบบที่พบ | หลักฐานจากโมดูล | แนวทางต่อยอดในระบบเรา |
| --- | --- | --- |
| Parametric geometry | `Resolution.NBox`: `ValueList`, `SetCurrentParamList`, `FullExp`, `GetBoxSize` | เพิ่ม schema พารามิเตอร์ + ตัวประเมินสมการ; regenerate OPD ทุกครั้งที่แก้ขนาด |
| การกำหนด surface/hinge | `Design.SLReadPB`, `SurfaceDefining`; `Resolution.NPlane`, `NFoldLine` | เพิ่ม importer ที่รักษา contour, parent, axis และ source ID |
| มุมพับหลายช่วง | `Show3D.FoldLine.SetFoldAngle`, `GetCurrentAngle` และ `Angle{...}` ในข้อมูล | เพิ่ม motion tracks ใน `packages/folding` และทดสอบ pre-bend/insert/settle |
| Tessellation ของผิว | `Show3D.FaceData` เรียก `TessBed.For3D`; `LibTessDotNet.Tess` | สร้าง mesh จาก contours พร้อมรู รักษาเส้นผลิตแบบ analytic |
| 3D interaction/render | `Show3D.MouseControl`, `View`, `Box3D`; มี Tao/OpenGL calls | นำแนวคิด camera/pose/texture/thickness มาพัฒนาบน Three.js ของเรา |
| จัดวางบนแผ่น | `FSharp.LayoutCal`, `LayoutResoult.Count/Occupy/LostRate` | เริ่ม Step & Repeat ที่คุม margins, gap, rotation, grain และรายงานพื้นที่ใช้ |
| Vector interchange | `FileGraph.ImportDxf2`, `OutputScript2`; `Resolution.NBox.GenerateDxfDocument` | ทดสอบ layer/units/arcs/splines/round-trip เทียบไฟล์ต้นทาง |
| Quotation/reporting | `Eprinter.Quotation`, `QuoteLib`, ReportViewer dependencies | เพิ่มใบประเมินจากพื้นที่กระดาษและข้อมูลราคาที่ผู้ใช้กำหนด หลังนิยามต้น  |

ตัวโปรแกรมเป็น Windows/.NET Framework และใช้ WinForms/OpenGL มี WCF service contracts และ endpoints ใน config การพบ contract ไม่ได้แปลว่ามีฐานข้อมูล server หรือบริการที่เข้าถึงได้แนบมาด้วย ไม่มีการเรียก endpoint เหล่านั้นในการตรวจครั้งนี้

`DynamicLogic.PubReflect.Eval` มี IL calls ไปยัง CodeDOM compilation และ reflection invocation ระบบ browser ของเราควรใช้ grammar และ AST ที่จำกัดฟังก์ชันตาม contributor guide เพื่อให้ผลคำนวณตรวจซ้ำได้ ไม่ใช้ code generation จากไฟล์นำเข้า

## ลำดับอัปเกรดที่แนะนำและเกณฑ์รับงาน

1. **ตัวอ่าน `.zwBox` และ schema กลาง** — รักษาฟิลด์ต้นทาง/ID/contour/มุมพับและรายงานส่วนที่ยังไม่รองรับ ตัวอ่านต้องอ่านได้ครบชุดทดสอบโดยไม่ execute ข้อความจากไฟล์ ผลตรวจครั้งนี้เป็นต้นแบบตัวอ่าน ไม่ใช่ importer ที่ต่อกับหน้าเว็บแล้ว
2. **กลไกคำนวณขนาด** — รองรับ `OrgRelations`, `lock`, `ABC`, custom math functions และ dependency ordering ตรวจ 3–5 ขนาดกับ DXF/SVG ต้นทาง รวมขนาดภายใน/ภายนอกและความหนา ห้ามแทนเฉพาะ L/W/H ใน snapshot
3. **กราฟพับและกลไกลิ้น** — เริ่มแบบตัวแทน `0201`, `A001`, `A017`, `0427` ที่มีข้อมูลจริง แล้วเลือกแบบ Auto-lock/Snap-lock จาก geometry/วิธีประกอบที่ยืนยันแล้ว ตรวจ keyframe กลางทาง ทิศแกน รูรับลิ้น ส่วนกาว และชั้นกระดาษ
4. **นำขึ้นคลังเป็นชุด** — เปิดชุดเล็กที่ผ่านการตรวจรูปทรง/ปรับขนาด/ประกอบต้นแบบก่อน แล้วขยายจำนวนพร้อมผลตรวจแต่ละแบบ ใช้ API pagination/Infinite Scroll ที่มีอยู่ ไม่ส่งสูตรทั้งคลังเข้าหน้าแรก
5. **ภาพและไฟล์ส่งออก** — ใช้ Three.js renderer ของเรา เพิ่ม hole-aware meshes และ texture mapping ที่อ้างผิวจริง เทียบ DXF/SVG/PDF ที่ 1:1 พร้อม scale gauge และผลทดสอบตัดพับ
6. **Step & Repeat / ต้นทุน / curves เพิ่มเติม** — แยก rigid carton, รูปทรงโค้ง, งาน flex และ layout optimizer ให้มีเกณฑ์ตรวจของแต่ละระบบ

ลำดับนี้แก้ต้นเหตุที่เคยพบใน OpenPack: ตัวแปรค้างหลังแก้ขนาด, ลิ้นสอดไม่มี hinge แยก, ทิศแกนกลับเมื่อแปลงพิกัด และการใช้ภาพปิดกล่องเป็นหลักฐานการประกอบ

## หลักฐานและการทำซ้ำ

ผลตรวจและสคริปต์อยู่ที่ `outputs/packmage-static-audit/` ของ workspace (เป็น sibling ของ repository `openpack-studio`) ส่วนไฟล์ที่แตกเพื่อวิจัยอยู่ที่ `work/packmage-static-audit/` ไม่ได้เพิ่ม DLL, EXE, ภาพ หรือเทมเพลตเหล่านี้เป็น dependency/runtime ของเว็บ

- `summary.json`: hashes, counts, version resources และขอบเขตการตรวจ
- `container-inventory.json`, `msi-tables.json`, `installed-file-inventory.json`: รายการข้อมูลใน ZIP/MSI/CAB และ SHA-256
- `assembly-evidence.json`, `assemblies/`, `feature-evidence.json`: metadata, IL call targets และหลักฐานรายฟังก์ชัน
- `template-evidence.json`, `template-summary.json`: ฟิลด์ที่อ่านได้ของ `.zwBox` ทั้ง 1,120 ไฟล์
- `template-validation.json`, `validation-summary.json`: ผลตรวจ references และ default expressions
- สคริปต์ตามลำดับ: `inspect-packages.py` → `read-msi.ps1` → `extract-msi-data.py` → `inspect-assemblies.py` → `inspect-templates.py` → `validate-template-data.py` → `summarize-findings.py`

Python parsing dependencies แยกอยู่ใน `work/packmage-static-audit/tool-deps` ไม่ได้แก้ dependencies ของ OpenPack ต้นฉบับไฟล์ที่ผู้ใช้ส่งมายังคงเดิม ไม่มีการติดตั้งหรือเปิดโปรแกรม Packmage ไม่มีการแก้โปรเจกต์ผู้ใช้ และยังไม่มีการเปลี่ยนแปลงแอปหรือเผยแพร่เว็บไซต์จากผลวิเคราะห์นี้

## Stage 4 — 7 November 2026

Identified Show3D CIL supports a
separate presentation investigation of keyframes, stock edges, materials and
camera/resize conventions. WapkerPac's shared exploded inspection and camera
fit are independently authored and do not certify glue/lock contact. See
`../research/rea-presentation-2026-11-06.md` for exact identities and limitations.
