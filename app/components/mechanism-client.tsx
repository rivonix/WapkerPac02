'use client';
import Link from 'next/link';
import {useEffect,useMemo,useState} from 'react';
import {AppHeader} from './app-header';
import {NumericInput} from './numeric-input';
import {FoldingView} from './folding-view';
import {generateScoredSnapLock} from '@/packages/templates/engineered-locks/snap';
import {generatePregluedOctagon} from '@/packages/templates/engineered-locks/octagon';
import {buildCoupledAutoStudy} from '@/packages/templates/engineered-locks/auto-study';
import {productionAudit} from '@/packages/geometry/src/production-audit';
import {inspectPanelStock} from '@/packages/geometry/src/stock-interference';
import {inspectOctagonGlue} from '@/packages/geometry/src/preglued-octagon';
import {inspectAutoNeutralPairs} from '@/packages/geometry/src/auto-neutral-pairs';
import {scoredSnapEngagement} from '@/packages/geometry/src/scored-snap';
import {serializeOctagonGlueGuide} from '@/packages/export/src/octagon-glue-guide';
import {serializeAssemblyGuide} from '@/packages/export/src/assembly-guide';
import {serializeDxf} from '@/packages/export/src/production';
import type {ZwDocument} from '@/packages/import-zwbox/src';
import type {CameraState,PackagingParameters} from '@/packages/packaging-format/src';

