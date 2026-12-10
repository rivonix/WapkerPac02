import {ShapeUtils,Vector2} from 'three';
import {evaluateFold,transformPoint,type Matrix4} from '../../folding/src/index.ts';
import {panelRegions,type OpenPackDefinition,type Panel,type Point3} from '../../packaging-format/src/index.ts';
import type {FoldFinding} from './fold-inspection.ts';

type V=Point3;
const sub=(a:V,b:V):V=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const cross=(a:V,b:V):V=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const dot=(a:V,b:V)=>a.x*b.x+a.y*b.y+a.z*b.z;
const unit=(v:V)=>{const n=Math.hypot(v.x,v.y,v.z);return n>1e-10?{x:v.x/n,y:v.y/n,z:v.z/n}:null;};
type Triangle=readonly [V,V,V];
function triangulate(panel:Panel):Triangle[]{
 return panelRegions(panel).flatMap(region=>{
  const outer=region.polygon.map(p=>new Vector2(p.x,p.y)),holes=(region.holes??[]).map(h=>h.map(p=>new Vector2(p.x,p.y)));
  const faces=ShapeUtils.triangulateShape(outer,holes),points=[...outer,...holes.flat()];
  return faces.map(face=>face.map(i=>({...points[i],z:0})) as unknown as Triangle);
 });
}
function prism(points:Triangle,m:Matrix4,t:number){
 const vertices=[-t/2,t/2].flatMap(z=>points.map(v=>transformPoint(m,{...v,z}))),n={x:m[8],y:m[9],z:m[10]};
 const edges=points.map((_,i)=>unit(sub(vertices[(i+1)%3],vertices[i]))).filter((v):v is V=>!!v);
 return {vertices,edges:[...edges,n],normals:[n,...edges.map(e=>unit(cross(e,n))).filter((v):v is V=>!!v)]};
}
function intersects(a:ReturnType<typeof prism>,b:ReturnType<typeof prism>){
 // Numerical contact epsilon in mm, never a paper/compression allowance.
 const separates=(v:V)=>{const x=a.vertices.map(p=>dot(p,v)),y=b.vertices.map(p=>dot(p,v));return Math.min(Math.max(...x),Math.max(...y))-Math.max(Math.min(...x),Math.min(...y))<=1e-7;};
 if([{x:1,y:0,z:0},{x:0,y:1,z:0},{x:0,y:0,z:1}].some(separates))return false;
 return ![...a.normals,...b.normals,...a.edges.flatMap(x=>b.edges.map(y=>unit(cross(x,y))).filter((v):v is V=>!!v))].some(separates);
}
/** Actual concave outlines/holes, triangulated into finite-caliper prisms.
 * Shared hinge pairs are excluded as flexible bend zones. Samples do not prove
 * a continuous swept path, paper flexibility, bond strength or load capacity.
 * A supplied panel set scopes the inspected stock (no implied whole-box pass).
 */
export function inspectPanelStock(d:OpenPackDefinition,samples=101,panelIds?:ReadonlySet<string>):FoldFinding[]{
 const panels=d.panels.filter(p=>!panelIds||panelIds.has(p.id)),triangles=panels.map(triangulate);
 const adjacent=new Set(d.hinges.map(h=>[h.parentPanelId,h.childPanelId].sort().join('|'))),seen=new Set<string>(),findings:FoldFinding[]=[];
 const count=Number.isFinite(samples)?Math.max(2,Math.min(101,Math.trunc(samples))):101;
 for(let i=0;i<count;i++){
  const progress=i/(count-1),fold=evaluateFold(d,progress),solids=panels.map((p,j)=>triangles[j].map(t=>prism(t,fold.transforms.get(p.id)!,d.material.structural.thickness)));
  for(let a=0;a<panels.length;a++)for(let b=a+1;b<panels.length;b++){
   const key=[panels[a].id,panels[b].id].sort().join('|');if(adjacent.has(key)||seen.has(key))continue;
   if(solids[a].some(x=>solids[b].some(y=>intersects(x,y)))){
    seen.add(key);findings.push({code:'STOCK_INTERFERENCE',message:`${panels[a].id} / ${panels[b].id}: positive-thickness stock overlap`,panelIds:[panels[a].id,panels[b].id],progress});
   }
  }
 }
 return findings;
}
