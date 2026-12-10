'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { SAMPLE_FAMILIES, SAMPLE_CASES, buildSampleKit, sampleKitZip, type SampleCase } from '@/packages/export/src/sample-kit';
import { templateById, STUDIO_TEMPLATES } from '@/packages/templates';
import { NumericInput } from './numeric-input';
import {assessModelReadiness} from '@/packages/geometry/src/model-readiness';
export function SampleKitWorkspace() {
  const [ready, setReady] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setReady(true), 0); return () => clearTimeout(timer); }, []);
  const [calipers, setCalipers] = useState<Record<string, number>>({}), [caseId, setCase] = useState<SampleCase>('nominal');
  const [ack, setAck] = useState(false), [busy, setBusy] = useState(''), [error, setError] = useState('');
  const reviews=useMemo(()=>Object.fromEntries(SAMPLE_FAMILIES.map(f=>{
    const t=templateById(f.templateId)!,scale=SAMPLE_CASES.find(c=>c.id===caseId)!.scale,p=t.defaultParameters;
    try{const r=assessModelReadiness(t.generate!({...p,length:p.length*scale,width:p.width*scale,height:p.height*scale,boardThickness:calipers[f.templateId]??p.boardThickness}));return [f.templateId,{allowed:r.summary.canExportPrototype&&!r.assembly.simplifiedClosure,codes:[...new Set([...r.audit.issues,...r.audit.findings].map(i=>i.code))]}];}
    catch{return [f.templateId,{allowed:false,codes:['INVALID_SAMPLE_INPUT']}];}
  })),[calipers,caseId]);
  const download = async (templateId: string) => {
    if (!ack || busy) return; setBusy(templateId); setError('');
    try {
      const t = templateById(templateId)!, files = await buildSampleKit(templateId, caseId, calipers[templateId] ?? t.defaultParameters.boardThickness);
      const zip = sampleKitZip(files), url = URL.createObjectURL(new Blob([zip], { type: 'application/zip' }));
      const a = document.createElement('a'); a.href = url; a.download = `wapkerpac-sample-${t.slug}-${caseId}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { setError(e instanceof Error ? e.message : 'สร้างชุดทดลองไม่ได้'); } finally { setBusy(''); }
  };
  return <div data-testid="sample-kit-workspace" data-ready={ready}>
    <aside className="sample-kit-status"><b>{STUDIO_TEMPLATES.length} ตระกูลนำร่องสำหรับทดลองกระดาษจริง</b><p>ผลซอฟต์แวร์ไม่เท่ากับผลประกอบจริง Auto-lock/Snap-lock และถาดล็อกมุมยังไม่ผ่านการตรวจรับ ชุด Mailer/Tray นี้ใช้กาวมุมตามคำแนะนำ</p></aside>
    <label className="select-field"><span>ขนาดทดลอง</span><select aria-label="Sample size case" value={caseId} disabled={!ready || !!busy} onChange={e => setCase(e.target.value as SampleCase)}>{SAMPLE_CASES.map(c => <option key={c.id} value={c.id}>{c.id} · {c.scale * 100}% ของค่าตั้งต้น</option>)}</select></label>
    <label className="preflight-ack"><input type="checkbox" checked={ack} disabled={!ready || !!busy} onChange={e => setAck(e.target.checked)}/>เข้าใจว่าเป็นต้นแบบ ต้องตรวจเส้น CUT/CREASE วัด gauge ทั้ง X/Y และทดลองตัดพับ ไม่ใช่ใบรับรองพร้อมผลิต</label>
    <div className="sample-kit-grid">{SAMPLE_FAMILIES.map(f => { const t = templateById(f.templateId)!, p = t.parameterDefinitions.find(p => p.key === 'boardThickness')!,review=reviews[f.templateId]; return <section key={f.templateId} className="sample-kit-card" data-testid={'sample-kit-'+t.slug}>
      <span className="kicker">ยังไม่ทดลองกระดาษจริง</span><h2>{f.label}</h2><p>{f.method}</p><p><b>ตรวจ:</b> {f.check}</p>
      <NumericInput label="ความหนากระดาษ · ค่าป้อน" ariaLabel={'Sample caliper ' + t.slug} value={calipers[f.templateId] ?? t.defaultParameters.boardThickness} min={p.min} max={p.max} step={p.step} disabled={!ready || !!busy} onCommit={n => setCalipers(current => ({ ...current, [f.templateId]: n }))}/>
      {!review.allowed?<p role="alert">ยังออกชุดตัดไม่ได้: {review.codes.join(', ')} ต้องแก้แบบก่อน ไม่ใช่กดยืนยันข้ามข้อผิดพลาด</p>:null}
      <button className="button-primary" disabled={!ready || !ack || !!busy || !review.allowed} onClick={() => void download(f.templateId)}>{busy === f.templateId ? 'กำลังตรวจรูปทรง…' : 'ดาวน์โหลดชุดทดลอง ZIP'}</button><Link className="button-outline" href={'/library/' + t.slug}>ดูรูปทรง 3D ↗</Link>
    </section>; })}</div>
    {error ? <p role="alert" className="form-error">{error}</p> : null}
    <p>ZIP 9 ไฟล์: SVG/DXF/PDF โครงสร้าง, OPD, gauge 100 mm, วิธีประกอบ, README, รายงานพื้นที่ลิ้น/คู่ประกบ และ sample-record.json ผูกกับ SHA-256 ของโครงสร้าง · ต้องกรอกผลวัดและภาพของลิ้นแต่ละชิ้นหลังทดลองจริง การแก้ขนาดหรือกระดาษต้องทดลองใหม่</p>
  </div>;
}
