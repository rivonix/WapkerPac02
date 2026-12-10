import type {Point,Segment,SegmentSemantic} from '../../packaging-format/src/index.ts';
import {curvePoint} from '../../geometry/src/curves.ts';
import {transformed} from '../../import-svg/src/transforms.ts';
export type DxfEntityType='LINE'|'LWPOLYLINE'|'POLYLINE'|'ARC'|'CIRCLE'|'SPLINE'|'ELLIPSE';
export type ImportedDxfSegment=Segment&{sourceEntity:DxfEntityType;layer?:string};
type Pair={code:number;value:string};
function pairs(source:string):Pair[]{
 if(source.length>16*1024*1024)throw Error('DXF exceeds 16 MiB analysis budget');
 const lines=source.replace(/^\uFEFF/,'').replace(/\r/g,'').split('\n');while(lines.length&&!lines.at(-1)!.trim())lines.pop();
 if(lines.length%2)throw Error('Incomplete DXF group pair');
 const out:Pair[]=[];for(let i=0;i<lines.length;i+=2){const code=Number(lines[i].trim());if(!lines[i].trim()||!Number.isInteger(code)||code<0||code>1071)throw Error('Invalid DXF group code');out.push({code,value:lines[i+1].trim()});}return out;
}
function number(items:Pair[],code:number,fallback?:number):number{
 const item=items.find(p=>p.code===code);if(!item){if(fallback!==undefined)return fallback;throw Error('Missing DXF field '+code);}
 if(!item.value||!Number.isFinite(Number(item.value)))throw Error('Invalid DXF numeric field '+code);return Number(item.value);
}
function planar(items:Pair[],ellipse=false){
 if(number(items,210,0)!==0||number(items,220,0)!==0||!(ellipse?[-1,1]:[1]).includes(number(items,230,1))||items.some(p=>[30,31,38,39].includes(p.code)&&number([p],p.code)!==0))throw Error('Unsupported non-planar DXF geometry or extrusion');
}
type Vertex={x:number;y:number;bulge:number};
function vertex(items:Pair[]):Vertex{planar(items);if(number(items,40,0)!==0||number(items,41,0)!==0)throw Error('Polyline widths need explicit outline conversion');return {x:number(items,10),y:number(items,20),bulge:number(items,42,0)};}
function readEntities(data:Pair[]){
 const segments:ImportedDxfSegment[]=[],unsupported:Record<string,number>={};let counter=0,index=0,section='';const hasSections=data.some(p=>p.code===0&&p.value.toUpperCase()==='SECTION');
 const record=()=>{const items:Pair[]=[];index++;while(index<data.length&&data[index].code!==0)items.push(data[index++]);return items;};
 const add=(type:DxfEntityType,layer:string|undefined,a:{x:number;y:number},b:{x:number;y:number},curve?:Segment['curve'])=>{
  if(++counter>50000)throw Error('DXF exceeds 50000 segment analysis budget');
  if(![a.x,a.y,b.x,b.y].every(Number.isFinite))throw Error('Non-finite DXF coordinate');
  const id='dxf:'+counter;segments.push({id,semantic:'construction',start:{id:id+':a',x:a.x,y:a.y},end:{id:id+':b',x:b.x,y:b.y},sourceEntity:type,layer,curve});
 };
 const poly=(type:'LWPOLYLINE'|'POLYLINE',layer:string|undefined,vertices:Vertex[],closed:boolean)=>{
  const count=closed?vertices.length:vertices.length-1;
  for(let i=0;i<count;i++){const a=vertices[i],b=vertices[(i+1)%vertices.length],bulge=a.bulge,chord=Math.hypot(b.x-a.x,b.y-a.y);
   if(!Number.isFinite(bulge)||Math.abs(bulge)>1e6)throw Error('Invalid or unsupported DXF bulge');
   if(chord<=1e-12){if(bulge!==0)throw Error('Bulged DXF edge has coincident endpoints');continue;}
   if(bulge===0)add(type,layer,a,b);
   else {const k=(1-bulge*bulge)/(4*bulge),center:Point={id:'dxf:bulge-center',x:(a.x+b.x)/2-(b.y-a.y)*k,y:(a.y+b.y)/2+(b.x-a.x)*k};if(!Number.isFinite(center.x)||!Number.isFinite(center.y))throw Error('DXF bulge exceeds finite geometry range');add(type,layer,{x:a.x,y:a.y},{x:b.x,y:b.y},{kind:'arc',center,clockwise:bulge>0});}
  }
 };
 while(index<data.length){
  if(data[index].code!==0){index++;continue;}
  const type=data[index].value.toUpperCase();
  if(type==='SECTION'){const r=record();section=r.find(p=>p.code===2)?.value.toUpperCase()??'';continue;}
  if(type==='ENDSEC'){record();section='';continue;}
  if(hasSections&&section!=='ENTITIES'){record();continue;}
  const entity=record(),layer=entity.find(p=>p.code===8)?.value;
  if(type==='POLYLINE'){
   planar(entity);if(number(entity,40,0)!==0||number(entity,41,0)!==0)throw Error('Polyline widths need explicit outline conversion');if(number(entity,70,0)&(2|4|8|16|64))throw Error('Unsupported fitted/3D/mesh POLYLINE');
   const vertices:Vertex[]=[];while(index<data.length&&data[index].code===0&&data[index].value.toUpperCase()==='VERTEX'){const v=record();if(number(v,70,0)!==0)throw Error('Unsupported POLYLINE vertex flags');vertices.push(vertex(v));}
   if(index<data.length&&data[index].code===0&&data[index].value.toUpperCase()==='SEQEND')record();
   poly(type,layer,vertices,Boolean(number(entity,70,0)&1));continue;
  }
  if(type==='LWPOLYLINE'){
   planar(entity);if(number(entity,43,0)!==0)throw Error('Polyline widths need explicit outline conversion');const vertices:Vertex[]=[];let current:Pair[]=[];
   for(const pair of entity){if(pair.code===10){if(current.length)vertices.push(vertex(current));current=[pair];}else if(current.length)current.push(pair);}
   if(current.length)vertices.push(vertex(current));const declared=number(entity,90,vertices.length);if(declared!==vertices.length)throw Error('DXF polyline vertex count does not match');poly(type,layer,vertices,Boolean(number(entity,70,0)&1));continue;
  }
  if(type==='LINE'){planar(entity);add(type,layer,{x:number(entity,10),y:number(entity,20)},{x:number(entity,11),y:number(entity,21)});continue;}
  if(type==='ARC'||type==='CIRCLE'){
   planar(entity);const center:Point={id:'dxf:center',x:number(entity,10),y:number(entity,20)},r=number(entity,40);if(r<=0)throw Error('Invalid DXF circle/arc radius');
   const start=type==='CIRCLE'?0:number(entity,50)*Math.PI/180,end=type==='CIRCLE'?Math.PI*2:number(entity,51)*Math.PI/180;
   if(type==='ARC'&&end===start)throw Error('Degenerate DXF ARC; use CIRCLE for a full circle');
   const a={x:center.x+r*Math.cos(start),y:center.y+r*Math.sin(start)},full=Math.abs(Math.abs(end-start)-Math.PI*2)<1e-10,b=full?{...a}:{x:center.x+r*Math.cos(end),y:center.y+r*Math.sin(end)};
   add(type,layer,a,b,{kind:'arc',center,clockwise:true});continue;
  }
  if(type==='ELLIPSE'){
   planar(entity,true);const cx=number(entity,10),cy=number(entity,20),mx=number(entity,11),my=number(entity,21),ratio=number(entity,40),start=number(entity,41),end=number(entity,42),radius=Math.hypot(mx,my),tau=2*Math.PI,sign=number(entity,230,1);
   if(radius<=0||ratio<=0||ratio>1||end===start||Math.abs(end-start)>tau+1e-8)throw Error('Unsupported or invalid planar DXF ellipse');
   const sweep=Math.abs(Math.abs(end-start)-tau)<1e-8?tau:((end-start)%tau+tau)%tau,curve:NonNullable<Segment['curve']>={kind:'ellipse',center:{id:'dxf:center',x:cx,y:cy},radiusX:radius,radiusY:radius*ratio,rotation:Math.atan2(my,mx),startAngle:sign*start,sweepAngle:sign*sweep};
   const s:Segment={id:'dxf:ellipse',semantic:'construction',start:{id:'a',x:0,y:0},end:{id:'b',x:0,y:0},curve};add(type,layer,curvePoint(s,0),curvePoint(s,1),curve);continue;
  }
  if(type==='SPLINE'){
   planar(entity);const knots=entity.filter(p=>p.code===40).map(p=>number([p],40)),weights=entity.filter(p=>p.code===41).map(p=>number([p],41)),xs=entity.filter(p=>p.code===10).map(p=>number([p],10)),ys=entity.filter(p=>p.code===20).map(p=>number([p],20));
   if(number(entity,71)!==3||xs.length!==4||ys.length!==4||knots.length!==8||knots[0]>=knots[4]||!knots.slice(0,4).every(k=>k===knots[0])||!knots.slice(4).every(k=>k===knots[4])||weights.some(w=>w!==1)||number(entity,74,0)!==0)throw Error('Only non-rational cubic Bezier SPLINE is supported');
   const point=(i:number)=>({id:'dxf:spline:'+i,x:xs[i],y:ys[i]});add(type,layer,point(0),point(3),{kind:'bezier',control1:point(1),control2:point(2)});continue;
  }
  if(!['EOF','SEQEND'].includes(type))unsupported[type]=(unsupported[type]??0)+1;
 }
 return {segments,unsupported};
}
/** Compatibility reader: raw CAD coordinates and source units. */
export function parseDxf(source:string):ImportedDxfSegment[]{return readEntities(pairs(source)).segments;}
const units:Record<number,{name:string;scale:number}>={1:{name:'inch',scale:25.4},2:{name:'foot',scale:304.8},4:{name:'mm',scale:1},5:{name:'cm',scale:10},6:{name:'m',scale:1000}};
export type DxfImportResult={segments:ImportedDxfSegment[];groups:Array<{name:string;semantic:SegmentSemantic;confidence:number;requiresConfirmation:boolean;count:number}>;warnings:string[];units:{code:number;name:string;scaleToMm:number|null;basis:'declared'|'user-specified'|'unresolved'};unsupportedEntities:Record<string,number>};
/** Analysis reader: declared units -> mm and CAD Y-up -> canonical Y-down. */
export function parseDxfDocument(source:string,unitlessUnit?:'mm'|'inch'|'cm'|'m'):DxfImportResult{
 const data=pairs(source),{segments:raw,unsupported}=readEntities(data),headers:number[]=[];let inHeader=false;
 for(let i=0;i<data.length;i++){const p=data[i];if(p.code===0&&p.value.toUpperCase()==='SECTION')inHeader=data[i+1]?.code===2&&data[i+1].value.toUpperCase()==='HEADER';if(p.code===0&&p.value.toUpperCase()==='ENDSEC')inHeader=false;if(inHeader&&p.code===9&&p.value==='$INSUNITS'){if(data[i+1]?.code!==70)throw Error('Invalid DXF INSUNITS declaration');headers.push(number([data[i+1]],70));}}
 if(new Set(headers).size>1)throw Error('Conflicting DXF INSUNITS declarations');const code=headers[0]??0,declared=units[code],manual=code===0&&unitlessUnit?Object.values(units).find(u=>u.name===unitlessUnit):undefined,unit=declared??manual;
 if(code!==0&&!declared)throw Error('Unsupported DXF source unit code '+code);
 const resultUnits:DxfImportResult['units']={code,name:unit?.name??'unitless',scaleToMm:unit?.scale??null,basis:declared?'declared':manual?'user-specified':'unresolved'},warnings:string[]=[];
 if(!unit)warnings.push('DXF ไม่ระบุหน่วย: เลือกหน่วยต้นทางก่อนใช้ระยะเป็นมิลลิเมตร');
 if(Object.keys(unsupported).length)warnings.push('ยังไม่อ่าน entity: '+Object.entries(unsupported).map(([name,count])=>name+' ('+count+')').join(', '));
 const groups=new Map<string,DxfImportResult['groups'][number]>();
 const segments=raw.map(s=>{const name=s.layer??'Ungrouped',semantic:SegmentSemantic=/\b(cut|die|knife|contour)\b/i.test(name)?'cut':/\b(crease|fold)\b/i.test(name)?'crease':/\bscore\b/i.test(name)?'score':/\b(perf|perforation)\b/i.test(name)?'perforation':'construction',confidence=semantic==='construction'?.25:.96;
  const segment={...s,...(unit?transformed(s,[unit.scale,0,0,-unit.scale,0,0])[0]:{}),semantic},c=segment.curve,points=[segment.start,segment.end,...(c?.kind==='bezier'?[c.control1,c.control2]:c?[c.center]:[])];if(points.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))throw Error('DXF unit conversion exceeds finite geometry range');const key=name+':'+semantic,g=groups.get(key);if(g)g.count++;else groups.set(key,{name,semantic,confidence,requiresConfirmation:confidence<.8,count:1});return segment;
 });
 if(!segments.length)warnings.push('ไม่พบเส้น DXF ที่รองรับ');if(segments.some(s=>s.semantic==='construction'))warnings.push('ยืนยัน layer ที่ยังไม่ทราบว่าเป็นเส้นตัดหรือเส้นพับ');
 return {segments,groups:[...groups.values()],warnings,units:resultUnits,unsupportedEntities:unsupported};
}
