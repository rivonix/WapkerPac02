import type {OpenPackDefinition,Point,Segment,Panel,Hinge,PanelRegion,CreaseConnection} from '../../packaging-format/src/index.ts';
import {sampleSegment,segmentExtrema,curvePoint} from '../../geometry/src/curves.ts';
import {calculateZwbox,evaluateExpression,type ZwDocument,type ZwFinding} from './index.ts';
const point=(x:number,y:number,id='source'):Point=>({id,x,y});
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
export function buildZwboxPreview(document:ZwDocument,overrides:Record<string,number>={},basis:'crease'|'inside'|'outside'='crease'){
 const calculation=calculateZwbox(document,overrides,basis),findings:ZwFinding[]=[...calculation.findings],segments:Segment[]=[],parts=new Map<string,Segment[]>();
 for(const part of document.unparsedBody??[])findings.push({code:'UNPARSED_BODY',message:'ข้อมูลเส้นบางส่วนยังไม่รองรับ: '+part.slice(0,80)});
 if(new Set(document.primitives.map(p=>p.id)).size!==document.primitives.length)findings.push({code:'DUPLICATE_PRIMITIVE',message:'มีรหัสเส้นซ้ำในไฟล์'});
 const p=(values:number[],index:number,id:string)=>point(values[index],values[index+1],id);
 for(const primitive of document.primitives){
  if(!['S','D'].includes(primitive.style))findings.push({code:'UNKNOWN_LINE_STYLE',objectId:primitive.id,message:'ชนิดเส้นต้นทางยังไม่รองรับ: '+primitive.style});
  const values=primitive.indices.map(i=>calculation.coordinates[i]);
  if(values.some(v=>!Number.isFinite(v))){findings.push({code:'INVALID_PRIMITIVE',objectId:primitive.id,message:'พิกัดเส้นยังคำนวณไม่ครบ'});continue;}
  const semantic=primitive.style==='S'?'cut':primitive.style==='D'?'crease':'construction';const made:Segment[]=[];
  const line=(a:Point,b:Point,index=0)=>{if(distance(a,b)>1e-7)made.push({id:`zw:${primitive.id}:${index}`,start:a,end:b,semantic});};
  if(primitive.kind==='L'&&values.length===4)line(p(values,0,primitive.id+':a'),p(values,2,primitive.id+':b'));
  else if(primitive.kind==='PL'&&values.length%2===0)for(let i=0;i<values.length-2;i+=2)line(p(values,i,primitive.id+':'+i),p(values,i+2,primitive.id+':'+(i+2)),i);
  else if(primitive.kind==='C'&&values.length===5){
   const [cx,cy,r,start,end]=values,angle=(v:number)=>v*Math.PI/180;
   if(r<0)findings.push({code:'NEGATIVE_RADIUS',objectId:primitive.id,message:'รัศมีติดลบยังไม่รองรับ'});
   else if(r>1e-7&&Math.abs(end-start)>1e-7){const sweep=((end-start)%360+360)%360||360,count=Math.max(1,Math.ceil(sweep/179));
    for(let i=0;i<count;i++){const a=angle(start+sweep*i/count),b=angle(start+sweep*(i+1)/count);
     made.push({id:`zw:${primitive.id}:${i}`,semantic,start:point(cx+r*Math.cos(a),cy-r*Math.sin(a),primitive.id+':a'+i),end:point(cx+r*Math.cos(b),cy-r*Math.sin(b),primitive.id+':b'+i),curve:{kind:'arc',center:point(cx,cy),clockwise:false}});
    }
   }
  }else if(primitive.kind==='CUR'&&values.length===10){
   // REA NShape.CurveToLines: origin plus four relative cubic points.
   // Preserve the cubic analytically; only the panel mesh is tessellated.
   const relative=(n:number)=>point(values[0]+values[n],values[1]+values[n+1],primitive.id+':curve:'+n);
   const start=relative(2),end=relative(8),control1=relative(4),control2=relative(6);
   if([end,control1,control2].some(v=>distance(v,start)>1e-7))made.push({id:`zw:${primitive.id}:0`,semantic,start,end,curve:{kind:'bezier',control1,control2}});
  }else if(primitive.kind==='EL'&&values.length===8){
   const [cx,cy,mx,my,ratio,start,end,normal]=values,tau=2*Math.PI,radius=Math.hypot(mx,my);
   // EL interchange: center, axis vector (Cartesian y-up), axis ratio,
   // start/end radians and normal Z. Equal parameters deactivate a source variant.
   if(Math.abs(end-start)>1e-9){
    if(radius<=1e-7||ratio<=0||Math.abs(Math.abs(normal)-1)>1e-7)findings.push({code:'INVALID_ELLIPSE',objectId:primitive.id,message:'แกน อัตราส่วน หรือทิศทางวงรีไม่ถูกต้อง'});
    else {
     const sweep=Math.abs(Math.abs(end-start)-tau)<1e-8?tau:((end-start)%tau+tau)%tau;
     const segment:Segment={id:`zw:${primitive.id}:0`,semantic,start:point(0,0),end:point(0,0),curve:{kind:'ellipse',center:point(cx,cy),radiusX:radius,radiusY:radius*ratio,rotation:Math.atan2(-my,mx),startAngle:normal<0?end:-start,sweepAngle:-sweep}};
     segment.start=curvePoint(segment,0);segment.end=curvePoint(segment,1);made.push(segment);
    }
   }
  }else findings.push({code:'UNSUPPORTED_PRIMITIVE',objectId:primitive.id,message:`${primitive.kind} (${values.length} ค่า) ต้องตรวจความหมายเพิ่ม`});
  parts.set(primitive.id,made);segments.push(...made);
 }
 const panels:Panel[]=[],hinges:Hinge[]=[],roots=document.surfaces.filter(s=>!s.parent);
 const parents=new Map(document.surfaces.map(s=>[s.id,s.parent]));
 if(parents.size!==document.surfaces.length)findings.push({code:'DUPLICATE_SURFACE',message:'มีรหัสผิวซ้ำ'});
 for(const surface of document.surfaces){const seen=new Set<string>();let id=surface.id;while(id){if(seen.has(id)){findings.push({code:'FOLD_CYCLE',objectId:surface.id,message:'กราฟพับวนกลับเป็นวง'});break;}if(!parents.has(id)){findings.push({code:'MISSING_PARENT',objectId:id,message:'ไม่พบผิวฐาน'});break;}seen.add(id);id=parents.get(id)!;}}
 if(roots.length!==1||document.surfaces.some(s=>s.cover.trim()||/^H\d/i.test(s.id)))findings.push({code:'COMPOSITE_CONTOURS',message:'โครงสร้างมีช่องเจาะหรือหลายชิ้นส่วน ต้องยืนยันการจับคู่ contour ก่อนขึ้น 3D'});
 const key=(p:Point)=>`${Math.round(p.x*200)},${Math.round(p.y*200)}`;
 function outline(ids:string[],surface:string):PanelRegion[]|null{
  const edges:Point[][]=[],seen=new Set<string>();
  for(const id of ids){if(!parts.has(id)){findings.push({code:'MISSING_PRIMITIVE',objectId:surface,message:'ไม่พบเส้น '+id});return null;}
   for(const segment of parts.get(id)!){const pts=sampleSegment(segment,.05);if(pts.reduce((sum,p,i)=>sum+(i?distance(pts[i-1],p):0),0)<.005)continue;const edgeKey=[key(pts[0]),key(pts.at(-1)!)].sort().join('|')+(segment.curve?':curve:'+key(curvePoint(segment,.5)):'');if(!seen.has(edgeKey)){edges.push(pts);seen.add(edgeKey);}}
  }
  // Zero-width interior slits are production cuts, not missing outer boundary.
  // Peel only dangling mesh edges; every original cut remains in `segments`.
  let removed=true;while(removed){removed=false;const degree=new Map<string,number>();for(const edge of edges)for(const p of [edge[0],edge.at(-1)!])degree.set(key(p),(degree.get(key(p))??0)+1);for(let i=edges.length-1;i>=0;i--)if(degree.get(key(edges[i][0]))===1||degree.get(key(edges[i].at(-1)!))===1){edges.splice(i,1);removed=true;}}
  if(!edges.length)return null;
  const loops:Point[][]=[];
  while(edges.length){const polygon=[...edges.shift()!];
   while(distance(polygon[0],polygon.at(-1)!)>=.005){const last=polygon.at(-1)!,index=edges.findIndex(e=>distance(last,e[0])<.005||distance(last,e.at(-1)!)<.005);if(index<0)return null;const next=edges.splice(index,1)[0];if(distance(last,next[0])>=.005)next.reverse();polygon.push(...next.slice(1));}
   polygon.pop();if(polygon.length<3)return null;loops.push(polygon.map((p,i)=>({...p,id:`${surface}:${loops.length}:${i}`})));
  }
  const area=(polygon:Point[])=>Math.abs(polygon.reduce((s,p,i)=>{const q=polygon[(i+1)%polygon.length];return s+p.x*q.y-p.y*q.x;},0));loops.sort((a,b)=>area(b)-area(a));
  const contains=(point:Point,poly:Point[])=>{let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>point.y)!==(b.y>point.y)&&point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x)inside=!inside;}return inside;};
  // Every loop remains explicit. Classify nesting by parity; disjoint loops are
  // rigid components, not holes and not a polygon joined across empty space.
  const cross=(a:Point,b:Point,c:Point)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  const on=(a:Point,b:Point,c:Point)=>Math.abs(cross(a,b,c))<1e-8&&c.x>=Math.min(a.x,b.x)-1e-8&&c.x<=Math.max(a.x,b.x)+1e-8&&c.y>=Math.min(a.y,b.y)-1e-8&&c.y<=Math.max(a.y,b.y)+1e-8;
  for(let i=0;i<loops.length;i++)for(let j=0;j<i;j++)if(loops[i].some((a,k)=>loops[j].some((c,m)=>{const b=loops[i][(k+1)%loops[i].length],d=loops[j][(m+1)%loops[j].length];return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b);})))return null;
  const regions:PanelRegion[]=[],depths:number[]=[],owners:number[]=[];
  for(let i=0;i<loops.length;i++){
   const parent=loops.findLastIndex((loop,j)=>j<i&&contains(loops[i][0],loop));const depth=parent<0?0:depths[parent]+1;depths.push(depth);
   if(depth%2===0){owners.push(regions.length);regions.push({polygon:loops[i]});}
   else{owners.push(owners[parent]);(regions[owners[parent]].holes??=[]).push(loops[i]);}
  }
  return regions;
 }
 for(const surface of document.surfaces){
  const loops=outline(surface.contours.flat(),surface.id);
  if(!loops){findings.push({code:'OPEN_CONTOUR',objectId:surface.id,message:'ขอบผิวยังเชื่อมเป็นวงปิดที่ตรวจสอบได้ไม่ได้'});continue;}
  panels.push({id:'panel:'+surface.id,label:surface.id,role:surface.id.startsWith('M')?'body':'flap',...loops[0],components:loops.length>1?loops.slice(1):undefined,localOrigin:loops[0].polygon[0],parentHingeIds:[],childHingeIds:[]});
 }
 const maxFrames=Math.max(2,...document.surfaces.map(s=>s.angles.split('|').length));
 for(const surface of document.surfaces.filter(s=>s.parent)){
  try{
   if(surface.axis.length!==4)throw Error('ไม่มีแกนพับตรงที่สมบูรณ์');
   const values=surface.axis.map(i=>calculation.coordinates[i]);if(values.some(v=>!Number.isFinite(v)))throw Error('แกนพับยังคำนวณไม่ครบ');
   const axisStart=p(values,0,'axis:a'),axisEnd=p(values,2,'axis:b');if(distance(axisStart,axisEnd)<1e-7)throw Error('แกนพับมีความยาวเป็นศูนย์');
   const angles=surface.angles.split('|').map(a=>evaluateExpression(a,{values:calculation.values,functions:document.functions}));
   if(maxFrames>256||angles[0]!==0||angles.some(a=>Math.abs(a)>360))throw Error('ชุดมุมพับเกินขอบเขตหรือไม่ได้เริ่มจากแผ่นราบ');
   const motionTrack=angles.map((angle,i)=>({progress:i/(maxFrames-1),angle}));if(motionTrack.at(-1)!.progress<1)motionTrack.push({progress:1,angle:angles.at(-1)!});
   // Reuse only an exact, straight source crease (either endpoint order).
   // Keep the authored axis order: reversing it would reverse signed rotations.
   // Partial overlaps and curved creases are NOT interchangeable hinge axes.
   const crease=segments.find(s=>s.semantic==='crease'&&!s.curve&&(
    distance(s.start,axisStart)<=1e-7&&distance(s.end,axisEnd)<=1e-7||
    distance(s.start,axisEnd)<=1e-7&&distance(s.end,axisStart)<=1e-7));
   const id='hinge:'+surface.id,segmentId=crease?.id??'axis:'+surface.id;
   if(!crease)segments.push({id:segmentId,start:axisStart,end:axisEnd,semantic:'construction'});
   // REA: Show3D.FoldLine.GetCurrentAngle uses global maxAngleStep - 1 and
   // piecewise linear interpolation. Do not add an independent per-hinge ease.
   hinges.push({id,segmentId,parentPanelId:'panel:'+surface.parent,childPanelId:'panel:'+surface.id,axisStart,axisEnd,targetAngle:angles.at(-1)!,direction:'valley',sequence:Math.max(0,angles.findIndex(a=>a!==0)-1),thicknessOffset:0,motionTrack,motionInterpolation:'linear'});
  }catch(error){findings.push({code:'UNRESOLVED_HINGE',objectId:surface.id,message:error instanceof Error?error.message:String(error)});}
 }
 const ids=new Set(panels.map(p=>p.id));
 // A notched crease can have several physical line pieces but one rigid axis.
 // Require both source contours to own each piece; never bridge the cut gap.
 const contourSegments=new Map(document.surfaces.map(s=>[s.id,new Set(s.contours.flat().flatMap(id=>(parts.get(id)??[]).map(p=>p.id)))]));
 const onLine=(s:Segment,h:Hinge)=>{
  const dx=h.axisEnd.x-h.axisStart.x,dy=h.axisEnd.y-h.axisStart.y,len=Math.hypot(dx,dy);
  return !s.curve&&s.semantic==='crease'&&[s.start,s.end].every(p=>Math.abs((p.x-h.axisStart.x)*dy-(p.y-h.axisStart.y)*dx)/len<=1e-7);
 };
 for(const h of hinges){
  const parent=contourSegments.get(h.parentPanelId.slice(6)),child=contourSegments.get(h.childPanelId.slice(6));
  const extra=segments.filter(s=>s.id!==h.segmentId&&parent?.has(s.id)&&child?.has(s.id)&&onLine(s,h)).map(s=>s.id);
  if(extra.length)h.additionalSegmentIds=extra;
 }
 const assigned=new Set(hinges.flatMap(h=>[h.segmentId,...h.additionalSegmentIds??[]]));
 const creaseConnections:CreaseConnection[]=[];
 for(const s of segments.filter(s=>s.semantic==='crease'&&!s.curve&&!assigned.has(s.id))){
  const owners=document.surfaces.filter(surface=>contourSegments.get(surface.id)?.has(s.id)&&ids.has('panel:'+surface.id));
  // Preserve unambiguous shared material edges as loop constraints, NOT a
  // guessed adhesive/contact pair and NOT a second parent in the fold tree.
  if(owners.length===2)creaseConnections.push({segmentId:s.id,panelIds:['panel:'+owners[0].id,'panel:'+owners[1].id]});
 }
 for(const panel of panels){panel.parentHingeIds=hinges.filter(h=>h.childPanelId===panel.id).map(h=>h.id);panel.childHingeIds=hinges.filter(h=>h.parentPanelId===panel.id).map(h=>h.id);}
 for(const hinge of hinges)if(!ids.has(hinge.parentPanelId)||!ids.has(hinge.childPanelId))findings.push({code:'MISSING_SURFACE',objectId:hinge.id,message:'ผิวที่เชื่อมแกนพับยังสร้างไม่ครบ'});
 const allPoints=segments.flatMap(segmentExtrema).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
 const bounds=allPoints.length?{minX:Math.min(...allPoints.map(p=>p.x)),minY:Math.min(...allPoints.map(p=>p.y)),maxX:Math.max(...allPoints.map(p=>p.x)),maxY:Math.max(...allPoints.map(p=>p.y))}:null;
 const root=roots[0]?.id??'';
 // Source mapping is a study until line roles/units/assembly are independently verified.
 const definition:OpenPackDefinition|null=findings.length||!panels.length||hinges.length!==panels.length-1?null:{
  schemaVersion:'1.1.0',id:'import:zwbox:'+document.code,name:'Packmage '+document.code,category:'folding-carton',units:'mm',source:{type:'derived',provider:'user-imported Packmage',sourceId:document.code,importerVersion:'zwbox-4',confidence:.5},
  parameters:{length:calculation.values.l??100,width:calculation.values.w??100,height:calculation.values.d??100,boardThickness:calculation.values.cal??.5,glueFlap:calculation.values.g??10},geometry:{segments},lineGroups:Object.fromEntries(['cut','crease','score','perforation','construction','bleed','safe'].map(s=>[s,segments.filter(p=>p.semantic===s).map(p=>p.id)])) as OpenPackDefinition['lineGroups'],panels,hinges,...(creaseConnections.length?{creaseConnections}:{}),foldSequence:hinges.map(h=>h.id),artwork:[],material:{structural:{name:'Imported board study',category:'paperboard',thickness:calculation.values.cal??.5},appearance:{color:'#eee8dc',roughness:.65,metalness:0}},foldState:{progress:1,rootPanelId:'panel:'+root,staged:true},viewState:{mode:'split',splitRatio:.5,showGrid:false,showRuler:false,camera:{orbitX:-28,orbitY:-34,zoom:1,panX:0,panY:0}},metadata:{generator:'openpack-zwbox-study-4',generatedAt:'2026-10-17T00:00:00.000Z'}
 };
 return {document,calculation,segments,bounds,definition,findings,qualification:'engineering-study' as const};
}
