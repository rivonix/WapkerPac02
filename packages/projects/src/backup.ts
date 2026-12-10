import {assertOpenPackDefinition,type OpenPackDefinition} from '../../packaging-format/src/index.ts';

export const BACKUP_MAX_BYTES=64*1024*1024;
export const BACKUP_MAX_PROJECTS=1000;
export const ARTWORK_KEY=/^artwork\/[0-9a-f-]+\.(png|jpg|webp|svg)$/;
export type SavedProject={id:string;name:string;templateVersionId:string;definition:OpenPackDefinition;createdAt:string;updatedAt:string};
export type BackupAsset={key:string;mimeType:string;base64:string;sha256:string};
export type WorkspaceBackup={format:'wapkerpac-workspace';version:1;exportedAt:string;history:'latest-only';projects:SavedProject[];assets:BackupAsset[];warnings?:string[];unavailableAssets?:string[]};
export type ProjectStamp={id:string;updatedAt:string};
export function imageSignatureMatches(bytes:Uint8Array,mime:string){
 if(mime==='image/png')return bytes.length>=8&&bytes[0]===0x89&&bytes[1]===0x50&&bytes[2]===0x4e&&bytes[3]===0x47;
 if(mime==='image/jpeg')return bytes.length>=3&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
 if(mime==='image/webp')return bytes.length>=12&&new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP';
 if(mime==='image/svg+xml'){const text=new TextDecoder().decode(bytes).trim().replace(/^<\?xml[^>]*>\s*/i,'');return /^<svg\b/i.test(text)&&!/<script\b|<foreignObject\b|\bon\w+\s*=|javascript:|(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/)/i.test(text);}
 return false;
}
export const toBase64=(bytes:Uint8Array)=>{let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(binary);};
export function fromBase64(value:string){if(!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value))throw Error('ข้อมูลภาพใน JSON ไม่ใช่ base64 ที่ถูกต้อง');return Uint8Array.from(atob(value),c=>c.charCodeAt(0));}
export const digest=async(bytes:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(bytes))),b=>b.toString(16).padStart(2,'0')).join('');
function holders(d:OpenPackDefinition){return [...d.artwork,...(d.finishMasks??[]).map(m=>m.asset)];}
export function referencedArtwork(d:OpenPackDefinition){
 const keys=new Set<string>();
 for(const a of holders(d)){
  const key=a.objectKey, url=a.previewUrl;
  if(key&&!ARTWORK_KEY.test(key))throw Error('พบรหัสไฟล์ภาพที่ไม่รองรับ');
  let urlKey:string|undefined;
  if(url?.startsWith('/api/artwork?')){urlKey=new URL(url,'http://local').searchParams.get('key')??undefined;if(!urlKey||!ARTWORK_KEY.test(urlKey))throw Error('ที่อยู่ไฟล์ภาพไม่ถูกต้อง');}
  else if(url&&!/^(?:data:image\/|https?:\/\/|blob:|\/(?!\/))/.test(url))throw Error('ที่อยู่ภาพไม่รองรับ');
  if(key&&urlKey&&key!==urlKey)throw Error('รหัสภาพไม่ตรงกับภาพพรีวิว');
  if(key||urlKey)keys.add(key??urlKey!);
 }
 return [...keys];
}
export function externalImageCount(d:OpenPackDefinition){return holders(d).filter(a=>a.previewUrl&&!a.objectKey&&!a.previewUrl.startsWith('/api/artwork?')&&!a.previewUrl.startsWith('data:image/')).length;}
export function remapArtwork(d:OpenPackDefinition,keys:Map<string,string>,unavailable:string[]=[]){const copy=structuredClone(d);for(const a of holders(copy)){const key=a.objectKey??(a.previewUrl?.startsWith('/api/artwork?')?new URL(a.previewUrl,'http://local').searchParams.get('key'):null);if(key){const next=keys.get(key);if(!next){if(unavailable.includes(key))continue;throw Error('ไฟล์สำรองขาดภาพที่ถูกอ้างอิง');}a.objectKey=next;a.previewUrl='/api/artwork?key='+encodeURIComponent(next);}}return copy;}
function text(v:unknown,label:string,max=160){if(typeof v!=='string'||!v.trim()||v.length>max)throw Error(label+' ไม่ถูกต้อง');return v;}
export function validateStamps(input:unknown):ProjectStamp[]{
 if(!Array.isArray(input)||!input.length||input.length>BACKUP_MAX_PROJECTS)throw Error('เลือกรายการโปรเจกต์ 1–1,000 งาน');
 const seen=new Set<string>();return input.map(p=>{if(!p||typeof p!=='object')throw Error('รายการโปรเจกต์ไม่ถูกต้อง');const id=text(p.id,'รหัสโปรเจกต์'),updatedAt=text(p.updatedAt,'เวลาบันทึก');if(seen.has(id))throw Error('รหัสโปรเจกต์ซ้ำ');seen.add(id);return {id,updatedAt};});
}
export function bulkDeletePlan(input:unknown){
 const stamps=JSON.stringify(validateStamps(input)),selected="SELECT json_extract(value,'$.id') FROM json_each(?)",guard="NOT EXISTS (SELECT 1 FROM json_each(?) s LEFT JOIN projects p ON p.id=json_extract(s.value,'$.id') WHERE p.id IS NULL OR p.updated_at<>json_extract(s.value,'$.updatedAt'))";
 return [
  {sql:`DELETE FROM project_versions WHERE project_id IN (${selected}) AND ${guard}`,values:[stamps,stamps]},
  {sql:`UPDATE assets SET project_id=NULL WHERE project_id IN (${selected}) AND ${guard}`,values:[stamps,stamps]},
  {sql:`DELETE FROM projects WHERE id IN (${selected}) AND ${guard}`,values:[stamps,stamps]},
 ];
}
export async function validateBackup(value:unknown):Promise<WorkspaceBackup>{
 const b=structuredClone(value) as WorkspaceBackup;
 if(!b||b.format!=='wapkerpac-workspace'||b.version!==1||b.history!=='latest-only'||!Array.isArray(b.projects)||!Array.isArray(b.assets)||b.projects.length>BACKUP_MAX_PROJECTS||b.assets.length>2000)throw Error('เลือก JSON สำรอง WapkerPac รุ่น 1 ไม่เกิน 1,000 โปรเจกต์');
 text(b.exportedAt,'วันสำรอง');const ids=new Set<string>(),keys=new Set<string>();let bytesTotal=0;
 if(b.warnings!==undefined&&(!Array.isArray(b.warnings)||b.warnings.length>4000||b.warnings.some(w=>typeof w!=='string'||w.length>1000)))throw Error('คำเตือนในไฟล์สำรองไม่ถูกต้อง');
 if(b.unavailableAssets!==undefined&&(!Array.isArray(b.unavailableAssets)||b.unavailableAssets.length>2000||b.unavailableAssets.some(k=>typeof k!=='string'||!ARTWORK_KEY.test(k))))throw Error('รายการภาพที่ขาดไม่ถูกต้อง');
 for(const a of b.assets){if(!a||typeof a.key!=='string'||!ARTWORK_KEY.test(a.key)||keys.has(a.key)||typeof a.base64!=='string'||a.base64.length>14*1024*1024||typeof a.sha256!=='string')throw Error('รายการไฟล์ภาพใน JSON ไม่ถูกต้อง');const mime:Record<string,string>={png:'image/png',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml'};if(mime[a.key.split('.').at(-1)!]!==a.mimeType)throw Error('นามสกุลภาพไม่ตรงกับชนิดไฟล์');const bytes=fromBase64(a.base64);bytesTotal+=bytes.length;if(!bytes.length||bytes.length>10*1024*1024||bytesTotal>40*1024*1024||!imageSignatureMatches(bytes,a.mimeType)||await digest(bytes)!==a.sha256)throw Error('ภาพเสียหาย ชนิดไม่ตรง หรือขนาดเกินเกณฑ์');keys.add(a.key);}
 for(const p of b.projects){if(!p)throw Error('โปรเจกต์ไม่ถูกต้อง');text(p.id,'รหัสโปรเจกต์');text(p.name,'ชื่อโปรเจกต์',120);text(p.templateVersionId,'รุ่นแบบ');text(p.createdAt,'วันสร้าง');text(p.updatedAt,'วันบันทึก');if(!Number.isFinite(Date.parse(p.createdAt))||!Number.isFinite(Date.parse(p.updatedAt)))throw Error('วันบันทึกไม่ถูกต้อง');if(ids.has(p.id))throw Error('รหัสโปรเจกต์ซ้ำ');ids.add(p.id);assertOpenPackDefinition(p.definition);for(const key of referencedArtwork(p.definition))if(!keys.has(key)&&!b.unavailableAssets?.includes(key))throw Error('ไฟล์สำรองขาดภาพที่ถูกอ้างอิง');for(const a of holders(p.definition)){if(a.previewUrl?.startsWith('data:')){const m=/^data:(image\/(?:png|jpeg|webp|svg\+xml));base64,(.*)$/.exec(a.previewUrl);if(!m||m[2].length>14*1024*1024||!imageSignatureMatches(fromBase64(m[2]),m[1]))throw Error('ภาพฝังในโปรเจกต์ไม่ถูกต้อง');}}}
 return b;
}
