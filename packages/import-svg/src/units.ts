import type {Affine} from './transforms.ts';
export type SvgUnits={basis:'declared'|'unresolved';description:string};
/** Resolve the document viewport to mm; no guess when physical size is absent. */
export function svgDocumentUnits(a:Record<string,string>):{matrix:Affine;units:SvgUnits}{
 const length=(s?:string)=>{if(s===undefined)return null;const m=/^\s*([+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?)\s*(mm|cm|in|pt|px)?\s*$/i.exec(s);if(!m||!Number.isFinite(Number(m[1]))||Number(m[1])<=0)throw Error('SVG: ใช้ขนาดหน้าเอกสาร mm, cm, in, pt หรือ px ที่มากกว่า 0');return Number(m[1])*({mm:1,cm:10,in:25.4,pt:25.4/72,px:25.4/96}[m[2]?.toLowerCase()??'px']!);};
 const w=length(a.width),h=length(a.height);
 if(w===null||h===null)return {matrix:[1,0,0,1,0,0],units:{basis:'unresolved',description:'SVG ยังไม่ระบุขนาดหน้ากระดาษครบ พิกัดนี้ยังไม่ยืนยันว่าเป็น mm'}};
 if(!a.viewBox)return {matrix:[25.4/96,0,0,25.4/96,0,0],units:{basis:'declared',description:'SVG ไม่มี viewBox: แปลงพิกัด px ที่ 96 dpi เป็น mm'}};
 const v=a.viewBox.trim().split(/[\s,]+/).map(Number);if(v.length!==4||v.some(n=>!Number.isFinite(n))||v[2]<=0||v[3]<=0)throw Error('SVG viewBox ไม่ถูกต้อง');
 // WapkerPac vectors declare canonical mm; viewBox is a padded viewing frame,
 // not a new CAD origin. Keep exact authored coordinates for this round trip.
 if(a['data-units']==='mm'){if(Math.abs(w/v[2]-1)>1e-6||Math.abs(h/v[3]-1)>1e-6)throw Error('SVG ประกาศพิกัด mm แต่ขนาดหน้าเอกสารไม่ตรงกับ viewBox');return {matrix:[1,0,0,1,0,0],units:{basis:'declared',description:'SVG พิกัดเป็น mm แล้ว / คงจุดกำเนิด CAD เดิม'}};}
 let sx=w/v[2],sy=h/v[3],dx=0,dy=0;
 const aspect=a.preserveAspectRatio?.trim()??'xMidYMid meet';
 if(aspect!=='none'){const align=/^x(Min|Mid|Max)Y(Min|Mid|Max)(?:\s+meet)?$/.exec(aspect);if(!align)throw Error('SVG: ใช้ preserveAspectRatio แบบ meet หรือ none และยกเลิก clipping');sx=sy=Math.min(sx,sy);const factor={Min:0,Mid:.5,Max:1};dx=(w-v[2]*sx)*factor[align[1] as keyof typeof factor];dy=(h-v[3]*sy)*factor[align[2] as keyof typeof factor];}
 const matrix:Affine=[sx,0,0,sy,dx-v[0]*sx,dy-v[1]*sy];if(matrix.some(n=>!Number.isFinite(n)))throw Error('SVG: ขนาดหน้าเอกสารเกินช่วงที่รองรับ');
 return {matrix,units:{basis:'declared',description:'SVG แปลงขนาดหน้าเอกสารและ viewBox เป็น mm แล้ว'}};
}
