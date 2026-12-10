import {generateScoredSnapLock} from '../../templates/engineered-locks/snap.ts';
import {evaluateFold} from '../../folding/src/index.ts';
import type {OpenPackDefinition} from '../../packaging-format/src';
import {projectedFlapPair} from './flap-engineering.ts';
import type {ValidationIssue} from './validation.ts';
export const isScoredSnap=(d:OpenPackDefinition)=>d.id==='template:snap-lock:v2'||d.metadata.templateId==='template:snap-lock:v2'||d.hinges.some(h=>h.id.startsWith('hinge:scored-snap:'));
const shape=(d:OpenPackDefinition)=>({geometry:d.geometry,lineGroups:d.lineGroups,panels:d.panels.map(p=>({id:p.id,role:p.role,polygon:p.polygon,holes:p.holes,components:p.components})),hinges:d.hinges,connections:d.creaseConnections??[],root:d.foldState.rootPanelId,staged:d.foldState.staged,caliper:d.material.structural.thickness});
export function inspectScoredSnapConstruction(d:OpenPackDefinition):ValidationIssue[]{
 if(!isScoredSnap(d))return [];
 try{if(d.source.provider==='openpack-clean-room'&&JSON.stringify(shape(d))===JSON.stringify(shape(generateScoredSnapLock(d.parameters))))return [];}catch{/* no clamping/fallback */}
 return [{id:'snap-construction',severity:'error',code:'SNAP_CONSTRUCTION_MISMATCH',message:'Scored retention bottom requires its current-caliper reliefs, stepped rows, two real neck scores and insertion path'}];
}
/** Full-fold retaining underlap is measured from the actual concave receiver.
 * This proves a geometric stop in the rigid pose, not friction, elastic snap,
 * crease durability or an approved load-bearing closure.
 */
export function scoredSnapEngagement(d:OpenPackDefinition){
 const fold=evaluateFold(d,1),tongue=d.panels.find(p=>p.id==='panel:lock:tongue')!,receiver=d.panels.find(p=>p.id==='panel:lock:receiver')!;
 const pair=projectedFlapPair(tongue,receiver,fold.transforms.get(tongue.id)!,fold.transforms.get(receiver.id)!,'tuck');
 return {tonguePanelId:tongue.id,receiverPanelId:receiver.id,underlapMm2:pair.overlapMm2,surfaceGapMm:pair.planeGapMm===null?null:pair.planeGapMm-d.material.structural.thickness,neckScoreSpacingMm:3*d.parameters.boardThickness,physicalVerified:false as const};
}
