'use client';
import { useState } from 'react';
import type { OpenPackDefinition, SegmentSemantic } from '@/packages/packaging-format/src';
import { useModelReadiness } from './use-model-readiness';
import { productionPreflightFingerprint } from '@/packages/export/src/preflight';
import { serializePrototypeSvg } from '@/packages/export/src/svg';
import { definitionBounds } from '@/packages/dieline/src/rsc';
import { productionLayers, serializeDxf, serializeDielinePdf } from '@/packages/export/src/production';
export function ProductionExport({ definition, format, filename, onClose }: { definition:OpenPackDefinition; format:'pdf'|'dxf'|'svg'; filename:string; onClose:()=>void }) {
  const [layers,setLayers]=useState<SegmentSemantic[]>([...productionLayers]);const [acknowledgedSource,setAcknowledgedSource]=useState('');const [error,setError]=useState('');
  const source=productionPreflightFingerprint(definition,format,layers);const ack=acknowledgedSource===source;
  const {audit,assembly,summary}=useModelReadiness(definition);const issues=audit.issues;const blocked=!summary.canExportPrototype;const bounds=definitionBounds(definition);
  const exportFile=()=>{
    try {
      if(!ack)throw Error('Acknowledge the current prototype before export');
      const content=format==='pdf'?serializeDielinePdf(definition,layers):format==='svg'?serializePrototypeSvg(definition):serializeDxf(definition,layers);
      const url=URL.createObjectURL(new Blob([content],{type:format==='pdf'?'application/pdf':format==='svg'?'image/svg+xml':'application/dxf'}));const a=document.createElement('a');a.href=url;a.download=`${filename}-1to1.${format}`;a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);onClose();
    }catch(cause){setError(cause instanceof Error?cause.message:'Export failed');}
  };
  return <aside className="project-history production-preflight" aria-label="Production export preflight"><header><h2>ตรวจไฟล์ก่อนส่งออก</h2><button onClick={onClose} aria-label="Close export preflight">×</button></header><p>{format.toUpperCase()} · 1:1 · millimeters · Prototype only</p><div className="collection-caution"><b>{assembly.label}</b><ul>{assembly.notes.map(note=><li key={note}>{note}</li>)}</ul><p>ยังไม่รับรองการผลิตจริง ผลผ่านของรูปทรงไม่ใช่ผลผ่านของกลไกล็อก</p></div><p>แผ่นคลี่ {bounds.width.toFixed(2)} × {bounds.height.toFixed(2)} mm<br/>L/W/H อ้างอิงแนวพับ ไม่ใช่ขนาดภายในที่รับรอง</p><fieldset disabled={format==='svg'}><legend>Production layers{format==='svg'?' · SVG includes all layers':''}</legend>{productionLayers.map(layer=><label key={layer}><input type="checkbox" checked={layers.includes(layer)} onChange={e=>setLayers(current=>e.target.checked?[...current,layer]:current.filter(l=>l!==layer))}/>{layer} ({definition.lineGroups[layer].length})</label>)}</fieldset><p>{issues.length?`${issues.length} geometry issues`:'ผ่านการตรวจเส้นซ้ำ พื้นที่แผง และแกนพับพื้นฐาน'}</p>{issues.map(issue=><p key={issue.id}>{issue.severity}: {issue.message}</p>)}{audit.findings.map((finding,index)=><p key={index} role="alert">{finding.code}: {finding.message}</p>)}{blocked?<p role="alert">ยังส่งออกเพื่อตัดไม่ได้ กรุณาแก้จุดที่พบหรือปรับขนาดแล้วตรวจใหม่</p>:null}<p>ไฟล์นี้มีเฉพาะโครงสร้าง ไม่รวมลายพิมพ์หรือการตรวจสีพิมพ์ {format==='pdf'?'มีไม้บรรทัดตรวจสเกล พิมพ์ Actual Size ห้าม Fit to page':'แยก LINE ตามเลเยอร์ หน่วย mm และกลับแกน Y เป็นพิกัด CAD'}</p><label className="preflight-ack"><input type="checkbox" checked={ack} onChange={e=>setAcknowledgedSource(e.target.checked?source:'')}/>ฉันจะตรวจสเกลและทดลองตัดพับกับวัสดุจริงก่อนผลิต</label><p role="alert">{error}</p><button className="button-primary" disabled={blocked||!ack||!layers.some(layer=>definition.lineGroups[layer].length)} onClick={exportFile}>Download {format.toUpperCase()}</button></aside>;
}
