import {evaluateFold,transformPoint,type Matrix4} from '../../folding/src/index.ts';
import {engineeredSlottedCode} from '../../dieline/src/slotted-layout.ts';
import type {OpenPackDefinition,Panel,Point3} from '../../packaging-format/src';
import type {FoldFinding} from './fold-inspection.ts';
type V=Point3;
const sub=(a:V,b:V):V=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const cross=(a:V,b:V):V=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const dot=(a:V,b:V)=>a.x*b.x+a.y*b.y+a.z*b.z;
const unit=(a:V)=>{const n=Math.hypot(a.x,a.y,a.z);return n>1e-9?{x:a.x/n,y:a.y/n,z:a.z/n}:null;};
function prism(p:Panel,m:Matrix4,t:number){
  const vertices=[-t/2,t/2].flatMap(z=>p.polygon.map(p=>transformPoint(m,{...p,z})));
  const n={x:m[8],y:m[9],z:m[10]},edges=p.polygon.map((_,i)=>unit(sub(vertices[(i+1)%p.polygon.length],vertices[i]))).filter((v):v is V=>v!==null);
  return {id:p.id,vertices,edges:[...edges,n],normals:[n,...edges.map(e=>unit(cross(e,n))).filter((v):v is V=>v!==null)]};
}
function intersects(a:ReturnType<typeof prism>,b:ReturnType<typeof prism>){
  // 1e-7 mm is numerical contact epsilon, not a factory tolerance. Face/edge
  // contact is allowed; positive volume penetration is not.
  const separates=(axis:V)=>{const x=a.vertices.map(v=>dot(v,axis)),y=b.vertices.map(v=>dot(v,axis));return Math.min(Math.max(...x),Math.max(...y))-Math.max(Math.min(...x),Math.min(...y))<=1e-7;};
  if([{x:1,y:0,z:0},{x:0,y:1,z:0},{x:0,y:0,z:1}].some(separates))return false;
  return ![...a.normals,...b.normals,...a.edges.flatMap(x=>b.edges.map(y=>unit(cross(x,y))).filter((v):v is V=>v!==null))].some(separates);
}
/** Convex stock SAT for the six new, convex scored constructions only. Shared
 * hinge bend zones are excluded; no compression, glue forces or continuous-time
 * certification is implied. Other shapes retain their existing inspections. */
export function inspectSlottedStock(d:OpenPackDefinition,samples=51):FoldFinding[]{
  if(!engineeredSlottedCode(d))return [];
  const adjacent=new Set(d.hinges.map(h=>[h.parentPanelId,h.childPanelId].sort().join('|'))),seen=new Set<string>(),found:FoldFinding[]=[],count=Math.max(2,Math.min(101,Math.trunc(samples)));
  for(let i=0;i<count;i++){
    const progress=i/(count-1),fold=evaluateFold(d,progress),solids=d.panels.map(p=>prism(p,fold.transforms.get(p.id)!,d.material.structural.thickness));
    for(let a=0;a<solids.length;a++)for(let b=a+1;b<solids.length;b++){
      const key=[solids[a].id,solids[b].id].sort().join('|');if(adjacent.has(key)||seen.has(key))continue;
      if(intersects(solids[a],solids[b])){found.push({code:'SLOTTED_SOLID_INTERFERENCE',message:`${solids[a].id} / ${solids[b].id}: positive-thickness stock overlaps during folding`,panelIds:[solids[a].id,solids[b].id],progress});seen.add(key);}
    }
  }return found;
}
