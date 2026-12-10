import type {OpenPackDefinition,Point3} from '../../packaging-format/src';
import {evaluateFold,panelWorldVertices,panelNormal,panelFoldLayerOffset,panelCentroid} from '../../folding/src/index.ts';
import {isShellPanel} from '../../dieline/src/closure.ts';
import type {FoldFinding} from './fold-inspection.ts';
import {projectedFlapPair} from './flap-engineering.ts';
import type {Matrix4} from '../../folding/src/index.ts';
const dot=(a:Point3,b:Point3)=>a.x*b.x+a.y*b.y+a.z*b.z;
function interior(p:Point3,poly:Point3[],n:Point3,margin:number){
 const omit=Math.abs(n.x)>Math.abs(n.y)&&Math.abs(n.x)>Math.abs(n.z)?'x':Math.abs(n.y)>Math.abs(n.z)?'y':'z',axes=(['x','y','z'] as const).filter(a=>a!==omit),[u,v]=axes;let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
 const a=poly[j],b=poly[i],dx=b[u]-a[u],dy=b[v]-a[v],s=dx*dx+dy*dy,t=s?Math.max(0,Math.min(1,((p[u]-a[u])*dx+(p[v]-a[v])*dy)/s)):0;
 if(Math.hypot(p[u]-a[u]-dx*t,p[v]-a[v]-dy*t)<margin)return false;
 if((a[v]>p[v])!==(b[v]>p[v])&&p[u]<(b[u]-a[u])*(p[v]-a[v])/(b[v]-a[v])+a[u])inside=!inside;
 }return inside;
}
/** Detect parallel shell sheets with overlapping interior and insufficient board clearance.
 * This is a slab clearance check, not deformable-contact simulation. */
export function inspectBoardClearance(d:OpenPackDefinition,samples=51):FoldFinding[]{
 const found:FoldFinding[]=[],seen=new Set<string>(),adjacent=new Set(d.hinges.map(h=>[h.parentPanelId,h.childPanelId].sort().join('|')));
 const panels=d.panels.filter(isShellPanel),thickness=d.material.structural.thickness;
 for(let i=0;i<samples;i++){
 const progress=i/(samples-1),fold=evaluateFold(d,progress),world=panels.map(p=>({panel:p,normal:panelNormal(fold.transforms.get(p.id)!),center:panelCentroid(p,fold.transforms.get(p.id)!,panelFoldLayerOffset(d,p)*progress),vertices:panelWorldVertices(p,fold.transforms.get(p.id)!,panelFoldLayerOffset(d,p)*progress)}));
 for(let a=0;a<world.length;a++)for(let b=a+1;b<world.length;b++){
 const p=world[a],q=world[b],key=[p.panel.id,q.panel.id].sort().join('|');if(seen.has(key)||adjacent.has(key)||Math.abs(dot(p.normal,q.normal))<.999)continue;
 const v={x:p.center.x-q.center.x,y:p.center.y-q.center.y,z:p.center.z-q.center.z},distance=Math.abs(dot(v,q.normal));if(distance>=thickness-.01)continue;
 const projection={x:p.center.x-q.normal.x*dot(v,q.normal),y:p.center.y-q.normal.y*dot(v,q.normal),z:p.center.z-q.normal.z*dot(v,q.normal)};
 if(interior(projection,q.vertices,q.normal,thickness)||interior(q.center,p.vertices,p.normal,thickness)){
 seen.add(key);found.push({code:'BOARD_CLEARANCE',message:p.panel.label+' and '+q.panel.label+' leave '+distance.toFixed(2)+' mm for '+thickness+' mm board',panelIds:[p.panel.id,q.panel.id],progress});
 }
 }
 }return found;
}

/** End-pose closure slabs, separate from the existing shell-only sweep.
 * Coplanarity does not make overlapping positive-thickness flaps valid. The
 * rendered layer shifts are included, so this is not a midplane-only false alarm.
 * It does not simulate board compression or certify the rest of the fold path. */
export function inspectClosureLayers(d:OpenPackDefinition):FoldFinding[]{
 const fold=evaluateFold(d,1),found:FoldFinding[]=[],t=d.material.structural.thickness;
 const shifted=(m:Matrix4,z:number):Matrix4=>{const a=[...m];for(let i=0;i<3;i++)a[12+i]+=a[8+i]*z;return a as unknown as Matrix4;};
 for(const family of ['top','bottom']){
  const panels=d.panels.filter(p=>new RegExp('^panel:'+family+':\\d+$').test(p.id));
  for(let i=0;i<panels.length;i++)for(let j=i+1;j<panels.length;j++){
   const a=panels[i],b=panels[j],pair=projectedFlapPair(a,b,shifted(fold.transforms.get(a.id)!,panelFoldLayerOffset(d,a)),shifted(fold.transforms.get(b.id)!,panelFoldLayerOffset(d,b)),'glue');
   // Reuse the contour intersection math only; this does NOT author a glue pair.
   if(pair.status==='projected-overlap'&&pair.planeGapMm!==null&&pair.planeGapMm<t-.01)found.push({code:'CLOSURE_BOARD_OVERLAP',message:`${a.label} / ${b.label}: ${(pair.overlapMm2??0).toFixed(2)} mm2 overlap with ${pair.planeGapMm.toFixed(3)} mm layer spacing for ${t} mm board; resolve the actual crease/stack design`,panelIds:[a.id,b.id],progress:1});
  }
 }return found;
}