type Kind='octagon'|'snap'|'auto';
const defaults:Record<Kind,PackagingParameters>={octagon:{length:240,width:180,height:25,boardThickness:.5,glueFlap:15},snap:{length:165,width:75,height:120,boardThickness:.5,glueFlap:15},auto:{length:200,width:100,height:260,boardThickness:1.5,glueFlap:25}};
const names:Record<Kind,string>={octagon:'ถาดแปดเหลี่ยมติดกาวพับแบน',snap:'Snap-lock · ก้นมีคอพับสองแนว',auto:'Auto-lock · กลไกก้นแบบเชื่อมมุม'};
const cameraDefault:CameraState={orbitX:-32,orbitY:-34,zoom:1,panX:0,panY:0};
const download=(name:string,content:string,type:string)=>{const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
export default function MechanismClient(){
 const [kind,setKind]=useState<Kind>('octagon'),[parameters,setParameters]=useState(defaults.octagon),[progress,setProgress]=useState(1),[camera,setCamera]=useState(cameraDefault),[source,setSource]=useState<ZwDocument|null>(null),[sourceError,setSourceError]=useState('');
 useEffect(()=>{if(kind!=='auto'||source)return;const controller=new AbortController();void fetch('/api/library/packmage?code=H011',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('โหลด H011 ไม่สำเร็จ');return r.json() as Promise<ZwDocument>;}).then(d=>{if(!controller.signal.aborted)setSource(d);}).catch(e=>{if(!controller.signal.aborted)setSourceError(String(e));});return()=>controller.abort();},[kind,source]);
 const result=useMemo(()=>{
  try{
   if(kind==='auto'&&!source)return {model:null,error:sourceError};
   const octagon=kind==='octagon'?generatePregluedOctagon(parameters):null;
   const definition=octagon?.definition??(kind==='snap'?generateScoredSnapLock(parameters):buildCoupledAutoStudy(source!,{l:parameters.length,w:parameters.width,d:parameters.height,cal:parameters.boardThickness}).definition);
   const audit=productionAudit(definition,101),glue=octagon?inspectOctagonGlue(definition,octagon.gluePairs):null,neutral=kind==='auto'?inspectAutoNeutralPairs(definition):null;
   const bottomStock=kind==='snap'?inspectPanelStock(definition,101,new Set(definition.panels.filter(p=>!p.id.startsWith('panel:top:')&&!p.id.startsWith('panel:tuck:')).map(p=>p.id))):null;
   const engagement=kind==='snap'?scoredSnapEngagement(definition):null;
   return {model:{definition,audit,glue,neutral,bottomStock,engagement},error:''};
  }catch(e){return {model:null,error:e instanceof Error?e.message:String(e)};}
 },[kind,parameters,source,sourceError]);
 const model=result.model,definition=model?{...model.definition,foldState:{...model.definition.foldState,progress}}:null;
 const choose=(next:Kind)=>{setKind(next);setParameters(defaults[next]);setProgress(1);setCamera(cameraDefault);};
 return <main className="engineering-screen" data-testid="mechanism-workshop"><AppHeader active="tools"/><div className="engineering-shell">
  <div className="engineering-heading"><span className="kicker">MECHANISM WORKSHOP</span><h1>ตรวจกลไกก่อนทดลองกระดาษ</h1><p>ต้นแบบแยกเวอร์ชัน · คำนวณเส้นและความหนาใหม่ตามขนาด · ยังไม่มีผลตรวจรับกระดาษจริง</p><Link href="/engineering">← กลับไปตรวจข้อมูลต้นทาง</Link><div className="engineering-pilots" aria-label="Mechanism candidates">{(['octagon','snap','auto'] as const).map(k=><button key={k} aria-pressed={kind===k} onClick={()=>choose(k)}>{names[k]}</button>)}</div></div>
  <div className="sample-kit-status"><h2>{names[kind]}</h2>{kind==='octagon'?<p>25 แผง · 24 แกนพับจริง · หูติดกาว 8 คู่หลังพับโรงงานที่ 35% แล้วกางได้โดยรักษาผิวคู่กาว รุ่นนี้เป็นแบบทดลองสำหรับตัดกระดาษ 1:1 เมื่อขนาดปัจจุบันผ่านซอฟต์แวร์</p>:kind==='snap'?<p>ก้นรุ่นทดลองมีคอพับสองแนว ลิ้นค้างอยู่ใต้ฝารับ ตรวจการชนแบบมีความหนาทั้งก้นและฝาบนแล้ว ยังต้องทดลองการขัดล็อกและเครื่องมือกดรอยพับที่อยู่ใกล้กัน ไม่ใช่แบบมาตรฐานที่รับรองแล้ว</p>:<p>H011 รุ่นศึกษาสมการก้นใหม่ รักษาเส้นต้นทางไว้ คู่กาวก้นเป็นสมมติฐานทางวิศวกรรม ไม่ใช่ข้อมูลกาวที่กู้คืนได้ หน่วยต้นทาง ความหนากระดาษและฝาหูหิ้วยังไม่ผ่าน ห้ามใช้เป็นแบบผลิต</p>}</div>
  <div className="engineering-workbench"><aside className="engineering-parameters"><h2>ขนาดที่แนวพับ</h2><p>ตัวเลขเป็นฐานเส้นพับ ไม่ใช่การรับรองขนาดภายในหลังประกอบ ความหนาเป็นค่าที่ป้อน ยังไม่ใช่ค่ากระดาษที่ตรวจวัด</p>{([['length','ยาว L'],['width','กว้าง W'],['height','สูง H'],['boardThickness','หนากระดาษ']] as const).map(([key,label])=><NumericInput key={kind+key} label={label} ariaLabel={'Mechanism '+key} value={parameters[key]} min={key==='boardThickness'?.1:5} max={key==='boardThickness'?3:2000} step={key==='boardThickness'?.05:1} unit="mm" onCommit={value=>setParameters(p=>({...p,[key]:value}))}/>)}<button onClick={()=>choose(kind)}>คืนค่าตั้งต้น</button>{result.error?<p role="alert">{result.error}</p>:null}</aside>
  <section className="engineering-preview">{definition?<><div className="engineering-fold-view"><FoldingView definition={definition} selection={null} onSelect={()=>{}} camera={camera} onCameraChange={setCamera} simple/></div><div className="engineering-fold-bar"><input aria-label="Mechanism fold progress" type="range" min="0" max="1" step=".005" value={progress} onChange={e=>setProgress(Number(e.target.value))}/><output>{Math.round(progress*100)}% folded</output></div><div className="engineering-pilots"><button onClick={()=>setProgress(0)}>ไดคัทแผ่นราบ</button><button onClick={()=>setProgress(kind==='octagon'?.35:.4)}>{kind==='octagon'?'พับแบนก่อนกาง':'พับส่วนก้น'}</button><button onClick={()=>setProgress(1)}>กางเต็มรูปทรง</button></div></>:<p>{result.error?'แก้ขนาดก่อนเปิดพรีวิว':'กำลังโหลดข้อมูลต้นทาง…'}</p>}</section></div>
  {model?<section className="engineering-checks" data-testid="candidate-report" data-can-prototype={model.audit.canPrototype}><h2>ผลตรวจขนาดปัจจุบัน · 101 ช่วง</h2><p><b>{model.audit.canPrototype?'ผ่านเกณฑ์ซอฟต์แวร์สำหรับต้นแบบ 1:1':'ยังไม่ผ่านเกณฑ์ไฟล์ตัด'}</b> · ไม่รับรองแรงกาว แรงล็อก น้ำหนักบรรทุก หรือการผลิตจริง</p>
   {model.glue?<><p data-testid="octagon-glue-report">คู่กาว {model.glue.pairs.length} คู่ · ระยะคลาดผิวสูงสุด {Math.max(...model.glue.pairs.map(p=>p.worstGapMm)).toExponential(2)} mm · ความหนาซ้อนตอนพับแบน {model.glue.shippingEnvelopeMm.toFixed(2)} mm</p><details><summary>ตำแหน่งและพื้นที่กาวทั้ง 8 คู่</summary><ul>{model.glue.pairs.map(p=><li key={p.earPanelId}>{p.earPanelId} → {p.receiverPanelId} · {p.areaMm2.toFixed(1)} mm² · เว้นกาวบริเวณแกนพับ</li>)}</ul></details></>:null}
   {model.neutral?<ul>{model.neutral.map(p=><li key={p.earId}>{p.earId} → {p.receiverId}: คลาด neutral sheet {p.worstGapMm.toExponential(2)} mm · ยังไม่ยืนยันการสัมผัสผิวกระดาษที่มีความหนา</li>)}</ul>:null}
   {model.bottomStock?<p data-testid="snap-bottom-stock">การชนแบบมีความหนาเฉพาะก้น: {model.bottomStock.length} คู่ · ผลนี้ไม่ครอบคลุมฝาบน</p>:null}
   {model.engagement?<p data-testid="snap-engagement">ลิ้นค้างใต้ฝารับ {model.engagement.underlapMm2?.toFixed(1)} mm² · ระยะผิว {model.engagement.surfaceGapMm?.toFixed(4)} mm · ระหว่างเส้นคอพับ {model.engagement.neckScoreSpacingMm.toFixed(2)} mm · ยังไม่ยืนยันแรงล็อกจริง</p>:null}
   <ul>{model.audit.issues.map(i=><li key={i.id}>{i.code}: {i.message}</li>)}{model.audit.findings.map((f,i)=><li key={i}>{Math.round(f.progress*100)}% · {f.code}: {f.message}</li>)}</ul>
   <div className="engineering-pilots"><button onClick={()=>download('wapkerpac-'+kind+'-mechanism-report.json',JSON.stringify({revision:'mechanisms-2026-11-04',kind,parameters,units:'mm',dimensionBasis:'crease',physicalVerified:false,...model},null,2),'application/json')}>ดาวน์โหลดรายงานกลไก</button><button disabled={!model.audit.canPrototype} onClick={()=>download('wapkerpac-'+kind+'-trial-1to1.dxf',serializeDxf(model.definition),'application/dxf')}>DXF ทดลองตัด 1:1</button><button disabled={!model.audit.canPrototype} onClick={()=>download('wapkerpac-'+kind+'-assembly.txt',serializeAssemblyGuide(model.definition),'text/plain')}>วิธีประกอบต้นแบบ</button>{kind==='octagon'?<button disabled={!model.audit.canPrototype} onClick={()=>download('wapkerpac-octagon-glue-guide.svg',serializeOctagonGlueGuide(model.definition),'image/svg+xml')}>ผังตำแหน่งกาว SVG</button>:null}</div><p>ทดลองด้วยกระดาษเปล่าก่อนพิมพ์จริง ผังกาวเป็นแผ่นอธิบายตำแหน่ง สีบนผังไม่ใช่เส้นตัดหรือเส้นพับ</p>
  </section>:null}
 </div></main>;
}
