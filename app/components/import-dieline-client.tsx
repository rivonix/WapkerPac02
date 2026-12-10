'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {parseSvgDieline,type SvgImportResult} from '@/packages/import-svg/src';
import {parseDxfDocument,type DxfImportResult} from '@/packages/import-dxf/src';
import {AppHeader} from './app-header';
import ImportPreparation from './import-preparation';
import ImportLinePreview from './import-line-preview';
type Unit=''|'mm'|'inch'|'cm'|'m';
export default function ImportDielineClient(){
 const input=useRef<HTMLInputElement>(null),generation=useRef(0),sourceText=useRef('');
 const [name,setName]=useState(''),[report,setReport]=useState<SvgImportResult|DxfImportResult|null>(null),[error,setError]=useState(''),[manualUnit,setManualUnit]=useState<Unit>('');
 const [hydrated,setHydrated]=useState(false);
 const [analyzing,setAnalyzing]=useState(false);
 useEffect(()=>{const timer=setTimeout(()=>setHydrated(true),0);return()=>clearTimeout(timer);},[]);
 const readFile=async(file:File)=>{
  const serial=++generation.current;setError('');setReport(null);setAnalyzing(true);
  try{if(file.size>16*1024*1024)throw Error('ไฟล์ต้องมีขนาดไม่เกิน 16 MB');if(!/\.(svg|dxf)$/i.test(file.name))throw Error('เลือกไฟล์ SVG หรือ DXF');
   const text=await file.text(),parsed=/\.dxf$/i.test(file.name)?parseDxfDocument(text):parseSvgDieline(text);
   if(serial===generation.current){sourceText.current=text;setManualUnit('');setReport(parsed);setName(file.name);}
  }catch(cause){if(serial===generation.current){setReport(null);setError(cause instanceof Error?cause.message:'อ่านเส้นไดคัทไม่สำเร็จ');}}finally{if(serial===generation.current)setAnalyzing(false);}
 };
 const selectUnits=(unit:Unit)=>{try{setReport(parseDxfDocument(sourceText.current,unit||undefined));setManualUnit(unit);setError('');}catch(cause){setError(cause instanceof Error?cause.message:'หน่วยไม่ถูกต้อง');}};
 const units=report&&'units'in report?report.units:null;
 const example=async()=>{setAnalyzing(true);setError('');try{const r=await fetch('/api/import/examples?format=svg');if(!r.ok)throw Error('โหลดตัวอย่างไม่สำเร็จ');await readFile(new File([await r.text()],'wapkerpac-mailer-example-1to1.svg',{type:'image/svg+xml'}));}catch(e){setError(e instanceof Error?e.message:'โหลดไม่สำเร็จ');}finally{setAnalyzing(false);}};
 return <main className="import-route studio-page"><AppHeader active="import"/><section className="import-route-shell"><Link className="back-link" href="/library">กลับไปเลือกแบบกล่อง</Link><h1>มีเส้นไดคัทอยู่แล้ว?</h1><p>เลือก SVG หรือ DXF เพื่อตรวจทางเดินเส้นและดูภาพ 2D ก่อนนำไปกำหนดแผงกับการประกอบ 3D</p>
 <button className="import-dropzone" disabled={!hydrated||analyzing} onClick={()=>input.current?.click()}><b>{analyzing?'กำลังวิเคราะห์…':report?'เลือกไฟล์อื่น':'เลือกไฟล์ไดคัท SVG / DXF'}</b><small>วิเคราะห์บนเครื่องของคุณ ไม่อัปโหลดไฟล์ที่เลือก / ไม่เกิน 16 MB</small></button>
 <input ref={input} className="visually-hidden" aria-label="Import dieline file" disabled={!hydrated} type="file" accept="image/svg+xml,.svg,.dxf,application/dxf" onChange={event=>{const file=event.target.files?.[0];if(file)void readFile(file);event.target.value='';}}/>
 {error?<p className="form-error" role="alert">{error}</p>:null}
 {report?<div className="import-report" data-testid="dieline-import-report"><h2>{name}</h2><p>พบ {report.segments.length} เส้น ใน {report.groups.length} กลุ่ม</p>
 {'svgUnits'in report?<p data-testid="svg-unit-report">{report.svgUnits.description}</p>:null}
 {units?<div data-testid="dxf-unit-report"><p>{units.scaleToMm===null?'ยังไม่ระบุหน่วยต้นทาง':`หน่วยต้นทาง ${units.name} → mm · ตัวคูณ ${units.scaleToMm}${units.basis==='user-specified'?' · ผู้ใช้กำหนด':''}`}</p>{units.code===0?<label>หน่วยของไฟล์ต้นทาง <select aria-label="DXF source units" value={manualUnit} onChange={event=>selectUnits(event.target.value as Unit)}><option value="">เลือกหน่วย</option><option value="mm">มิลลิเมตร (mm)</option><option value="inch">นิ้ว (inch)</option><option value="cm">เซนติเมตร (cm)</option><option value="m">เมตร (m)</option></select></label>:null}</div>:null}
 {report.warnings.length?<ul>{report.warnings.map(w=><li key={w}>{w}</li>)}</ul>:null}
 <ImportLinePreview segments={report.segments} mm={units?units.scaleToMm!==null:'svgUnits'in report&&report.svgUnits.basis==='declared'}/>
 <div>{report.groups.map(group=><span key={group.name+group.semantic}><b>{group.name}</b><small>{group.count} {group.semantic} segments · {Math.round(group.confidence*100)}% confidence</small></span>)}</div>
 <div className="conversion-note"><b>ต้องตรวจโครงสร้างก่อนสร้างโปรเจกต์</b><span>การผลิตยังต้องกำหนดแผง จุดพับ ทิศทางพับ และทดสอบการประกอบให้ครบถ้วน</span></div></div>:null}
 <ImportPreparation onExample={()=>void example()} busy={!hydrated||analyzing}/>
 </section></main>;
}
