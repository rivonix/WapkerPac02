import {evaluateExpression,splitArguments,type MathFunction} from './expression.ts';
import {sourceMaterialSplit} from './material.ts';
export type ZwField={name:string;value:string};
export type ZwPrimitive={id:string;style:string;kind:string;indices:number[]};
export type ZwSurface={id:string;parent:string;contours:string[][];cover:string;axis:number[];angles:string};
export type ZwDocument={format:'zwbox/1';code:string;name:string;sourceSha256?:string;sourceFilename?:string;fields:ZwField[];parameters:Array<{key:string;description:string;value:number}>;defaults:Record<string,number>;relations:string;functions:Record<string,MathFunction>;valueCodes:string[];primitives:ZwPrimitive[];surfaces:ZwSurface[];unparsedBody:string[]};
export type ZwFinding={code:string;message:string;objectId?:string};
const limit=8*1024*1024;
function readFields(text:string):ZwField[]{
 const fields:ZwField[]=[];const pattern=/([A-Za-z][A-Za-z0-9_]*)\{/g;let match:RegExpExecArray|null;
 while((match=pattern.exec(text))){let p=pattern.lastIndex,depth=1;const start=p;
  while(p<text.length&&depth){depth+=Number(text[p]==='{')-Number(text[p]==='}');p++;if(depth>64)throw Error('ฟิลด์ซ้อนลึกเกินขอบเขต');}
  if(depth)throw Error('ฟิลด์ไม่ปิด: '+match[1]);fields.push({name:match[1],value:text.slice(start,p-1)});pattern.lastIndex=p;if(fields.length>40000)throw Error('ฟิลด์มากเกินขอบเขต');
 }return fields;
}
function crc32(bytes:Uint8Array){let crc=-1;for(const byte of bytes){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^-1)>>>0;}
export function parseZwbox(input:Uint8Array):ZwDocument{
 if(!input.length||input.length>limit)throw Error('ไฟล์ .zwBox ต้องมีขนาดไม่เกิน 8 MB');
 const signature=[137,80,78,71,13,10,26,10];let png=-1;
 for(let i=8;i<Math.min(input.length-8,100000);i++)if(signature.every((b,k)=>input[i+k]===b)){png=i;break;}
 if(png<0)throw Error('ไม่พบโครงสร้าง .zwBox ที่รองรับ');
 const view=new DataView(input.buffer,input.byteOffset,input.byteLength);let offset=png+8,ended=false;
 while(offset+12<=input.length){const size=view.getUint32(offset),type=String.fromCharCode(...input.subarray(offset+4,offset+8));if(size>limit||offset+12+size>input.length)throw Error('ความยาว PNG ในไฟล์ไม่ถูกต้อง');
  if(crc32(input.subarray(offset+4,offset+8+size))!==view.getUint32(offset+8+size))throw Error('PNG CRC ไม่ตรง');offset+=12+size;if(type==='IEND'){ended=true;break;}}
 if(!ended)throw Error('PNG ในไฟล์ไม่สมบูรณ์');
 const decoder=new TextDecoder('utf-8',{fatal:true}),tail=decoder.decode(input.subarray(offset));if(!/^F{0,3}=[A-Za-z0-9._-]{4,7}$/.test(tail.slice(-8)))throw Error('รูปแบบท้ายไฟล์ยังไม่รองรับ');
 const encoded=tail.slice(0,-8);let start=0,text='';
 while(start<encoded.length){const pad=/={1,2}/.exec(encoded.slice(start));const end=pad?start+pad.index+pad[0].length:encoded.length,part=encoded.slice(start,end);
  if(part.length%4||!/^[A-Za-z0-9+/]*={0,2}$/.test(part))throw Error('ข้อมูล Base64 ไม่สมบูรณ์');const raw=atob(part);text+=decoder.decode(Uint8Array.from(raw,c=>c.charCodeAt(0)));start=end;
 }
 return documentFromFields(readFields(text));
}
export function documentFromFields(fields:ZwField[]):ZwDocument{
 const all=(name:string)=>fields.filter(f=>f.name===name).map(f=>f.value),first=(name:string)=>all(name)[0]??'';
 const defaults:Record<string,number>=Object.create(null);
 for(const entry of first('DefaultParamList').split(',')){const match=/^\s*([A-Za-z_]\w*)\s*=\s*(.+?)\s*$/.exec(entry);if(!match||!Number.isFinite(Number(match[2])))throw Error('ค่าเริ่มต้นไม่ใช่ตัวเลข');defaults[match[1].toLowerCase()]=Number(match[2]);}
 const keys=all('MainParam'),descriptions=all('Desc'),values=all('Value');
 const parameters=keys.map((key,i)=>({key:key.toLowerCase(),description:descriptions[i]??key,value:Number(values[i])}));
 if(!first('BoxNo')||!parameters.length||parameters.some(p=>!Number.isFinite(p.value)))throw Error('รหัสหรือพารามิเตอร์หลักไม่สมบูรณ์');
 const functions:Record<string,MathFunction>=Object.create(null);all('CustomFunc').forEach((name,i)=>{functions[name.toLowerCase()]={parameters:(all('Params')[i]??'').split(',').map(p=>p.trim().toLowerCase()),expression:all('Detail')[i]??''};});
 const body=first('Body').replace(/\/\/[^\r\n]*/g,''),primitives:ZwPrimitive[]=[];const pattern=/(\d+)\|([^|\r\n]+)\|([A-Za-z]+):([^;]*);/g;
 let m:RegExpExecArray|null,last=0;const unparsedBody:string[]=[];
 while((m=pattern.exec(body))){if(body.slice(last,m.index).trim())unparsedBody.push(body.slice(last,m.index).trim());primitives.push({id:m[1],style:m[2],kind:m[3],indices:m[4].split(',').map(v=>Number(v.trim()))});last=pattern.lastIndex;}
 if(body.slice(last).trim())unparsedBody.push(body.slice(last).trim());
 if(!primitives.length||primitives.some(p=>p.indices.some(i=>!Number.isInteger(i)||i<0)))throw Error('รายการเส้นไม่สมบูรณ์');
 const surfaces:ZwSurface[]=[];let surface:ZwSurface|undefined;
 for(const field of fields){if(field.name==='ID'){surface={id:field.value,parent:'',contours:[],cover:'',axis:[],angles:''};surfaces.push(surface);}else if(surface){if(field.name==='Base')surface.parent=field.value;if(field.name==='Contant')surface.contours=field.value.split(';').map(v=>v.split(',').filter(Boolean));if(field.name==='Cover')surface.cover=field.value;if(field.name==='FoldLine')surface.axis=field.value.split(',').map(Number);if(field.name==='Angle')surface.angles=field.value;}}
 if(surfaces.length>1000||primitives.length>20000||first('ValueCodes').length>2_000_000)throw Error('โครงสร้างใหญ่เกินขอบเขตการพรีวิว');
 return {format:'zwbox/1',code:first('BoxNo'),name:first('BoxName'),fields,parameters,defaults,functions,relations:first('OrgRelations'),valueCodes:splitArguments(first('ValueCodes')),primitives,surfaces,unparsedBody};
}
type Rule={condition:string;lock:boolean;statements:string[]};
export function zwParameterChoices(document:ZwDocument,key:string):number[]{
 if(!key.startsWith('sty'))return [];
 const options=new Set([document.defaults[key]??document.parameters.find(p=>p.key===key)?.value??0]);
 const pattern=new RegExp('\\b'+key+'\\s*=\\s*(\\d+)\\s*\\$','gi');
 for(const match of document.relations.matchAll(pattern))options.add(Number(match[1]));
 return options.size>1?[...options].sort((a,b)=>a-b):[];
}
function rulesFor(source:string):Rule[]{
 const rules:Rule[]=[];for(const line of source.replace(/\/\/[^\r\n]*/g,'').replace(/\r\n?/g,'\n').split('\n').map(l=>l.trim()).filter(Boolean)){
  if(line.includes('$')){const index=line.indexOf('$'),condition=line.slice(0,index).trim();rules.push({condition:/^lock$/i.test(condition)?'':condition,lock:/^lock$/i.test(condition),statements:line.slice(index+1).split(';').map(s=>s.trim()).filter(Boolean)});}
  else {if(!rules.length)throw Error('เงื่อนไขพารามิเตอร์ไม่สมบูรณ์');rules.at(-1)!.statements.push(...line.split(';').map(s=>s.trim()).filter(Boolean));}
 }return rules;
}
export function calculateZwbox(document:ZwDocument,overrides:Record<string,number>={},basis:'crease'|'inside'|'outside'='crease'){
 const rules=rulesFor(document.relations),values:Record<string,number>=Object.assign(Object.create(null),document.defaults),findings:ZwFinding[]=[],sourceConstraintFindings:ZwFinding[]=[];
 const primary=Object.fromEntries(document.parameters.map(p=>[p.key,overrides[p.key]??document.defaults[p.key]??p.value]));
 if(Object.keys(overrides).some(k=>!document.parameters.some(p=>p.key===k))||Object.values(primary).some(v=>!Number.isFinite(v)||v<0||v>10000))throw Error('พารามิเตอร์หลักอยู่นอกช่วงที่รองรับ');
 for(const key of Object.keys(primary))if(key.startsWith('sty')){const options=zwParameterChoices(document,key);if(!Number.isInteger(primary[key])||(options.length&&!options.includes(primary[key])))throw Error('รูปแบบที่ยังไม่รองรับสำหรับ '+key);}
 // Remove derived cached values: a resize must resolve dependencies again.
 for(const rule of rules)if(!rule.condition)for(const statement of rule.statements){const m=/^([A-Za-z_]\w*)\s*=\s*(?![=\[])(.+)$/.exec(statement);if(m)delete values[m[1].toLowerCase()];}
 const thickness=primary.cal??document.defaults.cal??.5,materialResolution=sourceMaterialSplit(thickness,document.defaults);
 Object.assign(values,{inner:materialResolution.inner,outer:materialResolution.outer},primary);
 for(const [key,value] of Object.entries(primary))if(key!=='cal')values['in'+key]=value;
 const context={values,functions:document.functions,basis:basis==='inside'?1:basis==='outside'?2:3};
 const compare=(statement:string)=>{
  const chunks:string[]=[],operators:string[]=[];let start=0,depth=0;
  for(let i=0;i<statement.length;i++){
   if('(['.includes(statement[i]))depth++;if(')]'.includes(statement[i]))depth--;
   if(!depth&&/[<>]/.test(statement[i])){chunks.push(statement.slice(start,i));let op=statement[i];if(statement[i+1]==='=')op+=statement[++i];operators.push(op);start=i+1;}
  }
  if(!operators.length)return null;chunks.push(statement.slice(start));
  const operands=chunks.map(c=>evaluateExpression(c,context));return operators.every((op,i)=>op.startsWith('<')?operands[i]<=operands[i+1]+1e-7:operands[i]>=operands[i+1]-1e-7);
 };
 let errors=new Map<string,string>(),converged=false;
 for(let pass=0;pass<24;pass++){
  const before=JSON.stringify(Object.entries(values).sort()),pending=new Map<string,string>();
  for(const rule of rules){try{if(rule.condition&&!evaluateExpression(rule.condition,context))continue;}catch(error){pending.set(rule.condition,String(error));continue;}
   for(const statement of rule.statements){const assignment=/^([A-Za-z_]\w*)\s*=\s*(?![=\[])(.+)$/.exec(statement);if(!assignment)continue;
    try{values[assignment[1].toLowerCase()]=evaluateExpression(assignment[2],context);}catch(error){pending.set(statement,error instanceof Error?error.message:String(error));}
   }
  }
  errors=pending;if(before===JSON.stringify(Object.entries(values).sort())){converged=true;break;}
 }
 if(!converged)findings.push({code:'RELATIONS_NOT_CONVERGED',message:'สมการยังไม่ลู่เข้าในขอบเขตที่กำหนด'});
 for(const [objectId,message] of errors)findings.push({code:'RELATION_UNRESOLVED',objectId,message});
 // Lock ranges are inclusive editor limits in this importer; inequalities remain explicit findings.
 for(const rule of rules){if(rule.condition){try{if(!evaluateExpression(rule.condition,context))continue;}catch{continue;}}
  for(const statement of rule.statements){const range=/^([A-Za-z_]\w*)\s*=\s*\[(.*)\]$/.exec(statement);
   try{if(range){const [lo,hi]=splitArguments(range[2]).map(e=>evaluateExpression(e,context)),v=values[range[1].toLowerCase()];
     // A missing range target cannot pass by comparing undefined with bounds.
     // Numeric geometry may still be studied; this is a separate unresolved
     // source constraint, not an instruction to invent/rename the parameter.
     if(!Number.isFinite(v)){sourceConstraintFindings.push({code:'RANGE_TARGET_UNRESOLVED',objectId:range[1],message:`ไม่พบค่าของ ${range[1]} สำหรับตรวจข้อจำกัดต้นทาง ${statement}`});continue;}
     if(v<lo-1e-7||v>hi+1e-7)findings.push({code:'PARAMETER_RANGE',objectId:range[1],message:`${range[1]} ต้องอยู่ในช่วง ${lo}–${hi}`});}
    else if(rule.lock){const checked=compare(statement);if(checked===false)findings.push({code:'PARAMETER_CONSTRAINT',objectId:statement,message:'ขนาดนี้ไม่ผ่านเงื่อนไข '+statement});else if(checked===null&&!/^\w+\s*=/.test(statement))findings.push({code:'UNSUPPORTED_RELATION',objectId:statement,message:'เงื่อนไขนี้ยังไม่รองรับ'});}
    else if(!/^\w+\s*=/.test(statement))findings.push({code:'UNSUPPORTED_RELATION',objectId:statement,message:'คำสั่งสมการนี้ยังไม่รองรับ'});
   }catch(error){findings.push({code:'RANGE_UNRESOLVED',objectId:statement,message:String(error)});}
  }
 }
 const coordinates=document.valueCodes.map((code,index)=>{try{return evaluateExpression(code,context);}catch(error){findings.push({code:'COORDINATE_UNRESOLVED',objectId:String(index),message:error instanceof Error?error.message:String(error)});return NaN;}});
 return {values,coordinates,findings,sourceConstraintFindings,materialResolution,converged};
}
export {evaluateExpression} from './expression.ts';
