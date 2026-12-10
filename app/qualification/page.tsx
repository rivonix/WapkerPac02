import { AppHeader } from '@/app/components/app-header';
import { SampleKitWorkspace } from '@/app/components/sample-kit-workspace';
export const metadata = { title: 'ชุดทดลองตัดพับ 19 ตระกูล | WapkerPac' };
export default function QualificationPage() { return <><AppHeader active="tools"/><main className="sample-kit-page"><h1>ทดลองตัดพับจริง 19 ตระกูล ก่อนขึ้นงานผลิต</h1><p>ครบ 19 ตระกูลพร้อมใช้งาน × 3 ขนาดสุ่ม · ดาวน์โหลดเวกเตอร์ 1:1 พร้อม OPD วิธีประกอบ และแบบบันทึกผล ไม่มีตัวอย่างใดผ่านการทดสอบกระดาษจริงโดยอัตโนมัติ</p><SampleKitWorkspace/></main></>; }
