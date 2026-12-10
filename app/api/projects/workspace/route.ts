import { env } from '@/app/lib/local-runtime';
import {ensureProjectsSchema,createProjectId,validateProjectName,validateTemplateVersionId} from '@/app/lib/projects';
import {BACKUP_MAX_BYTES,BACKUP_MAX_PROJECTS,toBase64,fromBase64,digest,referencedArtwork,externalImageCount,imageSignatureMatches,remapArtwork,validateBackup,validateStamps,bulkDeletePlan,type SavedProject,type WorkspaceBackup,type BackupAsset} from '@/packages/projects/src/backup';

async function rows(){await ensureProjectsSchema();const r=await env.DB.prepare('SELECT id,name,template_version_id,definition_json,created_at,updated_at FROM projects ORDER BY updated_at DESC').all<{id:string;name:string;template_version_id:string;definition_json:string;created_at:string;updated_at:string}>();if(r.results.length>BACKUP_MAX_PROJECTS)throw Error('พื้นที่งานเกิน 1,000 โปรเจกต์ กรุณาแบ่งชุดสำรองก่อน');return r.results;}
function fail(e:unknown,status=400){return Response.json({error:e instanceof Error?e.message:'ดำเนินการไม่สำเร็จ'},{status,headers:{'Cache-Control':'no-store'}});}
export async function GET(request:Request){try{
 const records=await rows();
 if(new URL(request.url).searchParams.get('mode')!=='backup')return Response.json({projects:records.map(p=>({id:p.id,updatedAt:p.updated_at})),total:records.length},{headers:{'Cache-Control':'no-store'}});
 const projects:SavedProject[]=records.map(p=>({id:p.id,name:p.name,templateVersionId:p.template_version_id,definition:JSON.parse(p.definition_json),createdAt:p.created_at,updatedAt:p.updated_at}));
 const keys=new Set(projects.flatMap(p=>referencedArtwork(p.definition))),assets:BackupAsset[]=[],warnings=projects.filter(p=>externalImageCount(p.definition)>0).map(p=>`${p.name}: ภาพภายนอกหรือภาพชั่วคราวเก็บเป็นลิงก์ ไม่ได้รวมไฟล์ ควรเลือกไฟล์ภาพใหม่หลังนำกลับ`),unavailableAssets:string[]=[];let size=JSON.stringify(projects).length;
 for(const key of keys){const object=await env.FILES.get(key);if(!object){unavailableAssets.push(key);warnings.push('ไม่พบไฟล์ภาพ '+key+' / เก็บข้อมูลอ้างอิงไว้ ต้องเลือกภาพใหม่');continue;}const bytes=new Uint8Array(await object.arrayBuffer()),mimeType=object.httpMetadata?.contentType??({png:'image/png',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml'}[key.split('.').at(-1)!]??'');if(!imageSignatureMatches(bytes,mimeType)){unavailableAssets.push(key);warnings.push('ไฟล์ภาพไม่ผ่านการตรวจ '+key+' / ต้องเลือกภาพใหม่');continue;}size+=bytes.length*4/3;if(size>BACKUP_MAX_BYTES-1024)throw Error('ชุดสำรองใหญ่เกิน 64 MB กรุณาแบ่งพื้นที่งานก่อน');assets.push({key,mimeType,base64:toBase64(bytes),sha256:await digest(bytes)});}
 const backup:WorkspaceBackup={format:'wapkerpac-workspace',version:1,exportedAt:new Date().toISOString(),history:'latest-only',projects,assets,warnings,unavailableAssets};await validateBackup(backup);const body=JSON.stringify(backup);if(new TextEncoder().encode(body).length>BACKUP_MAX_BYTES)throw Error('ชุดสำรองใหญ่เกิน 64 MB');
 return new Response(body,{headers:{'Content-Type':'application/json','Content-Disposition':'attachment; filename="wapkerpac-workspace-'+backup.exportedAt.slice(0,10)+'.json"','Cache-Control':'no-store','X-WapkerPac-Backup-Warnings':String(warnings.length)}});
 }catch(e){return fail(e);}}
export async function POST(request:Request){
 const uploaded:string[]=[];
 try{const raw=await request.text();if(new TextEncoder().encode(raw).length>BACKUP_MAX_BYTES)return fail(Error('ไฟล์สำรองต้องไม่เกิน 64 MB'),413);const backup=await validateBackup(JSON.parse(raw));if(!backup.projects.length)throw Error('ไฟล์นี้ไม่มีโปรเจกต์ให้นำกลับ');await ensureProjectsSchema();
  const keys=new Map<string,string>();for(const a of backup.assets){const key='artwork/'+crypto.randomUUID()+'.'+a.key.split('.').at(-1);await env.FILES.put(key,fromBase64(a.base64),{httpMetadata:{contentType:a.mimeType,cacheControl:'public, max-age=31536000, immutable'}});uploaded.push(key);keys.set(a.key,key);}
  const now=new Date().toISOString(),projects=backup.projects.map(p=>({id:createProjectId(p.name),name:validateProjectName(p.name),templateVersionId:validateTemplateVersionId(p.templateVersionId,p.definition),definition:remapArtwork(p.definition,keys,backup.unavailableAssets),createdAt:p.createdAt,updatedAt:now}));
  await env.DB.batch(projects.map(p=>env.DB.prepare('INSERT INTO projects (id,name,template_version_id,definition_json,created_at,updated_at) VALUES (?,?,?,?,?,?)').bind(p.id,p.name,p.templateVersionId,JSON.stringify(p.definition),p.createdAt,p.updatedAt)));
  return Response.json({restored:projects.length,ids:projects.map(p=>p.id)},{status:201});
 }catch(e){await Promise.allSettled(uploaded.map(key=>env.FILES.delete(key)));return fail(e);}
}
export async function DELETE(request:Request){try{
 const input=await request.json() as {confirmation?:unknown;projects?:unknown};if(input.confirmation!=='ล้างงาน')throw Error('พิมพ์ ล้างงาน เพื่อยืนยัน');const stamps=validateStamps(input.projects);await ensureProjectsSchema();
 const result=await env.DB.batch(bulkDeletePlan(stamps).map(p=>env.DB.prepare(p.sql).bind(...p.values)));
 if(result[2].meta.changes!==stamps.length)return fail(Error('มีงานเปลี่ยนแปลงระหว่างนี้ ยังไม่ได้ล้างรายการ กรุณาโหลดข้อมูลและยืนยันใหม่'),409);
 return Response.json({deleted:result[2].meta.changes});
 }catch(e){return fail(e);}}
