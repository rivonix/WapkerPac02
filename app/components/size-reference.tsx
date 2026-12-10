'use client';
import { profileFor, type FacetedStyle } from '@/packages/templates/faceted';
import { useState } from 'react';
import { definitionBounds } from '@/packages/dieline/src/rsc';
import type { OpenPackDefinition } from '@/packages/packaging-format/src';
import {engineeredSlottedCode,slottedLayout} from '@/packages/dieline/src/slotted-layout';

/** Existing OPD dimensions are crease-reference dimensions, never silently reinterpreted. */
export function SizeReference({ definition }: { definition: OpenPackDefinition }) {
  const [basis,setBasis]=useState<'reference'|'inside'|'outside'>('reference');
  const t=definition.parameters.boardThickness;
  const offset=basis==='inside'?-t:basis==='outside'?t:0;
  const sheet=definitionBounds(definition);
  const faceted=definition.id.startsWith('template:faceted:')||/studio-(prism|hexagon-tray|triangle-tray)/.test(definition.metadata.generator);
  const prism=definition.metadata.generator.match(/studio-prism-(3|6|8)-/);
  const style=(prism?({'3':'triangle-sleeve','6':'hexagon-sleeve','8':'octagon-sleeve'} as const)[prism[1] as '3'|'6'|'8']:definition.id.split(':')[2]) as FacetedStyle;
  const {length:l,width:w}=definition.parameters;
  const slotted=engineeredSlottedCode(definition),scored=slotted?slottedLayout(slotted,definition.parameters):null;
  const profile=faceted?profileFor(style,l,w):null;
  return <details className="size-reference">
    <summary>ขนาดภายใน / ภายนอก / แผ่นคลี่</summary>
    <label>แสดงขนาด<select disabled={faceted} aria-label="Dimension reference" value={basis} onChange={e=>setBasis(e.target.value as typeof basis)}><option value="reference">Crease reference · แนวพับ</option><option value="inside">Inside estimate · ภายในโดยประมาณ</option><option value="outside">Outside estimate · ภายนอกโดยประมาณ</option></select></label>
    <dl>{(['length','width','height'] as const).map(key=><div key={key}><dt>{key[0].toUpperCase()}</dt><dd>{Math.max(0,Number((scored&&basis!=='reference'?scored[basis][key]:definition.parameters[key]+(faceted?0:offset)).toFixed(3)))} mm</dd></div>)}</dl>
    {scored?<p>รุ่นแนวพับเหลื่อมระดับ: H อ้างอิงแนวพับชั้นนอกสุด · ภายในประมาณเผื่อฝา 4 ชั้นทั้งสองด้าน (H − 7t) และลิ้นปะซ้อนเฉพาะแนวตะเข็บ (W − 2t) ไม่ใช่ความจุที่รับรอง ต้องวัดกระดาษจริง</p>:null}
    {profile?<><svg className="profile-reference" viewBox={`${-l*.15} ${-w*.2} ${l*1.3} ${w*1.4}`} role="img" aria-label={`หน้าตัด L ${l} W ${w} mm`}><polygon points={profile.map(p=>p.join(',')).join(' ')} fill="#dbeee6" stroke="#165b45" strokeWidth={Math.min(l,w)*.008}/><text x={l/2} y={-w*.06} textAnchor="middle" fontSize={Math.min(l,w)*.1}>L {l} mm</text><text x={l/2} y={w*1.14} textAnchor="middle" fontSize={Math.min(l,w)*.1}>W {w} mm</text></svg><p>L/W = กรอบหน้าตัด · H = {definition.category==='tray'?'ความสูงผนัง':prism?'ความสูงกล่อง':'ความยาวปลอก'} ไม่ใช่ความยาวแต่ละด้าน</p><small>ขนาดภายในต้องวัดตามมุมของแต่ละด้าน ยังไม่มีค่าชดเชยวัสดุที่ผ่านการทดลอง</small></>:null}
    <p>แผ่นคลี่ {Number(sheet.width.toFixed(2))} × {Number(sheet.height.toFixed(2))} mm</p><small>ช่องกรอกและเส้นมิติใช้ระยะอ้างอิงแนวพับเสมอ ค่าภายใน/ภายนอกเป็นการประมาณจากแนวกึ่งกลางแผ่น ± ความหนา 1 ชั้น ไม่รวมชั้นฝาซ้อน รัศมีพับ และการยุบตัว ต้องวัดชิ้นงานจริงก่อนผลิต</small>
  </details>;
}
