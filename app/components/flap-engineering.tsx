'use client';
import {useMemo,useState} from 'react';
import type {OpenPackDefinition} from '@/packages/packaging-format/src';
import {analyzeFlaps} from '@/packages/geometry/src/flap-engineering';
import {modelReadinessFingerprint} from '@/packages/geometry/src/model-readiness';
const mm=(n:number|null)=>n===null||!Number.isFinite(n)?'—':n.toLocaleString('en-US',{maximumFractionDigits:2});
export function FlapEngineering({definition}:{definition:OpenPackDefinition}){
  const [open,setOpen]=useState(false);
  return <details className="advanced-disclosure flap-disclosure" onToggle={e=>setOpen(e.currentTarget.open)}><summary>ระยะและพื้นที่ลิ้น · คู่ประกบ</summary>{open?<FlapDetails definition={definition}/>:null}</details>;
}
function FlapDetails({definition}:{definition:OpenPackDefinition}){
  const signature=modelReadinessFingerprint(definition);
  // Camera, fold slider and appearance never change a full-fold structural report.
  const report=useMemo(()=>analyzeFlaps(definition),[signature]);
  return <section className="flap-engineering" data-testid="flap-engineering" data-physical-verified="false">
    <p>คำนวณจากรูปตัดจริงของแบบปัจจุบัน · ความหนา {mm(report.caliperMm)} mm · พื้นที่หักช่องเจาะแล้ว เส้นโค้งใช้ polygon เดียวกับ 3D</p>
    <p className="flap-caution">คู่ประกบเป็นเจตนาของต้นแบบ + พื้นที่ฉายซ้อนเมื่อพับ ไม่ใช่การยืนยันติดกาว ลิ้นอยู่ด้านใน หรือแรงล็อก ต้องทดลองกระดาษจริง</p>
    {!report.flaps.length?<p>ต้นทางยังไม่มีข้อมูลบทบาทลิ้นที่ยืนยันได้ จึงไม่เดาคู่กาว/คู่ล็อกจากภาพ</p>:report.flaps.map(f=>{
      const receiver=definition.panels.find(p=>p.id===f.pair?.receiverPanelId);
      return <article key={f.panelId} data-panel-id={f.panelId}><h3>{f.label}</h3><small>{f.panelId}</small>
        <dl><div><dt>พื้นที่สุทธิ</dt><dd data-field="area">{mm(f.areaMm2)} mm²</dd></div><div><dt>แนวพับ × ระยะยื่น</dt><dd>{mm(f.hingeSpanMm)} × {mm(f.reachMm)} mm</dd></div><div><dt>หลบมุมปลายอย่างน้อย</dt><dd>{mm(f.freeEdgeInsetMm)} mm</dd></div></dl>
        {f.pair?<><p className="flap-pair">{f.pair.purpose==='glue'?'ปะกาวกับ':'สอดตามผนัง'}: <b>{receiver?.label??f.pair.receiverPanelId}</b><br/><small>{f.pair.receiverPanelId}</small></p><dl><div><dt>พื้นที่ฉายซ้อน</dt><dd>{mm(f.pair.overlapMm2)} mm²</dd></div><div><dt>สัดส่วนซ้อน / ลิ้น</dt><dd>{f.pair.coverage===null?'—':mm(f.pair.coverage*100)+'%'}</dd></div><div><dt>ระยะระนาบกลาง</dt><dd>{mm(f.pair.planeGapMm)} mm</dd></div></dl><p>{f.pair.status==='projected-overlap'?'พบพื้นที่ซ้อนทางเรขาคณิต · ยังไม่ยืนยันกระดาษจริง':'⚠ ต้องตรวจคู่ประกบ: '+f.pair.status}</p></>:<p>ยังไม่ได้กำหนดคู่ประกบ · ไม่สมมติว่าเป็นลิ้นล็อก</p>}
      </article>;
    })}
    <details><summary>ข้อจำกัดและจุดที่ต้องตรวจ</summary><ul>{report.warnings.map((w,i)=><li key={i}>{w}</li>)}</ul></details>
    <button className="assembly-guide-download" onClick={()=>{
      const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='wapkerpac-flap-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }}>ดาวน์โหลดรายงานลิ้น JSON</button>
  </section>;
}
