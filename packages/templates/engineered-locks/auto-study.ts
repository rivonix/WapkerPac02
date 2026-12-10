import {buildZwboxPreview} from '../../import-zwbox/src/geometry.ts';
import type {ZwDocument} from '../../import-zwbox/src/index.ts';
import type {NeutralCrashCoupling} from '../../packaging-format/src/index.ts';

/** Explicit new study revision; raw H011 geometry/motion and saved projects are
 * never rewritten. Only the bottom's neutral linkage is solved. Its gusseted
 * handle top, source scale, finite-caliper glue and side seam remain unqualified.
 */
export function buildCoupledAutoStudy(source:ZwDocument,overrides:Record<string,number>={}){
 if(source.code!=='H011'||source.sourceSha256!=='e2b70d32bcd28e542487ba66513c9921d9df3bc8b7d2b53adff9bd4f1e5550ba')throw Error('Coupled study requires the known H011 source');
 const preview=buildZwboxPreview(source,overrides);
 if(!preview.definition||preview.findings.length)throw Error('Resolve source geometry before applying the bottom study');
 const d=structuredClone(preview.definition),roles:Record<string,NeutralCrashCoupling['role']>={M1:'body-front',M2:'body-return',M3:'body-return',M5:'closure',M7:'closure',S1B:'closure',S3B:'closure',M6:'diagonal',M8:'diagonal'};
 for(const [id,role] of Object.entries(roles)){
  const h=d.hinges.find(h=>h.id==='hinge:'+id);if(!h||h.direction!=='valley'||h.thicknessOffset!==0)throw Error('Unexpected H011 bottom topology: '+id);
  h.targetAngle=role==='diagonal'?0:90;
  const shipping=role==='body-front'?0:180;
  h.motionTrack=[{progress:0,angle:0},{progress:.4,angle:shipping},{progress:1,angle:h.targetAngle}];
  // This authored analytical study has its own eased factory prefold.
  h.motionInterpolation='smootherstep';
  h.neutralCoupling={kind:'neutral-crash-bottom/1',role,start:.4,end:1};
 }
 d.id='study:H011:coupled-bottom:v1';d.name='Auto-lock H011 · coupled neutral bottom study';
 d.metadata={...d.metadata,templateId:d.id,generator:d.metadata.generator+'|coupled-neutral-bottom-v1'};
 return {definition:d,sourcePreview:preview};
}
