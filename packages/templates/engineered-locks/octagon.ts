import type {Hinge,OctagonCoupling,PackagingParameters,Point} from '../../packaging-format/src/index.ts';
import {buildTemplateDefinition,polygon,paperboardMaterial,type HingeSpec,type PanelSpec} from '../shared.ts';
import {octagonCornerAngles} from '../../folding/src/octagon-coupling.ts';
type XY=[number,number];
export type OctagonGluePair={earPanelId:string;receiverPanelId:string;earPatch:Point[];receiverPatch:Point[];bondFromProgress:.35;faceZ:number};
/** Separate, authored engineering candidate: trimmed long walls, chamfer walls,
 * eight filler gussets and eight glue ears. The ear bonds after factory folding;
 * it is not a fictional crease between the ear and its receiver wall.
 */
export function generatePregluedOctagon(p:PackagingParameters){
 const {length:l,width:w,height:h,boardThickness:t}=p,c=.24*Math.min(l,w),earWidth=Math.min(h*.15,6);
 if(Object.values(p).some(v=>!Number.isFinite(v)||v<=0)||Math.min(l-2*c,w-2*c)<2.7*h||h<8*t)throw Error('Octagonal gussets require long walls ≥ 2.7 × height and height ≥ 8 × caliper');
 const base='panel:base:positive-z',profile:XY[]=[[c,0],[l-c,0],[l,c],[l,w-c],[l-c,w],[c,w],[0,w-c],[0,c]],panels:PanelSpec[]=[polygon(base,'Octagonal floor','body',profile)],hinges:HingeSpec[]=[],couplings=new Map<string,OctagonCoupling>(),gluePairs:OctagonGluePair[]=[];
 const addHinge=(id:string,parent:string,child:string,start:XY,end:XY,role:OctagonCoupling['role'],mirror:1|-1=1)=>{
  const coupling:OctagonCoupling={kind:'octagon-gusset/1',role,mirror:(-mirror) as 1|-1};couplings.set(id,coupling);
  hinges.push({id,parentPanelId:parent,childPanelId:child,start,end,direction:'valley',sequence:role==='b'?0:1,targetAngle:-octagonCornerAngles(1)[role]*mirror});
 };
 const corners=new Map<number,{C:XY;D:XY;G:XY;scoreStart:XY;PB:XY;fillerTop:XY;ear:XY[];landing:XY[];mirror:1|-1;a:number;b:number}>();
 for(let i=0;i<8;i++){
  const C=profile[i],ai=i%2===0?i:(i+7)%8,bi=i%2===0?(i+7)%8:i,A=profile[ai],E=profile[(ai+1)%8],length=Math.hypot(E[0]-A[0],E[1]-A[1]);
  const e:XY=[(E[0]-A[0])/length,(E[1]-A[1])/length],n:XY=[e[1],-e[0]],away:XY=i===ai?e:[-e[0],-e[1]],mirror=(away[0]*n[1]-away[1]*n[0])>0?1:-1;
  const map=([x,y]:XY):XY=>[C[0]+x*away[0]+y*n[0],C[1]+x*away[1]+y*n[1]];
  const D:XY=[h,h],G:XY=[h/2,(1+Math.SQRT2)*h/2],q=(u:number):XY=>[D[0]+u*(G[0]-D[0]),D[1]+u*(G[1]-D[1])],u=q(.2),v=q(.8),normal:XY=[Math.sin(Math.PI/8),Math.cos(Math.PI/8)],extend=(v:XY):XY=>[v[0]+normal[0]*earWidth,v[1]+normal[1]*earWidth];
  const ear:XY[]=[u,extend(u),extend(v),v],landing=ear.map(([x,y])=>map([y,x]));
  const relief=Math.min(.2,3*t/h),scoreStart=map([G[0]*relief,G[1]*relief]);
  corners.set(i,{C,D:map(D),G:map(G),scoreStart,PB:map([-h/Math.SQRT2,h/Math.SQRT2]),fillerTop:map([0,Math.SQRT2*h]),ear:[map([D[0]*relief,D[1]*relief]),map(D),map(u),map(extend(u)),map(extend(v)),map(v),map(G),scoreStart],landing,mirror,a:ai,b:bi});
  const point=([x,y]:XY,j:number):Point=>({id:`patch:${i}:${j}`,x,y});
  gluePairs.push({earPanelId:`panel:ear:${i}`,receiverPanelId:`panel:body:${ai+1}`,earPatch:ear.map(map).map(point),receiverPatch:landing.map(point),bondFromProgress:.35,faceZ:t/2});
 }
 for(let i=0;i<8;i++){
  const A=profile[i],B=profile[(i+1)%8],length=Math.hypot(B[0]-A[0],B[1]-A[1]),n:XY=[(B[1]-A[1])/length,-(B[0]-A[0])/length],id=`panel:body:${i+1}`;
  let pts:XY[];
  if(i%2===0){const start=corners.get(i)!,end=corners.get((i+1)%8)!;
   // Receiver material under the erected filler is removed, rather than
   // allowing two solid sheets to occupy the same neutral plane.
   const landingPoint=(corner:typeof start):XY=>{const d=corner.D,g=corner.G;const dx=d[0]-corner.C[0],dy=d[1]-corner.C[1];const ex=dx/Math.hypot(dx,dy),ey=dy/Math.hypot(dx,dy);const x=g[0]-corner.C[0],y=g[1]-corner.C[1],dot=x*ex+y*ey;return [corner.C[0]+2*dot*ex-x,corner.C[1]+2*dot*ey-y];};
   pts=[A,B,landingPoint(end),end.D,start.D,landingPoint(start)];
  }else pts=[A,B,[B[0]+h*n[0],B[1]+h*n[1]],[A[0]+h*n[0],A[1]+h*n[1]]];
  panels.push(polygon(id,i%2===0?'Trimmed long wall':'Chamfer wall','body',pts));
  addHinge(`hinge:preglued-octagon:wall:${i}`,base,id,A,B,i%2===0?'a':'b');
 }
 for(const [i,k] of corners){
  const filler=`panel:gusset:${i}`,ear=`panel:ear:${i}`;
  panels.push(polygon(filler,'Articulated corner filler '+(i+1),'flap',[k.C,k.PB,k.fillerTop,k.G,k.scoreStart]),polygon(ear,'Pre-glued corner ear '+(i+1),'glue',k.ear));
  addHinge(`hinge:preglued-octagon:gusset:${i}`,`panel:body:${k.b+1}`,filler,k.C,k.PB,'gusset',k.mirror);
  addHinge(`hinge:preglued-octagon:ear:${i}`,filler,ear,k.scoreStart,k.G,'ear',k.mirror);
 }
 const definition=buildTemplateDefinition({id:'template:octagon-preglued:v1',name:'Pre-glued fold-flat octagonal tray · engineering candidate',category:'tray',generator:'wapkerpac-preglued-octagon-study-v1',parameters:p,panels,hinges,rootPanelId:base,material:paperboardMaterial(t)});
 definition.hinges=definition.hinges.map(h=>({...h,thicknessOffset:t/2,octagonCoupling:couplings.get(h.id)!} as Hinge));
 return {definition,gluePairs};
}
