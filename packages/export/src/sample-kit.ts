import { generateTemplate, templateById } from '../../templates/index.ts';
import { assessModelReadiness, modelReadinessFingerprint } from '../../geometry/src/model-readiness.ts';
import { serializeDxf, serializeDielinePdf } from './production.ts';
import { serializePrototypeSvg } from './svg.ts';
import { serializeAssemblyGuide } from './assembly-guide.ts';
import { analyzeFlaps } from '../../geometry/src/flap-engineering.ts';

const LEGACY_SAMPLE_FAMILIES = [
  { templateId: 'template:rsc:v3', label: 'RSC · กล่องขนส่ง', method: 'พับลิ้นปะล่วงหน้า ตั้งตัวกล่อง แล้วติดกาวลิ้นคืนด้านในเข้าผนัง 1 ปิดฝาล่าง 2 → 4 → 1 → 3 แล้วปิดฝาบนตามลำดับเดียวกันและยึดด้วยเทป', check: 'วัดแนวพับเหลื่อมระดับ ช่องว่าง/ชั้นฝาจริง ตรวจพื้นที่กาว ตะเข็บ และแรงรับน้ำหนัก' },
  { templateId: 'template:mailer:v1', label: 'Mailer · กล่องฝาหูช้าง', method: 'ตั้งผนัง พับลิ้นมุมไว้ด้านใน ยึดตามต้นแบบ แล้วปิดฝาและลิ้นหน้า', check: 'ตรวจลิ้นมุมไม่ปลิ้นออกนอกผนัง ฝาไม่ค้าง และไม่ฝืนวัสดุเมื่อปิด' },
  { templateId: 'template:straight-tuck:v1', label: 'Tuck end · กล่องฝาเสียบ', method: 'ติดกาวตะเข็บ ตั้งตัวกล่อง ปิดล่างก่อนบน พับลิ้นกันฝุ่นและสอดลิ้นฝาไว้ด้านใน', check: 'วัดระยะสอดและช่องเผื่อ ลิ้นต้องอยู่ด้านในและเปิดปิดซ้ำโดยไม่ฉีก ไม่ใช่ก้นล็อก' },
  { templateId: 'template:tray:v1', label: 'Tray · ถาดเปิด', method: 'ตั้งผนังสี่ด้าน พับลิ้นมุมเข้าด้านในแล้วติดกาว/ยึดตามต้นแบบ ปากถาดคงเปิด', check: 'ตรวจมุมฉาก ลิ้นกาวไม่ล้ำพื้นที่ใช้งาน และก้นถาดไม่บิด' },
  { templateId: 'template:sleeve:v1', label: 'Sleeve · ปลอกสวม', method: 'พับผนังตามรอยพับ ติดกาวตะเข็บ ปลายทั้งสองคงเปิด ทดลองกับสินค้าจริง', check: 'ตรวจขนาดช่องสวมและแรงเสียดทานโดยวัดจากชิ้นงาน ไม่ถือว่าปลายเปิดเป็นข้อผิดพลาด' },
] as const;
export const SAMPLE_FAMILIES=[
 {...LEGACY_SAMPLE_FAMILIES[0]},
 {...LEGACY_SAMPLE_FAMILIES[1],templateId:'template:mailer:v2',label:'Mailer — กล่องจัดส่งฝาสอดติดกาวมุม',method:'พับลิ้นมุมก่อน ตั้งผนังสั้น แล้วตั้งผนังหน้า/หลังและติดกาวลิ้นทั้งสี่เข้าด้านใน ปิดฝาหลังรอกาวแห้ง ไม่ใช่กล่องหูช้างล็อกโดยไม่ใช้กาว'},
 {...LEGACY_SAMPLE_FAMILIES[2],templateId:'template:straight-tuck:v2',label:'Straight tuck — กล่องฝาเสียบตรง'},
 {...LEGACY_SAMPLE_FAMILIES[2],templateId:'template:reverse-tuck:v2',label:'Reverse tuck — กล่องฝาเสียบสลับ',check:'ตรวจฝาล่างอยู่ผนังตรงข้ามกับฝาบน ลิ้นไม่ชนตะเข็บกาวหรือฝุ่น และวัดระยะสอดจริง'},
 {...LEGACY_SAMPLE_FAMILIES[3],templateId:'template:tray:v2',label:'Tray — ถาดติดกาวมุม',method:'พับลิ้นมุม ตั้งผนังสั้น แล้วยึดลิ้นกาวทั้งสี่กับผนังหน้า/หลังด้านใน ปากถาดเปิด ไม่ใช่ถาดล็อกหรือถาดติดกาวพับแบน'},
 {templateId:'template:studio:book-wrap:v2',label:'Book wrap — กล่องห่อหนังสือ',method:'ตั้งผนังและยึดตะเข็บมุมด้วยเทป ปิดฝา สอดลิ้นด้านใน แล้วยึดฝาด้วยเทปก่อนจัดส่ง',check:'วัดความหนาหนังสือจริง ตรวจระยะฝาและพื้นที่มุมที่ใช้เทป ไม่มีลิ้นกาวมุมหรือกลไกล็อกตัวเอง'},
 {templateId:'template:sleeve:v2',label:'Sleeve — ปลอกสวมกล่องปรับระยะความหนา',method:'พับลิ้นกาวคืนด้านในก่อน ตั้งผนังทั้งสี่ด้าน แล้วติดกาวตะเข็บเข้าด้านในผนัง 1 ปลายทั้งสองคงเปิด',check:'วัดขนาดช่องสวมเทียบกับถาดหรือสินค้าจริง ตรวจแรงเสียดทานขณะสวมเข้า-ออกและความเรียบของตะเข็บด้านใน'},
 {templateId:'template:studio:window-tuck-carton:v2',label:'Window tuck — กล่องฝาเสียบเจาะหน้าต่าง',method:'ติดกาวตะเข็บข้าง (ติดฟิล์มใสด้านในก่อนหากต้องการ) ตั้งตัวกล่อง ปิดล่างก่อนบน พับลิ้นกันฝุ่นและสอดลิ้นฝาด้านใน',check:'ตรวจความแข็งแรงของกรอบหน้าต่างและระยะห่างจากแนวพับ ทดลองสอดลิ้นบน-ล่างไม่ให้ชนขอบหน้าต่าง'},
 {templateId:'template:studio:counter-display-tray:v2',label:'Display tray — ถาดโชว์สินค้าหน้าเคาน์เตอร์',method:'พับลิ้นกาวมุมทั้ง 4 ด้าน ตั้งผนังข้างทรงลาด แล้วยึดติดกาวเข้าด้านในผนังหลังและขอบหน้าต่ำ',check:'ตรวจความมั่นคงเมื่อวางสินค้าจริง มุมฉากของผนังหลังสูง และระยะพับของผนังข้างไม่เบียดผนังหน้า/หลัง'},
 {templateId:'template:studio:double-door-mailer:v2',label:'Double-door — กล่องจัดส่งเปิดฝาคู่',method:'พับลิ้นกาวมุม 4 ด้าน ตั้งผนังซ้าย/ขวาแล้วยึดกาวกับผนังหน้า/หลัง ปิดฝาคู่ซ้าย-ขวาให้ชนสนิทกลางกล่องและยึดด้วยเทปหรือสติกเกอร์ซีล',check:'ตรวจแนวชนกลางของฝาซ้าย-ขวาไม่เกยหรือห่างเกินไป และตรวจความแข็งแรงของมุมกาวทั้งสี่'},
 {templateId:'template:packlib:fefco-0203:v2',label:'FEFCO 0203 — กล่องพัสดุฝาทับเต็ม',method:'พับลิ้นกาวคืนด้านใน ตั้งตัวกล่องและติดกาวตะเข็บข้าง ปิดฝาใน 2 → 4 แล้วซ้อนฝานอกเต็มความกว้าง 1 → 3 ทั้งล่างและบน ยึดด้วยเทป',check:'วัดแนวพับเหลื่อมระดับของฝาทับเต็ม ตรวจความแนบสนิทของชั้นซ้อนสองชั้นและความแข็งแรงรับแรงกดทับ'},
 {templateId:'template:packlib-core:sp01:v2',label:'SP 01 — กล่องของขวัญฝาสอดทรงสูง',method:'พับลิ้นกาวมุมทั้ง 4 ด้านก่อน ตั้งผนังข้างแล้วติดกาวเข้าด้านในผนังหน้า/หลัง ปิดฝาบนและสอดลิ้นหน้าให้แนบสนิท',check:'ตรวจมุมฉากของทรงสูง ระยะหลบระหว่างลิ้นหน้ากับลิ้นกาวมุม และความเรียบสนิทของฝาบน'},
 {templateId:'template:packlib-core:ftb01:v2',label:'FTB 01 — กล่องขนส่งทรงแบนฝาชน',method:'พับลิ้นกาวคืนด้านในและติดกาวตะเข็บข้าง พับลิ้นกันฝุ่นสอบเฉียง 2 → 4 แล้วปิดฝานอกชนสนิท 1 → 3 ทั้งล่างและบน ยึดด้วยเทป',check:'วัดแนวพับสมมาตร 2 ระดับ ตรวจรอยชนกลางฝาไม่เกยไม่ห่าง และความแน่นของลิ้นกันฝุ่นทรงแบน'},
 {templateId:'template:packlib-core:bottle-01:v2',label:'Bottle Packaging 01 — กล่องขวดพร้อมห่วงล็อกคอ',method:'ติดกาวตะเข็บข้าง ปิดฝาเสียบล่างก่อน จากนั้นพับลิ้นรองด้านบน พับแผ่นเจาะล็อกคอขวดลงด้านใน แล้วปิดฝาเสียบด้านบน',check:'ทดลองใส่ขวดจริงเพื่อตรวจช่องล็อกคอขวด ความแข็งแรงของก้นฝาเสียบสลับ และระยะหลบลิ้นสอดไม่ชนห่วงล็อกคอ'},
 {templateId:'template:packlib-core:patisserie-07:v2',label:'Patisserie_box_07 — กล่องเค้กมีหูหิ้วฝาประกบ',method:'ติดกาวตะเข็บข้าง ปิดก้นฝาชน 2 → 4 → 1 → 3 ยึดเทปด้านล่าง จากนั้นพับลิ้นกันฝุ่นบน พับหูหิ้วออกแล้วประกบฝาบนให้หูหิ้วตั้งประกบกัน',check:'ตรวจความแนบสนิทของหูหิ้วสองชั้นที่กลางกล่อง ช่องสอดนิ้วไม่ฉีกเมื่อรับน้ำหนักเค้ก และก้นกล่องปิดสนิท'},
 {templateId:'template:packlib-core:patisserie-08:v2',label:'Patisserie_box_08_v1 — กล่องเบเกอรี่ก้นซีลมีหูหิ้ว',method:'ติดกาวตะเข็บข้าง พับลิ้นก้น 2 → 4 ซ้อนฝาในแล้วทากาวซีลฝาก้นนอกเต็มพื้นที่ พับลิ้นบนและประกบหูหิ้วคู่ด้านบน',check:'ตรวจความแข็งแรงของก้นซีล 3 ชั้นเมื่อวางขนมหนัก และระยะประกบของหูหิ้วคู่ด้านบนให้แนบพอดี'},
 {templateId:'template:packlib-core:patisserie-09:v2',label:'Patisserie_box_09 — กล่องเค้กฐานชิ้นเดียวมีหูหิ้ว',method:'พับลิ้นกาวมุม 4 ด้าน ตั้งผนังซ้าย/ขวาแล้วยึดกาวกับผนังหน้า/หลัง พับปีกกันฝุ่นข้างและประกบฝาบนพร้อมหูหิ้วคู่กลางกล่อง',check:'ตรวจฐานชิ้นเดียวไร้รอยต่อด้านล่าง ความตั้งฉากของมุมกาว 4 ด้าน และแรงรับน้ำหนักของหูหิ้วคู่'},
 {templateId:'template:packlib-core:pochette-01:v2',label:'Pochette à Souflets 01 — ซองเอกสารขยายข้างฝาสอด',method:'พับลิ้นกาวสันขยายข้างทั้ง 4 มุมแล้วยึดกาวกับผนังหัว/ท้าย ปิดปกหน้าและสอดลิ้นหน้าเข้าด้านในสันล่าง',check:'ทดลองใส่เอกสาร A4 จริง ตรวจความหนาของสันขยายข้าง ระยะสอดของลิ้นปิดซอง และไม่เบียดลิ้นกาวมุม'},
 {templateId:'template:packlib-core:display-06-s2:v2',label:'Counter_Display_06_S2 — ดิสเพลย์ขอบโค้งมีป้ายหลัง',method:'พับลิ้นกาวมุม 4 ด้าน ตั้งผนังข้างขอบโค้งแล้วยึดกาวเข้าผนังหลังและขอบหน้าต่ำ จากนั้นพับป้ายหัวด้านหลังเอียง 12° เพื่อโชว์สินค้า',check:'ตรวจความโค้งเรียบของผนังข้าง ความมั่นคงของฐานเมื่อวางสินค้าเต็ม และองศาการตั้งของป้ายหัวด้านหลัง'},
] as const;
export const SAMPLE_CASES = [{ id: 'compact', scale: .75 }, { id: 'nominal', scale: 1 }, { id: 'large', scale: 1.25 }] as const;
export type SampleCase = typeof SAMPLE_CASES[number]['id'];
export type SampleFile = { name: string; content: string };

