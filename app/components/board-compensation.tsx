'use client';
import {useState} from 'react';
import type {OpenPackDefinition} from '@/packages/packaging-format/src';
import {boardAllowances} from '@/packages/dieline/src/board-allowances';
import {BOARD_PROFILES} from '@/packages/dieline/src/materials';
import {arcInfo} from '@/packages/geometry/src/curves';
import {engineeredSlottedCode,slottedLayout} from '@/packages/dieline/src/slotted-layout';
import {materialFitCoupon,serializeMaterialCouponDxf,serializeMaterialCouponSvg} from '@/packages/export/src/material-coupon';
export function BoardCompensation({definition:d}:{definition:OpenPackDefinition}){
 const [layers,setLayers]=useState<1|2>(1);
 const a=boardAllowances(d.parameters),profile=BOARD_PROFILES.find(p=>p.id===d.material.structural.sourcePreset),measured=profile&&Math.abs(profile.thickness-a.caliper)>1e-6;
 const coupon=a.caliper>=.1&&a.caliper<=10?materialFitCoupon(a.caliper,layers):null;
 const downloadCoupon=(format:'svg'|'dxf')=>{if(!coupon)return;const text=format==='svg'?serializeMaterialCouponSvg(a.caliper,layers):serializeMaterialCouponDxf(a.caliper,layers),url=URL.createObjectURL(new Blob([text],{type:format==='svg'?'image/svg+xml':'application/dxf'})),link=document.createElement('a');link.href=url;link.download=`wapkerpac-material-fit-${a.caliper}mm-${layers}layer.${format}`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 const tube=/straight-tuck|reverse-tuck|auto-lock|snap-lock/.test(d.metadata.generator),mailer=d.category==='mailer';
 const rows:Array<[string,number]>=[['ความหนาที่ใช้คำนวณ',a.caliper]];
 const code=engineeredSlottedCode(d),scored=code?slottedLayout(code,d.parameters):null;
 if(tube)rows.push(['ระยะหลบฝาปิด',a.lidClearance],['ระยะข้างลิ้น',a.tuckInset],['รอยหลบ dust flap',a.dustNotch],['ปาดมุม dust flap',a.dustChamfer]);
 if(scored){rows.push(['ระยะแนวพับแต่ละชั้น',scored.layerStep],['หลบร่องฝาต่อด้าน',scored.slot],['ระยะคืนตะเข็บกาว',scored.seamSetback],['ปาดหัว–ท้ายลิ้นกาว',scored.bevel]);if(scored.overlap)rows.push(['ระยะซ้อนฝาอ้างอิง (ต้นแบบ)',scored.overlap]);}
 else{if(d.category==='corrugated-box'||/^template:packlib:fefco-0200/.test(d.id))rows.push(['หลบขอบฝาต่อด้าน (V-slot)',a.slotInset]);
 if(d.panels.some(p=>p.id==='panel:glue')&&!d.id.startsWith('template:faceted:'))rows.push(['ปาดหัว–ท้ายลิ้นกาว',a.glueBevel]);}
 if(d.panels.some(p=>p.id.startsWith('panel:tab:')))rows.push(['ระยะหลบลิ้นมุม',a.tabInset]);
 const curves=d.geometry.segments.filter(s=>s.curve?.kind==='arc'&&(s.id.startsWith('cut:round:')||s.id==='cut:tuck-relief'));
 if(curves.length)rows.push([mailer?'รัศมีรอยเว้าเปิดกล่อง':'รัศมีมุมตัด (ต่ำสุด)',Math.min(...curves.map(s=>arcInfo(s).radius))]);
 return <details className="board-compensation" data-testid="board-compensation" data-thickness={a.caliper}><summary>ระยะเผื่ออัตโนมัติ <b>{a.caliper} mm</b></summary>{measured?<p>ใช้ความหนาที่วัดเอง {a.caliper} mm แทนค่าตั้งต้น {profile.thickness} mm</p>:null}<dl>{rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{Number(value.toFixed(3))} mm</dd></div>)}</dl><small>2D / 3D / ส่งออก ใช้เส้นชุดเดียวกัน · L/W/H ยังคงเป็นระยะอ้างอิงแนวพับเดิม กฎระยะเผื่อนี้เป็นต้นแบบ ต้องทดลองตัดและปรับเทียบกับวัสดุจริง ไม่ใช่ค่าชดเชยพับที่รับรองแล้ว</small><section data-testid="material-fit-coupon"><h3>ทดลองร่องเสียบกับกระดาษจริง</h3><label>ชั้นกระดาษที่สอด <select aria-label="Coupon layer count" value={layers} onChange={event=>setLayers(Number(event.target.value) as 1|2)}><option value="1">1 ชั้น</option><option value="2">2 ชั้น</option></select></label><p>ความกว้างร่อง = จำนวนชั้น × ความหนา + ระยะทดลอง</p>{coupon?<><p>{coupon.slots.map(s=>Number(s.width.toFixed(3))+" mm").join(" · ")}</p><div className="engineering-pilots"><button type="button" onClick={()=>downloadCoupon('svg')}>SVG ทดลองร่อง 1:1</button><button type="button" onClick={()=>downloadCoupon('dxf')}>DXF ทดลองร่อง 1:1</button></div><small>พิมพ์ Actual size 100% ตรวจสเกล 100 mm ก่อนตัด · ทดลอง 1 ชั้นหรือซ้อน 2 ชั้นตามที่เลือก ไฟล์นี้ไม่แก้รูปทรงกล่องหรือรับรองการล็อกโดยอัตโนมัติ</small></>:<p>ชุดทดลองรองรับความหนา 0.1–10 mm</p>}</section></details>;
}
