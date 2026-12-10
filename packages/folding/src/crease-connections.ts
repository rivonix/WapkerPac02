import type {CreaseConnection,OpenPackDefinition} from '../../packaging-format/src/index.ts';
import {transformPoint,type FoldEvaluation} from './index.ts';
/** Compare the actual shared physical crease under two independently evaluated
 * panel transforms. No visual offsets, glue tolerance, snapping or deformation. */
export function creaseConnectionGap(d:OpenPackDefinition,fold:FoldEvaluation,c:CreaseConnection):number{
  const s=d.geometry.segments.find(s=>s.id===c.segmentId),a=fold.transforms.get(c.panelIds[0]),b=fold.transforms.get(c.panelIds[1]);
  if(!s||!a||!b)throw Error('Unresolved continuous crease: '+c.segmentId);
  return Math.max(...[s.start,s.end].map(p=>{const u=transformPoint(a,{...p,z:0}),v=transformPoint(b,{...p,z:0});return Math.hypot(u.x-v.x,u.y-v.y,u.z-v.z);}));
}