const gauge = '<svg xmlns="http://www.w3.org/2000/svg" width="120mm" height="120mm" viewBox="0 0 120 120"><title>100 mm X/Y gauge - proof only - not cutter geometry</title><rect x="10" y="10" width="100" height="100" fill="none" stroke="black" stroke-width="0.2"/><text x="12" y="7" font-size="4">100 mm X/Y - Actual Size - no Fit</text></svg>';

/** A reproducible test packet, NOT a certificate or an automatic library promotion. */
export async function buildSampleKit(templateId: string, caseId: SampleCase, boardThickness: number): Promise<SampleFile[]> {
  const family = SAMPLE_FAMILIES.find(f => f.templateId === templateId)??LEGACY_SAMPLE_FAMILIES.find(f=>f.templateId===templateId), sample = SAMPLE_CASES.find(c => c.id === caseId), t = templateById(templateId);
  if (!family || !sample || !t) throw Error('Choose a registered sample family and a known test size');
  const thickness = t.parameterDefinitions.find(p => p.key === 'boardThickness');
  if (!Number.isFinite(boardThickness) || !thickness || boardThickness < thickness.min || boardThickness > thickness.max) throw Error('Board thickness is outside this template range');
  const p = t.defaultParameters, scaled = { ...p, length: p.length * sample.scale, width: p.width * sample.scale, height: p.height * sample.scale, boardThickness };
  const d = generateTemplate(templateId, scaled), readiness = assessModelReadiness(d);
  if (!readiness.summary.canExportPrototype || readiness.assembly.simplifiedClosure) throw Error('Resolve geometry or incomplete mechanism findings before making a sample packet');
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(modelReadinessFingerprint(d)));
  const structureSha256 = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
  const flaps=analyzeFlaps(d);
  const record = {
    version: 2, templateId, generator: d.metadata.generator, caseId, units: 'mm', structureSha256,
    parameters: d.parameters, dimensionBasis: 'crease-reference', productionCertified: false,
    software: readiness.summary, physicalStatus: 'not-tested',
    reviewer: null, testedAt: null, board: { inputCaliperMm: boardThickness, measuredCaliperMm: null, grade: null, grainDirection: null },
    tooling: { cutter: null, creaseRule: null, creaseChannel: null, adhesive: null },
    acceptance: { agreedToleranceMm: null, requiredLoadKg: null, requiredOpenCloseCycles: null },
    measured: { gaugeXmm: null, gaugeYmm: null, internalLmm: null, internalWmm: null, internalHmm: null, externalLmm: null, externalWmm: null, externalHmm: null, insertionClearanceMm: null },
    checks: { cutContour: null, creaseAlignment: null, innerTabsInside: null, closureFit: null, seam: null, load: null },
    flapChecks: flaps.flaps.map(f=>({panelId:f.panelId,intendedReceiverPanelId:f.pair?.receiverPanelId??null,calculatedAreaMm2:f.areaMm2,calculatedReachMm:f.reachMm,calculatedOverlapUpperBoundMm2:f.pair?.overlapMm2??null,measuredReachMm:null,measuredEdgeClearanceMm:null,measuredInsertionMm:null,actualBondedAreaMm2:null,pairVerified:null,staysInside:null,lockEngages:null,openCloseCycles:null,evidenceFiles:[],verdict:null})),
    evidenceFiles: [], defects: [], verdict: null,
    note: 'Fill after actual cutting/folding; null means unverified, not pass. Changing geometry/board requires a new packet. No automatic certification.',
  };
  return [
    { name: 'README.txt', content: ['WapkerPac — ชุดทดลองตัดพับ / PROTOTYPE ONLY', family.label, `Case: ${caseId}. SHA-256 structure: ${structureSha256}`,
      `L ${scaled.length} × W ${scaled.width} × H ${scaled.height} mm = ระยะอ้างอิงรอยพับ ไม่ใช่ขนาดภายในรับรอง`,
      `Caliper input ${boardThickness} mm: ต้องวัดจริงและบันทึกก่อนตัด`,
      '1. ตกลง tolerance/น้ำหนัก/จำนวนรอบเปิดปิดกับผู้ผลิตก่อนทดสอบ ไม่มีค่า tolerance โรงงานที่ระบบสมมติให้',
      '2. พิมพ์ PDF และ gauge 1:1 / Actual Size ห้าม Fit to page วัด gauge ทั้ง X/Y ให้ได้ 100 mm ภายใน tolerance ที่ตกลง',
      '3. ตรวจ CUT/CREASE/SCORE แยกหน้าที่ ห้ามนำ gauge.svg เข้าเลเยอร์เครื่องตัด ห้ามตัด CREASE',
      '4. ทดลองแผ่นเปล่าก่อน ตามวิธีประกอบ: ' + family.method, '5. ตรวจเฉพาะตระกูล: ' + family.check,
      '6. ถ่ายภาพแผ่นคลี่ ลำดับพับ ด้านใน กล่องเสร็จ และภาพไม้บรรทัด บันทึกชื่อไฟล์/ผู้ตรวจ/วันที่ใน sample-record.json',
      '6a. ใช้ ID ลิ้น/แผงรับใน flap-report.json จับคู่กับ OPD วัดระยะยื่น/ช่องเผื่อ/ระยะสอดจริง ทำเครื่องหมายพื้นที่กาวที่สัมผัสจริง ห้ามถือพื้นที่ฉายซ้อนเป็นพื้นที่ติดกาวที่ยืนยันแล้ว กรอก flapChecks พร้อมภาพก่อน/หลังประกอบ',
      '7. ทดสอบ compact/nominal/large แยกกัน: เป็นจุดสุ่มเท่านั้น ไม่ใช่ขอบเขตการผลิตขั้นต่ำ/สูงสุดที่รับรอง',
      '8. ไม่ผ่านให้หยุดและบันทึก defect อย่าปรับสเกลไฟล์ตัดเพื่อกลบปัญหา ให้แก้ generator/caliper และสร้าง packet ใหม่',
      'Auto-lock/Snap-lock ไม่รวม: กลไกยังไม่ครบ ต้องมี DXF/SVG ต้นแบบพร้อมขนาดและหลักฐานการล็อกจริงก่อนพัฒนา',
      'SVG/DXF/PDF = โครงสร้างเท่านั้น ไม่มีลายพิมพ์หรือแยก UV/Foil; OPD เก็บโครงสร้างต้นฉบับ',
    ].join('\n') },
    { name: 'sample-record.json', content: JSON.stringify(record, null, 2) },
    { name: 'flap-report.json', content: JSON.stringify({...flaps,structureSha256},null,2) },
    { name: 'definition.opd.json', content: JSON.stringify(d, null, 2) },
    { name: 'dieline.svg', content: serializePrototypeSvg(d) },
    { name: 'dieline.dxf', content: serializeDxf(d) },
    { name: 'dieline.pdf', content: serializeDielinePdf(d) },
    { name: 'assembly.txt', content: serializeAssemblyGuide(d) },
    { name: 'gauge-proof-only.svg', content: gauge },
  ];
}

