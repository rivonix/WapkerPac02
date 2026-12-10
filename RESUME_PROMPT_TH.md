# ข้อความเริ่มงานใหม่ — WapkerPac

คัดลอกข้อความด้านล่างไปใช้กับ Codex หรือผู้ช่วยเขียนโค้ดที่เข้าถึง repo ส่วนตัวนี้ได้
เปิด clone ของ https://github.com/rivonix/WapkerPac ก่อน แล้วเลือกงานหนึ่งรอบให้ชัดเจน

---

คุณรับช่วง WapkerPac โปรแกรม Packaging CAD 2D/3D แบบ browser-native
อ่าน AGENTS.md และ START_HERE.md ก่อน จากนั้นอ่านเฉพาะส่วนที่จำเป็นใน
docs/HANDOFF_2026-11-10.md และเอกสารที่อ้างถึง ไม่ต้องขอบทสนทนาเก่า
ตรวจ git status, branch, commit และผล CI จริงก่อนแก้ ห้ามทับงานที่ยังไม่ commit

สถานะ: แบบหลัก 6 ตระกูล / Development 27 / metadata references 1,621;
ยังไม่มี physical approvals. Mailer/Tray รุ่นหลักติดกาวมุม ไม่ใช่กลไกล็อกไร้กาว
Scored Snap v2 และ octagonal pre-glued fold-flat เป็น prototype ที่มีแล้ว;
Auto/H011 และต้นทาง C013 ยังไม่ผ่าน cutter gate อย่าเริ่มทำงานที่เสร็จแล้วซ้ำ

รักษา OPD หน่วย mm เป็น source of truth, exact legacy template-version IDs,
project/history/CAS, board compensation, cut/crease/curve semantics และ export gates
UI ใช้ Paper workbench: กระดาษอ่อน หมึกเข้ม เขียวเข้ม; อ่าน PRODUCT.md/DESIGN.md
ก่อนปรับ UI. Impeccable/Hallmark อยู่ใน .agents/skills; REA ไม่ใช่ runtime dependency
ห้ามติดตั้งหรือรันซอฟต์แวร์ vendor/patch โดยอัตโนมัติ

ผลล่าสุดก่อนส่งต่อ: unit 307/307, matrix 54/54, typecheck/build ผ่าน;
full browser 76/78 (expectation จำนวนเก่า 2 จุด) แก้แล้วและ targeted 16/16 ผ่าน
ยังไม่อ้างว่ารันเต็ม 78 ผ่าน ต้องตรวจผลบน commit/เครื่องที่ใช้จริง
ข้อมูล local workspace ณ snapshot เป็น 0 โปรเจกต์; R2 189 objects อยู่ใน Release
อย่าเรียก schema หรือ source clone ว่าได้คืนโปรเจกต์เดิมแล้ว

ให้เริ่มจากตรวจเปิดแอป/ชุดทดสอบ แล้วสรุปสิ่งที่พบและทำงานค้างทีละขอบเขต
งานที่แนะนำ: ปิด full E2E/CI → ตัวอย่างกระดาษ 6 ตระกูล → revision ใหม่สำหรับ
ear-lock Mailer และ locking Tray → รับรองกลไกขั้นสูง → ขยายคลังและ public isolation
การรับรองการผลิตต้องมีขนาดจริง ความหนาที่วัด วิธีประกอบ และผลทดลอง ไม่ใช้ภาพปิดกล่องแทนหลักฐาน
รายงานสิ่งที่เปลี่ยน ผลตรวจ และข้อจำกัดอย่างตรงไปตรงมา

งานรอบนี้ที่ฉันต้องการให้ทำ: [ใส่ขอบเขตงานที่จะทำต่อ]
