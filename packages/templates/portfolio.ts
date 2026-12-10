/** Editorial selection, not sales statistics or a physical sample certificate. */
export const CORE_PORTFOLIO=[
 {slug:'regular-slotted-carton',name:'กล่องพัสดุฝาชน',family:'RSC',useCase:'จัดส่งสินค้าทั่วไป',assembly:'ติดกาวตะเข็บและปิดฝาด้วยเทป',method:'glue-and-tape'},
 {slug:'mailer-box',name:'กล่องจัดส่งฝาสอด',family:'Mailer',useCase:'ชุดสินค้าและงานจัดส่ง',assembly:'ติดกาวลิ้นมุม แล้วสอดฝาด้านใน',method:'corner-glue'},
 {slug:'straight-tuck-end',name:'กล่องฝาเสียบตรง',family:'Straight tuck',useCase:'สินค้าและเครื่องสำอาง',assembly:'ติดกาวตะเข็บ ฝาบนล่างด้านเดียวกัน',method:'side-glue'},
 {slug:'reverse-tuck-end',name:'กล่องฝาเสียบสลับ',family:'Reverse tuck',useCase:'สินค้าและของใช้ขนาดเล็ก',assembly:'ติดกาวตะเข็บ ฝาบนล่างคนละด้าน',method:'side-glue'},
 {slug:'simple-tray',name:'ถาดติดกาวมุม',family:'Tray',useCase:'จัดชุดสินค้าและวางแสดง',assembly:'ติดกาวลิ้นมุมทั้งสี่ ไม่ใช่ถาดล็อก',method:'corner-glue'},
 {slug:'book-wrap',name:'กล่องห่อหนังสือ',family:'Book wrap',useCase:'หนังสือและเอกสาร',assembly:'ยึดตะเข็บมุมและฝาด้วยเทป',method:'tape'},
 {slug:'simple-sleeve',name:'ปลอกสวมกล่อง',family:'Sleeve',useCase:'ปลอกสวมสินค้าและถาดกล่อง',assembly:'ติดกาวตะเข็บด้านใน ปลายสองข้างเปิด',method:'side-glue'},
 {slug:'window-tuck-carton',name:'กล่องฝาเสียบเจาะหน้าต่าง',family:'Window tuck',useCase:'โชว์สินค้า เบเกอรี่ และของขวัญ',assembly:'ติดกาวตะเข็บ ฝาเสียบตรงพร้อมหน้าต่างเจาะ',method:'side-glue'},
 {slug:'counter-display-tray',name:'ถาดโชว์สินค้าหน้าเคาน์เตอร์',family:'Display tray',useCase:'วางโชว์สินค้าหน้าร้านและเคาน์เตอร์',assembly:'ติดกาวลิ้นมุม 4 ด้าน ผนังข้างลาดเปิดหน้า',method:'corner-glue'},
 {slug:'double-door-mailer',name:'กล่องจัดส่งเปิดฝาคู่',family:'Double door',useCase:'ชุดของขวัญและเปิดกล่องแบบพรีเมียม',assembly:'ติดกาวลิ้นมุม 4 ด้าน ฝาคู่ซ้าย-ขวาเปิดกลาง',method:'corner-glue'},
 {slug:'fefco-0203-full-overlap',name:'กล่องพัสดุฝาทับเต็ม',family:'FEFCO 0203',useCase:'ขนส่งของหนักหรือสินค้าแบนกันกระแทก',assembly:'ติดกาวตะเข็บ ฝาทับซ้อนเต็มสองชั้นและปิดเทป',method:'glue-and-tape'},
 {slug:'sp01-dragee-gift-box',name:'SP 01 · กล่องของขวัญฝาสอดทรงสูง',family:'SP 01',useCase:'ของชำร่วย ขนม และชุดของขวัญทรงตั้ง',assembly:'ติดกาวลิ้นมุม 4 ด้าน ฝาบนพับสอดหน้าแนบสนิท',method:'corner-glue'},
 {slug:'ftb01-flat-transport-box',name:'FTB 01 · กล่องขนส่งทรงแบนฝาชน',family:'FTB 01',useCase:'ขนส่งงานพิมพ์ อุปกรณ์แบน และเสื้อผ้า',assembly:'ติดกาวตะเข็บ ลิ้นกันฝุ่นสอบเฉียงและปิดฝาชนสนิทด้วยเทป',method:'glue-and-tape'},
 {slug:'bottle-packaging-01',name:'Bottle Packaging 01 · กล่องขวดพร้อมห่วงล็อกคอ',family:'Bottle 01',useCase:'ขวดไวน์ เซรั่ม น้ำหอม และเครื่องดื่ม',assembly:'ติดกาวตะเข็บ ฝาเสียบสลับพร้อมแผ่นเจาะล็อกคอขวดด้านใน',method:'side-glue'},
 {slug:'patisserie-box-07',name:'Patisserie_box_07 · กล่องเค้กมีหูหิ้วฝาประกบ',family:'Patisserie 07',useCase:'เค้ก เบเกอรี่ และขนมอบพร้อมถือ',assembly:'ติดกาวตะเข็บ ปิดก้นฝาชน และประกบหูหิ้วเจาะช่องนิ้วด้านบน',method:'glue-and-tape'},
 {slug:'patisserie-box-08',name:'Patisserie_box_08_v1 · กล่องเบเกอรี่ก้นซีลมีหูหิ้ว',family:'Patisserie 08',useCase:'เค้กเนื้อแน่น ทาร์ต และขนมอบน้ำหนักมาก',assembly:'ติดกาวตะเข็บ ซีลก้นทับเต็ม 2 ชั้น และประกบหูหิ้วด้านบน',method:'glue-and-tape'},
 {slug:'patisserie-box-09',name:'Patisserie_box_09 · กล่องเค้กฐานชิ้นเดียวมีหูหิ้ว',family:'Patisserie 09',useCase:'เค้กปอนด์ ขนมครีม และชุดเบเกอรี่ไร้รอยต่อก้น',assembly:'ฐานชิ้นเดียวไร้รอยต่อ ติดกาวลิ้นมุม 4 ด้าน พร้อมหูหิ้วด้านบน',method:'corner-glue'},
 {slug:'pochette-souflets-01',name:'Pochette à Souflets 01 · ซองเอกสารขยายข้างฝาสอด',family:'Pochette 01',useCase:'แฟ้มแคตตาล็อก เอกสาร A4 และชุดพรีเซนเทชัน',assembly:'ติดกาวลิ้นสันขยายข้าง 4 มุม แล้วพับฝาสอดหน้าแนบสนิท',method:'corner-glue'},
 {slug:'counter-display-06-s2',name:'Counter_Display_06_S2 · ดิสเพลย์ขอบโค้งมีป้ายหลัง',family:'Display 06 S2',useCase:'วางโชว์สินค้าหน้าร้านพร้อมป้ายหัวด้านหลัง',assembly:'ติดกาวลิ้นมุม 4 ด้าน ผนังข้างโค้งลาดและป้ายหลังเอียงโชว์แบรนด์',method:'corner-glue'},
] as const;
export type PortfolioSummary={selection:'core'|'development';name:string;useCase:string;assembly:string;reason:string;physical:'not-verified'};
export function portfolioFor(slug:string):PortfolioSummary{
 const core=CORE_PORTFOLIO.find(t=>t.slug===slug);
 if(core)return {selection:'core',name:core.name,useCase:core.useCase,assembly:core.assembly,reason:'ชุดนำร่องที่ตรวจรูปทรง ความหนา และคู่ประกบด้วยซอฟต์แวร์ ต้องทดลองกระดาษจริง',physical:'not-verified'};
 const reason=/auto-lock|snap-lock|f2060/.test(slug)?'กลไกล็อกยังไม่ผ่านการตรวจรับ'
  :/sleeve/.test(slug)?'ปลอกเปิดหัวท้าย เก็บสำหรับงานเดิมและการพัฒนาชุดประกอบ'
  :/triangle|hexagon|octagon/.test(slug)?'รูปทรงศึกษา ต้องตรวจรอยต่อและวิธียึดก่อนเข้าคลังหลัก'
  :/patisserie/.test(slug)?'แบบดัดแปลงจากตระกูลอ้างอิง ยังไม่ยืนยันตรงตามรหัสต้นทาง'
  :'รอการตรวจรับตามเกณฑ์ชุดใหม่ ยังคงเปิดงานและดูข้อจำกัดได้';
 return {selection:'development',name:'',useCase:'แบบพัฒนาและงานเดิม',assembly:'ตรวจวิธีประกอบในรายละเอียดแบบ',reason,physical:'not-verified'};
}
