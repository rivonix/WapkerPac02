import {evaluateFold,transformPoint,type Matrix4} from '../../folding/src/index.ts';
import type {OpenPackDefinition,Point3} from '../../packaging-format/src';
import {projectedFlapPair} from './flap-engineering.ts';
const inversePoint=(m:Matrix4,p:Point3):Point3=>{const x=p.x-m[12],y=p.y-m[13],z=p.z-m[14];return {x:x*m[0]+y*m[1]+z*m[2],y:x*m[4]+y*m[5]+z*m[6],z:x*m[8]+y*m[9]+z*m[10]};};
/** Authored hypotheses, not recovered source adhesive records. Material
 * vertices test rigid relative motion, not just a drifting panel centroid.
 * Coincident neutral planes do not prove finite-caliper face contact.
 */
export function inspectAutoNeutralPairs(d:OpenPackDefinition,samples=101){
 const end=evaluateFold(d,1);
 return [['panel:M6','panel:S1B'],['panel:M8','panel:S3B']].map(([earId,receiverId])=>{
  const ear=d.panels.find(p=>p.id===earId)!,receiver=d.panels.find(p=>p.id===receiverId)!;
  const points=ear.polygon.map(p=>({...p,z:0})),targets=points.map(p=>inversePoint(end.transforms.get(receiverId)!,transformPoint(end.transforms.get(earId)!,p)));
  let worstGapMm=0;
  const count=Math.max(2,Math.min(101,Math.trunc(samples)));
  for(let i=0;i<count;i++){
   const f=evaluateFold(d,.4+.6*i/(count-1));
   points.forEach((p,j)=>{const a=transformPoint(f.transforms.get(earId)!,p),b=transformPoint(f.transforms.get(receiverId)!,targets[j]);worstGapMm=Math.max(worstGapMm,Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z));});
  }
  const projection=projectedFlapPair(ear,receiver,end.transforms.get(earId)!,end.transforms.get(receiverId)!,'glue');
  return {earId,receiverId,basis:'authored neutral-pair hypothesis' as const,worstGapMm,projectedOverlapMm2:projection.overlapMm2,sourceConfirmed:false as const,stockContactVerified:false as const,physicalVerified:false as const};
 });
}
