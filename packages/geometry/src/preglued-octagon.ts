import {generatePregluedOctagon,type OctagonGluePair} from '../../templates/engineered-locks/octagon.ts';
import {evaluateFold,transformPoint,panelWorldVertices} from '../../folding/src/index.ts';
import type {OpenPackDefinition} from '../../packaging-format/src';
import type {ValidationIssue} from './validation.ts';
import {projectedFlapPair} from './flap-engineering.ts';

export const isPregluedOctagon=(d:OpenPackDefinition)=>d.id==='template:octagon-preglued:v1'||d.metadata.templateId==='template:octagon-preglued:v1'||d.hinges.some(h=>h.octagonCoupling||h.id.startsWith('hinge:preglued-octagon:'));
const shape=(d:OpenPackDefinition)=>({geometry:d.geometry,lineGroups:d.lineGroups,panels:d.panels.map(p=>({id:p.id,role:p.role,polygon:p.polygon,holes:p.holes,components:p.components})),hinges:d.hinges,connections:d.creaseConnections??[],root:d.foldState.rootPanelId,staged:d.foldState.staged,caliper:d.material.structural.thickness});
/** Regenerated scored topology is the contract, not a caller-supplied pass flag. */
export function inspectOctagonConstruction(d:OpenPackDefinition):ValidationIssue[]{
 if(!isPregluedOctagon(d))return [];
 try{
  const expected=generatePregluedOctagon(d.parameters).definition;
  if(d.source.provider==='openpack-clean-room'&&JSON.stringify(shape(d))===JSON.stringify(shape(expected)))return [];
 }catch{/* Invalid envelope is an error, never a clamped geometry fallback. */}
 return [{id:'octagon-construction',severity:'error',code:'OCTAGON_CONSTRUCTION_MISMATCH',message:'Pre-glued octagonal candidate requires its actual trimmed wall contours, relief cuts, coupled axes and measured-caliper geometry'}];
}
export function inspectOctagonGlue(d:OpenPackDefinition,pairs:OctagonGluePair[],samples=101){
 const count=Math.max(2,Math.min(101,Math.trunc(samples))),end=evaluateFold(d,1),rows=pairs.map(p=>{
  const ear=d.panels.find(panel=>panel.id===p.earPanelId)!,receiver=d.panels.find(panel=>panel.id===p.receiverPanelId)!,patch={...ear,polygon:p.earPatch,holes:[],components:[]};
  const earMatrix=end.transforms.get(ear.id)!,receiverMatrix=end.transforms.get(receiver.id)!;
  const onEar=projectedFlapPair(patch,ear,earMatrix,earMatrix,'glue'),onReceiver=projectedFlapPair(patch,receiver,earMatrix,receiverMatrix,'glue');
  const normalDot=earMatrix[8]*receiverMatrix[8]+earMatrix[9]*receiverMatrix[9]+earMatrix[10]*receiverMatrix[10];
  const bounded=(onEar.coverage??0)>=1-1e-7&&(onReceiver.coverage??0)>=1-1e-7&&normalDot<=-1+1e-7&&onReceiver.planeGapMm!==null&&Math.abs(onReceiver.planeGapMm-d.material.structural.thickness)<1e-6;
  return {earPanelId:p.earPanelId,receiverPanelId:p.receiverPanelId,bondFromProgress:p.bondFromProgress,areaMm2:Math.abs(p.earPatch.reduce((s,a,i)=>{const b=p.earPatch[(i+1)%p.earPatch.length];return s+a.x*b.y-a.y*b.x;},0))/2,earCoverage:onEar.coverage,receiverCoverage:onReceiver.coverage,status:bounded?'bounded-face-contact' as const:'unqualified' as const,worstGapMm:0,worstProgress:.35,physicalVerified:false as const};
 });
 for(const progress of [...new Set([.35,1,...Array.from({length:count},(_,i)=>i/(count-1)).filter(p=>p>=.35)])]){
  const fold=evaluateFold(d,progress);
  pairs.forEach((p,i)=>p.earPatch.forEach((a,j)=>{
   const left=transformPoint(fold.transforms.get(p.earPanelId)!,{...a,z:p.faceZ}),right=transformPoint(fold.transforms.get(p.receiverPanelId)!,{...p.receiverPatch[j],z:p.faceZ}),gap=Math.hypot(left.x-right.x,left.y-right.y,left.z-right.z);
   if(gap>rows[i].worstGapMm){rows[i].worstGapMm=gap;rows[i].worstProgress=progress;}
  }));
 }
 const folded=evaluateFold(d,.35),t=d.material.structural.thickness,vertices=d.panels.flatMap(p=>[-t/2,t/2].flatMap(z=>panelWorldVertices(p,folded.transforms.get(p.id)!,z)));
 return {pairs:rows,shippingEnvelopeMm:Math.max(...vertices.map(v=>v.z))-Math.min(...vertices.map(v=>v.z)),physicalVerified:false as const};
}
