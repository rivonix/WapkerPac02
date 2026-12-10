'use client';
import {useEffect,useRef,useState} from 'react';
import {BACKUP_MAX_BYTES,validateBackup,type WorkspaceBackup,type ProjectStamp} from '@/packages/projects/src/backup';

async function checked(response:Response){if(!response.ok){const data=await response.json().catch(()=>null) as {error?:string}|null;throw Error(data?.error??'ดำเนินการไม่สำเร็จ กรุณาลองอีกครั้ง');}return response;}
export default function WorkspaceActions({count,disabled,onChanged,onBusy}:{count:number;disabled:boolean;onChanged:()=>Promise<void>;onBusy:(busy:boolean)=>void}){
 const [busy,setBusy]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[stamps,setStamps]=useState<ProjectStamp[]|null>(null),[backup,setBackup]=useState<WorkspaceBackup|null>(null),[phrase,setPhrase]=useState('');
 const input=useRef<HTMLInputElement>(null),dialog=useRef<HTMLDialogElement>(null),lock=useRef(false);
 const modal=stamps!==null||backup!==null;
 useEffect(()=>{if(modal)dialog.current?.showModal();else dialog.current?.close();},[modal]);
 const close=()=>{if(lock.current)return;setStamps(null);setBackup(null);setPhrase('');setError('');};
 async function run(label:string,work:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(label);onBusy(true);setError('');setNotice('');try{await work();}catch(e){setError(e instanceof Error?e.message:'ดำเนินการไม่สำเร็จ');}finally{lock.current=false;setBusy('');onBusy(false);}}
 const download=()=>run('กำลังสำรอง',async()=>{const r=await checked(await fetch('/api/projects/workspace?mode=backup',{cache:'no-store'})),blob=await r.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='wapkerpac-workspace-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);const warnings=Number(r.headers.get('X-WapkerPac-Backup-Warnings')??0);setNotice('ส่งไฟล์สำรอง JSON ให้เบราว์เซอร์แล้ว โปรดตรวจในโฟลเดอร์ดาวน์โหลด'+(warnings?' / มีข้อสังเกต '+warnings+' รายการเรื่องภาพ โปรดตรวจ JSON ก่อนล้างงาน':''));});
 const prepareClear=()=>run('กำลังตรวจรายการ',async()=>{const r=await checked(await fetch('/api/projects/workspace',{cache:'no-store'})),data=await r.json() as {projects:ProjectStamp[]};if(!data.projects.length){setNotice('ไม่มีโปรเจกต์ให้ล้าง');await onChanged();return;}setStamps(data.projects);setPhrase('');});
 const clear=()=>run('กำลังล้างงาน',async()=>{await checked(await fetch('/api/projects/workspace',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({confirmation:phrase,projects:stamps})}));setStamps(null);setPhrase('');setNotice('ล้างโปรเจกต์ที่ยืนยันแล้วเรียบร้อย');await onChanged();});
 const restore=()=>run('กำลังนำงานกลับ',async()=>{const r=await checked(await fetch('/api/projects/workspace',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(backup)})),data=await r.json() as {restored:number};setBackup(null);setNotice('นำกลับ '+data.restored+' โปรเจกต์เป็นงานใหม่แล้ว');await onChanged();});
 return <section className="workspace-actions" aria-label="จัดการข้อมูลโปรเจกต์">
  <div className="workspace-action-row"><button disabled={disabled||!!busy} onClick={()=>void download()}>สำรองงานทั้งหมด JSON</button><button disabled={disabled||!!busy} onClick={()=>input.current?.click()}>นำสำรอง JSON กลับมา</button><button className="workspace-danger" disabled={disabled||!!busy||!count} onClick={()=>void prepareClear()}>ล้างโปรเจกต์ทั้งหมด</button></div>
  <p>สำรองสถานะล่าสุด รวมขนาด กระดาษ ฉาก 3D และไฟล์ภาพที่มีอยู่ ไม่รวมประวัติย้อนเวอร์ชัน ภาพภายนอกเก็บเป็นลิงก์และมีคำเตือนใน JSON</p>
  <input ref={input} className="visually-hidden" type="file" accept=".json,application/json" aria-label="นำไฟล์สำรอง JSON กลับมา" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void run('กำลังตรวจ JSON',async()=>{if(file.size>BACKUP_MAX_BYTES)throw Error('ไฟล์ JSON ต้องไม่เกิน 64 MB');const data=await validateBackup(JSON.parse(await file.text()));if(!data.projects.length)throw Error('ไฟล์สำรองนี้ไม่มีโปรเจกต์');setBackup(data);});}}/>
  {busy?<p role="status">{busy}…</p>:null}{notice?<p role="status">{notice}</p>:null}{error&&!modal?<p role="alert" className="workspace-error">{error}</p>:null}
  <dialog ref={dialog} className="workspace-dialog" aria-labelledby="workspace-dialog-title" onCancel={e=>{if(busy)e.preventDefault();else close();}}>
   <h2 id="workspace-dialog-title">{stamps?'ล้าง '+stamps.length+' โปรเจกต์?':'นำกลับ '+(backup?.projects.length??0)+' โปรเจกต์?'}</h2>
   {stamps?<><p>โปรเจกต์ในรายการนี้และประวัติย้อนเวอร์ชันจะถูกลบถาวร ควรดาวน์โหลดสำรองก่อนยืนยัน ไฟล์ภาพที่ใช้งานร่วมกันยังเก็บไว้</p><button disabled={!!busy} onClick={()=>void download()}>ดาวน์โหลดสำรอง JSON ก่อนล้าง</button><label>พิมพ์ <b>ล้างงาน</b> เพื่อยืนยัน<input autoComplete="off" value={phrase} onChange={e=>setPhrase(e.target.value)} disabled={!!busy}/></label></>:<><p>สร้างเป็นงานใหม่ ไม่เขียนทับงานเดิม นำกลับสถานะล่าสุดและไฟล์ภาพ ไม่รวมประวัติย้อนเวอร์ชัน</p><p>{backup?.projects.length} โปรเจกต์ / {backup?.assets.length} ไฟล์ภาพ</p></>}
   {backup?.warnings?.length?<div className="workspace-warning"><b>ไฟล์นี้มีข้อสังเกต {backup.warnings.length} รายการ</b><ul>{backup.warnings.slice(0,5).map((w,i)=><li key={i}>{w}</li>)}</ul><p>ภาพที่ไม่มีไฟล์แนบอาจต้องเลือกใหม่หลังนำกลับ</p></div>:null}
   {error?<p className="workspace-error" role="alert">{error}</p>:null}{notice?<p role="status">{notice}</p>:null}{busy?<p role="status">{busy}…</p>:null}
   <div className="workspace-dialog-actions"><button disabled={!!busy} onClick={close}>ยกเลิก</button>{stamps?<button className="workspace-danger" disabled={!!busy||phrase!=='ล้างงาน'} onClick={()=>void clear()}>ยืนยันล้าง {stamps.length} โปรเจกต์</button>:<button className="workspace-primary" disabled={!!busy} onClick={()=>void restore()}>นำกลับเป็นงานใหม่</button>}</div>
  </dialog>
 </section>;
}
