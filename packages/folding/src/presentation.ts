import type {OpenPackDefinition,Point3} from '../../packaging-format/src/index.ts';
import {panelRegions} from '../../packaging-format/src/index.ts';
import {multiply,panelCentroid,panelFoldLayerOffset,transformPoint,type FoldEvaluation,type Matrix4} from './index.ts';

/** Presentation transforms only. Never feed exploded/display offsets to CAD or assembly checks. */
export function presentationScene(d:OpenPackDefinition,fold:FoldEvaluation,explodeMm=0){
 const spread=Number.isFinite(explodeMm)?Math.max(0,Math.min(100,explodeMm)):0;
 const centers=d.panels.map(p=>panelCentroid(p,fold.transforms.get(p.id)!));
 const mean=centers.reduce((a,p)=>({x:a.x+p.x/centers.length,y:a.y+p.y/centers.length,z:a.z+p.z/centers.length}),{x:0,y:0,z:0});
 const transforms=new Map<string,Matrix4>(),points:Point3[]=[];
 const thickness=d.material.structural.thickness;
 for(const [i,panel] of d.panels.entries()){
  const m=fold.transforms.get(panel.id)!,shift=panelFoldLayerOffset(d,panel)*d.foldState.progress;
  let matrix=multiply(m,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,shift,1]);
  if(spread){const c=centers[i],dx=c.x-mean.x,dy=c.y-mean.y,dz=c.z-mean.z,length=Math.hypot(dx,dy,dz),amount=spread*(1+i/Math.max(1,d.panels.length-1));
   const direction=length>1e-8?{x:dx/length,y:dy/length,z:dz/length}:{x:m[8],y:m[9],z:m[10]};
   matrix=multiply([1,0,0,0,0,1,0,0,0,0,1,0,direction.x*amount,direction.y*amount,direction.z*amount,1],matrix);
  }
  transforms.set(panel.id,matrix);
  for(const region of panelRegions(panel))for(const p of region.polygon)for(const z of [-thickness/2,thickness/2])points.push(transformPoint(matrix,{...p,z}));
 }
 if(!points.length)throw Error('No panels for presentation');
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y),zs=points.map(p=>p.z);
 const center={x:(Math.min(...xs)+Math.max(...xs))/2,y:(Math.min(...ys)+Math.max(...ys))/2,z:(Math.min(...zs)+Math.max(...zs))/2};
 return {transforms,points,center};
}

/** Exact vertex envelope in camera coordinates, with margins at zoom=1.
 * Handles depth as well as aspect/FOV; user zoom/pan may intentionally crop.
 */
export function fitPresentationCamera(points:Point3[],width:number,height:number,fieldOfView=32,zoom=1){
 if(!points.length||![width,height,fieldOfView,zoom].every(Number.isFinite)||width<=0||height<=0||fieldOfView<15||fieldOfView>75||zoom<=0||points.some(p=>![p.x,p.y,p.z].every(Number.isFinite)))throw Error('Invalid presentation camera frame');
 const tangent=Math.tan(fieldOfView*Math.PI/360),aspect=width/height;
 let distance=1,halfHeight=1,minZ=Infinity,maxZ=-Infinity;
 for(const p of points){distance=Math.max(distance,p.z+Math.abs(p.x)/(tangent*aspect*.78),p.z+Math.abs(p.y)/(tangent*.72));halfHeight=Math.max(halfHeight,Math.abs(p.x)/(aspect*.78),Math.abs(p.y)/.72);minZ=Math.min(minZ,p.z);maxZ=Math.max(maxZ,p.z);}
 distance/=zoom;halfHeight/=zoom;
 const near=Math.max(.01,distance-maxZ-Math.max(1,(maxZ-minZ)*.1)),far=Math.max(near+1,distance-minZ+Math.max(1,(maxZ-minZ)*.2));
 return {distance,halfHeight,near,far,perspectiveScale:height/(2*distance*tangent),orthographicScale:height/(2*halfHeight)};
}

export function foldMilestones(d:OpenPackDefinition){
 const source=d.hinges.some(h=>h.motionTrack);
 let progress:number[];
 if(source)progress=[0,1,...d.hinges.flatMap(h=>h.motionTrack?.map(k=>k.progress)??[])];
 else if(d.hinges.some(h=>h.neutralCoupling||h.octagonCoupling))progress=[0,.25,.5,.75,1];
 else{
  const sequences=[...new Set(d.hinges.map(h=>h.sequence))].sort((a,b)=>a-b),duration=1/(1+Math.max(0,sequences.length-1)*.88);
  progress=d.foldState.staged?[0,...sequences.map((_,i)=>Math.min(1,(i*.88+1)*duration))]:[0,1];
 }
 const unique=[...new Set(progress)].sort((a,b)=>a-b);
 // A large imported keyframe set remains continuous through its slider. Keep the button row bounded.
 const shown=unique.length<=18?unique:unique.filter((_,i)=>i===0||i===unique.length-1||i%Math.ceil(unique.length/16)===0);
 return shown.map((progress,index)=>({progress,label:index===0?'แผ่นราบ':progress===1?'พับครบ':source?`Key ${index}`:`จังหวะ ${index}`,source}));
}
