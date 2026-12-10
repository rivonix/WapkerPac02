# WapkerPac — เริ่มรับช่วงงานที่นี่

สถานะส่งต่อ: **10 พฤศจิกายน 2026** · private repo `rivonix/WapkerPac` · branch `main`.
อ่านไฟล์นี้กับ `AGENTS.md` ก่อน ไม่ต้องโหลดบทสนทนาเดิมหรือ progress log ทั้งเล่ม
รายละเอียดและข้อจำกัดอยู่ใน [HANDOFF](docs/HANDOFF_2026-11-10.md).
ใช้ [RESUME_PROMPT_TH.md](RESUME_PROMPT_TH.md) เป็นข้อความเริ่มต้นให้ผู้ช่วยคนใหม่

## ตอนนี้มีอะไร

- แบบกล่องหลัก 6 ตระกูล: RSC, Mailer ติดกาวมุม, ฝาเสียบตรง, ฝาเสียบสลับ,
  ถาดติดกาวมุม, Book wrap ใช้เทป; อีก 27 แบบอยู่ระหว่างพัฒนา
- คลังอ้างอิง 1,621 รายการเป็น metadata ไม่ใช่ไดคัทที่รับรองแล้ว
- แก้ขนาด/ชนิดกระดาษ/ความหนา → ไดคัทและ Solid 3D เปลี่ยนตาม, artwork,
  Spot UV/Foil, บันทึก/ประวัติงาน, workspace JSON, import วิเคราะห์ SVG/DXF,
  ส่งออกโครงสร้าง/ภาพ/โมเดลตาม capability gates
- คัดคลังใหม่และมีภาพจริงจาก OPD 12 ภาพ ไม่ใช้ภาพกล่องของคู่แข่ง
- **ยังไม่มีตัวอย่างกระดาษจริงที่อนุมัติ** แม้ซอฟต์แวร์ผ่านเกณฑ์

## เปิดในเครื่องใหม่

ใช้ Node.js 22.13+ (CI ใช้ Node 22), pnpm 10 และ Git; clone ด้วยบัญชีที่เข้าถึง repo ได้

```sh
git clone https://github.com/rivonix/WapkerPac.git
cd WapkerPac
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

เปิด `http://localhost:3000/library`. ไม่ต้องนำ vendor EXE หรือ REA มารันแอป
DB/R2 ในเครื่องสร้างอัตโนมัติใน `.wrangler`; clone ซอร์สอย่างเดียวไม่คืนงานที่บันทึก
หาก port 3000 มี server อยู่แล้ว ให้ตรวจ process ก่อนเริ่มตัวที่สอง
สำหรับภาพ catalog ใช้ Chromium ของ Playwright หรือกำหนด `CHROME_PATH` เอง

## ตรวจรับ

```sh
pnpm typecheck
pnpm test
pnpm lint
pnpm test:e2e
pnpm build
```

รอบวิศวกรรมล่าสุด: unit 307/307, matrix 54/54, typecheck/build ผ่าน;
เว็บเต็ม 76/78 เพราะ assertion จำนวนเก่า 2 จุด แก้แล้วและรอบที่เกี่ยวข้อง 16/16 ผ่าน
**ยังไม่ได้รันเต็ม 78 ซ้ำ** และไม่ใช่การรับรองกระดาษจริง
ดู [หลักฐาน](docs/audits/core-catalog-acceptance-2026-11-09.md) และผล CI ของ commit ที่ใช้

## งานถัดไปตามลำดับ

1. ปิด full E2E/CI บนเครื่องใหม่ แล้วตรวจตัวอย่างกระดาษ 6 ตระกูลพร้อมบันทึกจริง
2. ทำ Mailer หูช้างไม่ใช้กาวและถาดล็อกเป็น revision ใหม่; ห้ามเรียกรุ่นติดกาวว่าล็อก
3. รับรอง Scored Snap v2/ถาดแปดเหลี่ยม pre-glued ด้วยกระดาษจริง;
   Auto/H011 ยังเป็น study ที่ปิด cutter export
4. ค่อยขยายแบบที่ผ่านเกณฑ์สู่ 50, import assembly, production workflows
5. ก่อนเปิดสาธารณะ: ownership/session isolation, cloud backup/restore และ load/security

ห้ามเปลี่ยน generator ของ template ID เก่า, ห้ามย้ายโปรเจกต์เงียบ ๆ,
ห้ามปลด export gate เพื่อทำให้ตัวเลขผ่านหรือกล่าวว่าทั้ง 50 แบบพร้อมผลิต
Impeccable/Hallmark มีอยู่ใน `.agents/skills`; REA เป็นเครื่องมือวิจัยเสริมเฉพาะเครื่อง

## สำรองและย้ายข้อมูล

ดู Release **handoff-2026-11-10** ใน repo นี้: prototype kit, local-state snapshot,
workspace JSON และ checksum manifest อยู่แยกจากซอร์ส; ดูขอบเขตใน HANDOFF
ณ จุดส่งต่อ workspace ในเครื่องนี้มี **0 projects / 0 history / 0 asset rows**
แต่ R2 ยังมี **189 objects** ซึ่งเก็บไว้ใน snapshot; ไม่ได้อ้างว่ากู้คืนโปรเจกต์เก่าที่หายไป
ไม่มีการล้างข้อมูลระหว่างส่งต่อ ดู `docs/backups/handoff-2026-11-10.json` สำหรับใบรับสำรอง
