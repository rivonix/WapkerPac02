import type { OpenPackDefinition } from '@/packages/packaging-format/src';
import { activePrintFinishMasks,printFinishRenderingIssue } from '@/packages/packaging-format/src/finishes';

export type FinishPreviewStatus={state:'loading'|'ready'|'error'|'unsupported'|'inspection';message?:string};

export function FinishMaskNotice({ definition,renderer='basic',status }: { definition: OpenPackDefinition;renderer?:'solid'|'basic';status?:FinishPreviewStatus }) {
  const count = activePrintFinishMasks(definition).length;
  if(!count)return null;
  const issue=printFinishRenderingIssue(definition,renderer);
  const text=issue?'ภาพนี้แสดงกระดาษและ artwork เท่านั้น · เปิด Solid 3D และใช้เฉพาะ Spot UV/ฟอยล์เพื่อส่งออกภาพ · ปั๊มนูน/จมยังไม่รองรับ':status?.state==='error'?`โหลดหรือสร้างผิวไม่สำเร็จ: ${status.message} · ระงับการส่งออกภาพ กรุณาตรวจไฟล์ mask/artwork แล้วโหลดใหม่`:status?.state==='inspection'?status.message:status?.state==='ready'?'Spot UV/ฟอยล์แสดงบน Solid 3D แล้ว · PNG/JPG/วิดีโอใช้ผิวเดียวกับพรีวิว':'กำลังเตรียมผิว Spot UV/ฟอยล์ กรุณารอก่อนส่งออกภาพ';
  return <p className="finish-mask-notice" role={status?.state==='error'?'alert':'status'} data-testid="finish-mask-notice">Print-Finish Masks {count} รายการ · {text} · GLB/SVG proof ยังไม่รองรับ finish · บันทึก OPD เก็บข้อมูลได้ · ไม่มีผิวนูนหรือร่องจริง</p>;
}