/** Small bounded ZIP-store writer; UTF-8 names, CRC32, no dependencies or compression. */
export function sampleKitZip(files: SampleFile[]): Uint8Array<ArrayBuffer> {
  if (!files.length || files.length > 64 || files.some(f => !/^[a-zA-Z0-9_.-]+$/.test(f.name)) || new Set(files.map(f => f.name)).size !== files.length) throw Error('Invalid sample packet files');
  const encoder = new TextEncoder(), entries = files.map(f => ({ name: encoder.encode(f.name), data: encoder.encode(f.content) }));
  if (entries.reduce((n, f) => n + f.data.length, 0) > 32 * 1024 * 1024) throw Error('Sample packet exceeds 32 MB');
  const chunks: Uint8Array[] = [], central: Uint8Array[] = []; let offset = 0;
  const header = (size: number) => { const bytes = new Uint8Array(size); return { bytes, view: new DataView(bytes.buffer) }; };
  for (const e of entries) {
    let crc = 0xffffffff; for (const byte of e.data) { crc ^= byte; for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0); } crc = (crc ^ 0xffffffff) >>> 0;
    const l = header(30); l.view.setUint32(0, 0x04034b50, true); l.view.setUint16(4, 20, true); l.view.setUint16(6, 0x800, true); l.view.setUint16(12, 33, true); l.view.setUint32(14, crc, true); l.view.setUint32(18, e.data.length, true); l.view.setUint32(22, e.data.length, true); l.view.setUint16(26, e.name.length, true);
    const c = header(46); c.view.setUint32(0, 0x02014b50, true); c.view.setUint16(4, 20, true); c.view.setUint16(6, 20, true); c.view.setUint16(8, 0x800, true); c.view.setUint16(14, 33, true); c.view.setUint32(16, crc, true); c.view.setUint32(20, e.data.length, true); c.view.setUint32(24, e.data.length, true); c.view.setUint16(28, e.name.length, true); c.view.setUint32(42, offset, true);
    chunks.push(l.bytes, e.name, e.data); central.push(c.bytes, e.name); offset += 30 + e.name.length + e.data.length;
  }
  const centralSize = central.reduce((n, c) => n + c.length, 0), end = header(22); end.view.setUint32(0, 0x06054b50, true); end.view.setUint16(8, files.length, true); end.view.setUint16(10, files.length, true); end.view.setUint32(12, centralSize, true); end.view.setUint32(16, offset, true);
  const result = new Uint8Array(offset + centralSize + 22); let cursor = 0;
  for (const chunk of [...chunks, ...central, end.bytes]) { result.set(chunk, cursor); cursor += chunk.length; } return result;
}
