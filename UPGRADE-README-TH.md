# WapkerPac — ชุดอัปเกรด Spot UV / Foil

หมายเหตุฉบับรวมบนเครื่อง 2026-10-19: ส่วนด้านล่างเป็นคู่มือจาก ZIP ต้นทาง
`UPGRADE-MANIFEST.json` เก็บ hash ของ ZIP ต้นทาง ไม่ใช่ hash หลังแก้ไขบนเครื่อง
สถานะและผลตรวจล่าสุดอยู่ที่ `docs/verification/major-upgrade.md`
ชุดส่งมอบใหม่มี manifest/diff/หลักฐานแยกจาก manifest เดิมนี้

จัดทำ 2026-10-19 จาก `WapkerPac-main_2.zip` ที่ส่งมาล่าสุด โดยรักษางาน
full-sheet artwork และ mask persistence ที่ Codex บนเครื่องทำเสร็จแล้ว
ซอร์สนี้เป็นฉบับสำหรับรวมและตรวจรับบนเครื่องก่อนใช้งานจริง

## วิธีส่งต่อให้ Codex

1. แนบ ZIP นี้ให้ Codex ที่เปิด repository WapkerPac บนเครื่องคุณ
2. วางข้อความทั้งหมดจาก `CODEX-UPGRADE-PROMPT-TH.md` เป็นคำสั่ง
3. ให้ Codex อ่าน `UPGRADE-MANIFEST.json` และรวมเฉพาะไฟล์เปลี่ยนแปลง
   หากไฟล์ในเครื่องใหม่กว่าฐานเดิม ให้ merge โดยรักษางานใหม่ของคุณ
4. ให้รันชุดตรวจและ browser acceptance ที่ระบุใน prompt แล้วแก้จนผ่าน
   ก่อนเพิ่มปุ่มแต่ง finish หรือขยายไปงานถัดไป

เก็บ `.env`, `.git`, dependency/cache, config ของเครื่อง, D1/R2, project data
และไฟล์ upload จริงไว้ตามเดิม ชุดนี้ไม่ต้องย้ายฐานข้อมูลหรือเปลี่ยน lockfile

## สิ่งที่เพิ่ม

- ผิว Spot UV และฟอยล์บน Solid 3D ใช้พิกัด mm เดียวกับ artwork ทั้งสองด้าน
- กำหนด alpha/luminance, inversion, opacity/strength และลำดับซ้อนอย่างชัดเจน
- คงช่องหน้าต่างและเงื่อนไข glue; แยกผิวออกจากความหนากระดาษและ readiness
- PNG/JPG/Save view/วิดีโอใช้ scene เดียวกับพรีวิวและรอ mask ให้พร้อม
- แจ้ง error และระงับภาพเมื่อไฟล์หาย โหลดไม่ได้ หรือเกินงบภาพ
- ปิดเส้นทาง Basic/GLB/SVG proof ที่ยังรักษา finish ไม่ครบอย่างชัดเจน
- เพิ่ม unit/material/asset-loader tests 16 กรณี และ browser tests 3 กรณี

## ผลตรวจและงานที่ยังต้องรับต่อ

ผลรันจริงและข้อจำกัดอยู่ที่ `docs/verification/major-upgrade.md`
รายละเอียดผิวและขีดจำกัดอยู่ที่ `docs/finishes-surface-v1.md`
ZIP มี test logs ใน `docs/verification/upgrade-spot-uv-foil/`

ยังไม่มี browser/GPU acceptance ของการเปลี่ยนรอบนี้ในสภาพแวดล้อมที่จัด ZIP
จึงต้องให้ Codex บนเครื่องรันทดสอบภาพจริงก่อนประกาศว่าผ่านครบ
ยังไม่มี UI เพิ่ม mask, ปั๊มนูน/จม, finish ใน GLB/proof หรือ color separations
และไม่ได้ทำ REA capture ใหม่หรืออ้างว่าได้ shader ของคู่แข่ง

งานกลไกล็อก/ทดสอบกระดาษจริง และ project/asset ownership + backup/restore
ยังอยู่ในแผนถัดไป ไม่มีการ push, merge, deploy หรือเปลี่ยนข้อมูล production
ในรอบจัดทำ ZIP นี้
