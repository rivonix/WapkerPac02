import type {OpenPackDefinition} from '../../packaging-format/src';

/** Evidence of implemented features, deliberately separate from collision/geometry checks. */
export function assemblyAssessment(definition:OpenPackDefinition) {
  const generator=String(definition.metadata.generator??'');
  const notes:string[]=[];
  if(generator==='wapkerpac-preglued-octagon-study-v1')notes.push('ต้นแบบถาดแปดเหลี่ยมมุมพับหลายแผง: ทากาวเฉพาะหู E ทั้ง 8 จุดก่อนพับโรงงาน จากนั้นพับถึง 35% เพื่อกดหูแต่ละจุดเข้าผนังยาว R คู่ที่ระบุ รอแห้งขณะพับแบนก่อนกาง ใช้แกนบนผิวกระดาษและระยะหลบมุมตามความหนา ยังไม่รับรองรัศมีรอยพับ เครื่องมือ กาวจริง หรือกำลังรับน้ำหนัก');
  if(generator.startsWith('openpack-slotted-neutral-'))notes.push(/-(0201|0204)-/.test(generator)?'รุ่นแนวพับสมมาตร 2 ระดับ (ฝาใน 2+4 และฝานอกชนสนิท 1+3): พับลิ้นปะจากผนัง 4 เข้าด้านในผนัง 1 ติดกาวหลังตั้งตัวกล่อง แล้วปิดฝาในพร้อมกันก่อนปิดฝานอกประกบชนสนิท และยึดด้วยเทป ไม่ใช่ฝาล็อกตัวเอง ต้องทดลองกระดาษและเครื่องมือจริง':'รุ่นแนวพับเหลื่อมระดับ 4 ชั้น: พับลิ้นปะจากผนัง 4 เข้าด้านในผนัง 1 ติดกาวหลังตั้งตัวกล่อง แล้วปิดฝาล่าง/บน 2 → 4 → 1 → 3 และยึดด้วยเทป ไม่ใช่ฝาล็อกตัวเองหรือกลไกกางหลอดติดกาวสำเร็จรูป ต้องทดลองกระดาษและเครื่องมือจริง');
  if(generator.includes('studio-prism-'))notes.push('ติดกาวลิ้นตะเข็บด้านข้าง และใช้เทปยึดขอบฝาหัวท้าย ยังไม่มีลิ้นรองกาวรอบฝาหรือกลไกฝาล็อกตัวเอง');
  if(generator.includes('studio-book-wrap')||generator.includes('studio-double-door'))notes.push('ติดเทปตามตะเข็บมุมและแนวปิดฝา ตามวิธีประกอบของโครงสร้างนี้');
  if(generator.includes('rectangular-window-v1'))notes.push('หน้าต่างเป็นช่องตัดจริง: ติดฟิล์มใสแยกหากต้องการปิดช่อง ไม่มีฟิล์มจำลองในโมเดล ตรวจการชนแบบครอบทั้งแผงอย่างอนุรักษนิยม');
  if(/studio-(hexagon|triangle)-tray/.test(generator))notes.push('ติดเทปตามรอยต่อมุมตั้งของถาด ไม่มีลิ้นกาวมุม ไม่ใช่ถาดล็อกตัวเองหรือถาดติดกาวพับแบน');
  const lock=/auto-lock|snap-lock/.test(generator);
  const scoredSnap=generator==='openpack-scored-snap-lock-v1'&&definition.id==='template:snap-lock:v2';
  const incompleteLock=lock&&!scoredSnap;
  const tuck=/straight-tuck|reverse-tuck/.test(generator);
  const tongueFor=(end:string)=>definition.hinges.find(h=>h.childPanelId===`panel:tuck:${end}`&&h.insertion&&definition.hinges.some(l=>l.id===h.insertion!.lidHingeId&&l.childPanelId===h.parentPanelId&&l.targetAngle===90)&&h.targetAngle===90);
  const articulated=Boolean(tongueFor('top')&&(!tuck||tongueFor('bottom')));
  if(incompleteLock)notes.push('กลไกล็อกก้นยังไม่จำลองครบ: เส้น score ไม่ได้แบ่งแผงย่อยหรือกำหนดการพับ/ติดกาวสำหรับล็อกจริง');
  if(scoredSnap)notes.push('ก้นรุ่นคอพับสองแนว: ตั้งผนัง → ลิ้นข้าง → ฝารับบาก → พับคอและลิ้นค้าง → ปิดฝาหลักให้ลิ้นอยู่ใต้ฝารับ ตรวจ underlap และการชนแบบมีความหนาแยกแล้ว ยังไม่ยืนยันแรงขัด ความยืดหยุ่นหรือเครื่องมือกดรอยพับที่อยู่ใกล้กัน');
  if((tuck||lock)&&!articulated)notes.push('ฝาเป็นแผงพับแบบย่อ ยังไม่มีลิ้นสอดแยกพร้อมแกนพับ จึงไม่ยืนยันการปิดแบบ tuck');
  if(articulated)notes.push('แยกฝาและลิ้นสอดพร้อมแกนพับแล้ว: พรีวิวเป็น rigid insertion ไม่จำลองความยืดหยุ่น แรงเสียดทาน หรือการล็อกจริง');
  if(/reverse-tuck/.test(generator)&&!definition.hinges.some(h=>h.childPanelId==='panel:bottom:3'&&h.parentPanelId==='panel:body:3'))notes.push('ฝาล่างยังใช้ตำแหน่ง/ความลึกแบบเดียวกับ Straight tuck จึงยังไม่ยืนยันรูปแบบ reverse จริง');
  if(tuck||lock)notes.push('ติดกาวตะเข็บด้านข้าง แล้วทดสอบลิ้นกับความหนากระดาษจริงก่อนผลิต');
  if(definition.id.startsWith('template:packlib:'))notes.push('แบบดัดแปลงตามตระกูลในคลัง ไม่ใช่เส้นต้นฉบับหรือการรับรองตรงตามรหัสมาตรฐาน');
  if(definition.id.includes('octagon-tray'))notes.push('ถาดรุ่นนี้ต้องติดเทปที่มุม ไม่มีลิ้นกาวหรือรอยพับมุมสำหรับติดกาวล่วงหน้าและพับแบน รุ่นติดกาวพับแบนต้องออกแบบและตรวจกลไกใหม่แยกจากไดคัทนี้');
  else if(definition.category==='tray'&&definition.panels.some(p=>p.id.includes('tab:')))notes.push('ต้องทดลองติดกาว/ยึดลิ้นมุมตามวัสดุจริง');
  if(definition.category==='corrugated-box')notes.push('ต้องติดกาวรอยต่อด้านข้างและยึดฝาด้วยเทป/กาวตามการประกอบจริง');
  if(definition.category==='sleeve')notes.push('ปลอกเปิดหัวท้าย ต้องติดกาวรอยต่อ ไม่ใช่กล่องปิด');
  return {productionCertified:false as const,simplifiedClosure:incompleteLock||(tuck&&!articulated),label:scoredSnap?'คอขัดแยกแล้ว · ต้องทดลองล็อก':incompleteLock?'กลไกล็อกยังไม่ครบ':tuck?(articulated?'ลิ้นแยกแล้ว · ต้องทดลองประกอบ':'ลิ้นสอดยังไม่ครบ'):'ต้องทดลองประกอบ',notes};
}
