import type {PackagingParameters} from '../../packaging-format/src/index.ts';
import {buildTemplateDefinition,polygon,rectangle,paperboardMaterial,type HingeSpec,type PanelSpec,type TemplateGenerationOptions} from '../shared.ts';

type XY=[number,number];
export function snapLockLayout(p:PackagingParameters){
 const {length:l,width:w,height:h,boardThickness:t}=p,c=Math.max(.6,t),strip=3*t,tongue=l*.36,reach=(l-tongue)/2-3*c;
 return {c,strip,tongue,notch:tongue+2*c,receiver:w*.72,notchStart:w/2-c,main:w/2,taper:w*.28-2*c,reach,
  engagement:Math.min(w*.18,h*.2),widths:[l,w,l,w-t],top:[0,t,2*t,t],bottom:[h,h-t,h-2*t,h-t]};
}

/** Preserve each short relief CUT next to a partial shared score. */
function splitEdges(panels:PanelSpec[],hinges:HingeSpec[]):PanelSpec[]{
 const points=[...panels.flatMap(p=>p.points),...hinges.flatMap(h=>[h.start,h.end])];
 return panels.map(p=>({...p,points:p.points.flatMap((a,i)=>{
  const b=p.points[(i+1)%p.points.length],dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy;
  const ts=[0,...points.filter(v=>Math.abs((v[0]-a[0])*dy-(v[1]-a[1])*dx)<1e-7).map(v=>((v[0]-a[0])*dx+(v[1]-a[1])*dy)/n).filter(t=>t>1e-8&&t<1-1e-8)].sort((a,b)=>a-b);
  return ts.filter((v,j)=>!j||v-ts[j-1]>1e-8).map(t=>[a[0]+dx*t,a[1]+dy*t] as XY);
 })}));
}

/** Authored scored 1-2-3-style lock. A real two-score Z neck puts its retaining
 * tongue one caliper beneath the notched receiver. No display layer offsets. */
export function generateScoredSnapLock(p:PackagingParameters,options:TemplateGenerationOptions={}){
 const {length:l,width:w,height:h,boardThickness:t,glueFlap:g}=p,a=snapLockLayout(p),{c}=a;
 if(Object.values(p).some(v=>!Number.isFinite(v)||v<=0))throw Error('Lock dimensions must be finite and positive');
 if(l<12*c||w<12*c||h<8*t||g<=t||g>=l-t||a.taper<=c||a.reach<=c||a.reach>=(l-a.tongue)/2-2*c)throw Error('Scored lock dimensions/caliper do not leave usable closure and tongue clearance');
 const panels:PanelSpec[]=[],hinges:HingeSpec[]=[],xs:number[]=[];let x=0;
 const hinge=(id:string,parent:string,child:string,start:XY,end:XY,direction:HingeSpec['direction'],sequence:number,extra:Partial<HingeSpec>={})=>hinges.push({id:'hinge:scored-snap:'+id,parentPanelId:parent,childPanelId:child,start,end,direction,sequence,...extra});
 for(let i=0;i<4;i++){
  const n=i+1,width=a.widths[i];xs.push(x);panels.push(rectangle(`panel:body:${n}`,`Wall ${n}`,'body',x,a.top[i],width,a.bottom[i]-a.top[i]));
  if(i)hinge('wall:'+n,`panel:body:${i}`,`panel:body:${n}`,[x,Math.max(a.top[i-1],a.top[i])],[x,Math.min(a.bottom[i-1],a.bottom[i])],'valley',1);
  x+=width;
 }
 panels.push(polygon('panel:glue','Inside side-seam glue lap','glue',[[x,t],[x+g,t+Math.min(2*t,g*.2)],[x+g,h-t-Math.min(2*t,g*.2)],[x,h-t]]));
 hinge('seam','panel:body:4','panel:glue',[x,t],[x,h-t],'valley',0);

 const n=a.notch/2,m=l/2,yr=a.bottom[0];
 panels.push(polygon('panel:lock:receiver','First flap · notched receiver','flap',[[c,yr],[l-c,yr],[l-c,yr+a.receiver],[m+n,yr+a.receiver],[m+n,yr+a.notchStart],[m-n,yr+a.notchStart],[m-n,yr+a.receiver],[c,yr+a.receiver]]));
 hinge('receiver','panel:body:1','panel:lock:receiver',[c,yr],[l-c,yr],'mountain',3);
 for(const i of [1,3]){
  const x=xs[i],width=a.widths[i],y=a.bottom[i],id='panel:lock:minor:'+i;
  const shape:XY[]=i===1?[[c,0],[width-c,0],[a.receiver+3*c,a.reach],[c,a.reach]]:[[c,0],[width-c,0],[width-c,a.reach],[w-a.receiver-3*c,a.reach]];
  panels.push(polygon(id,'Second flap · side support '+(i===1?'right':'left'),'flap',shape.map(([u,v])=>[x+u,y+v])));
  hinge('minor:'+i,`panel:body:${i+1}`,id,[x+c,y],[x+width-c,y],'mountain',2);
 }
 const xm=xs[2],ym=a.bottom[2],left=xm+(l-a.tongue)/2,right=xm+(l+a.tongue)/2;
 panels.push(polygon('panel:lock:main','Third flap · relieved main flap','flap',[[xm+c,ym],[xm+l-c,ym],[right,ym+a.taper],[right,ym+a.main],[left,ym+a.main],[left,ym+a.taper]]));
 hinge('main','panel:body:3','panel:lock:main',[xm+c,ym],[xm+l-c,ym],'mountain',5);
 panels.push(rectangle('panel:lock:step','Two-score locking neck','flap',left,ym+a.main,a.tongue,a.strip));
 hinge('step','panel:lock:main','panel:lock:step',[left,ym+a.main],[right,ym+a.main],'valley',4);
 panels.push(rectangle('panel:lock:tongue','Under-receiver retaining tongue','flap',left,ym+a.main+a.strip,a.tongue,a.engagement));
 hinge('tongue','panel:lock:step','panel:lock:tongue',[left,ym+a.main+a.strip],[right,ym+a.main+a.strip],'mountain',4);

 const lid=w-2*c,tuck=Math.min(w*.25,h*.25,25),dust=Math.min(w*.4,l*.22,h*.3);
 panels.push(polygon('panel:top:lid','Top tuck lid','flap',[[c,0],[l-c,0],[l-c,-lid],[l-2*c,-lid],[2*c,-lid],[c,-lid]]));
 hinge('lid','panel:body:1','panel:top:lid',[c,0],[l-c,0],'valley',8);
 panels.push(polygon('panel:tuck:top','Inside top tuck tongue','flap',[[2*c,-lid],[l-2*c,-lid],[l-3*c,-lid-tuck],[3*c,-lid-tuck]]));
 hinge('tuck','panel:top:lid','panel:tuck:top',[2*c,-lid],[l-2*c,-lid],'valley',7,{insertion:{lidHingeId:'hinge:scored-snap:lid',preFoldAngle:125}});
 for(const i of [1,3]){
  const x=xs[i],width=a.widths[i],id='panel:top:dust:'+i,stub=c*.4,notch=Math.max(6*c,tuck*.4);
  let shape:XY[]=[[c,0],[width-c,0],[width-c,-stub],[width-notch,-stub],[width-notch,-dust],[2*c,-dust]];
  if(i===3)shape=shape.map(([u,v])=>[width-u,v]);
  panels.push(polygon(id,'Top dust flap '+(i+1),'flap',shape.map(([u,v])=>[x+u,v+a.top[i]])));
  hinge('dust:'+i,`panel:body:${i+1}`,id,[x+c,a.top[i]],[x+width-c,a.top[i]],'valley',6);
 }
 const d=buildTemplateDefinition({id:'template:snap-lock:v2',name:'Scored Snap-Lock Bottom Carton',category:'folding-carton',generator:'openpack-scored-snap-lock-v1',parameters:p,panels:splitEdges(panels,hinges),hinges,rootPanelId:'panel:body:1',options,material:paperboardMaterial(t)});
 d.hinges=d.hinges.map(h=>({...h,thicknessOffset:0,...(h.sequence>=6?{}:{motionTrack:[{progress:0,angle:0},...(h.sequence?[{progress:h.sequence/9,angle:0}]:[]),{progress:(h.sequence+1)/9,angle:h.targetAngle},{progress:1,angle:h.targetAngle}]})}));return d;
}
