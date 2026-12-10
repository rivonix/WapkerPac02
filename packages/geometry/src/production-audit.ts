import type { OpenPackDefinition, Point } from '../../packaging-format/src';
import { validateDefinition, type ValidationIssue } from './validation.ts';
import { inspectFolding } from './fold-inspection.ts';
import {isShellPanel} from '../../dieline/src/closure.ts';
import {inspectSlottedProfile} from './slotted-profile.ts';
import {inspectPanelStock} from './stock-interference.ts';
import {isPregluedOctagon,inspectOctagonConstruction,inspectOctagonGlue} from './preglued-octagon.ts';
import {generatePregluedOctagon} from '../../templates/engineered-locks/octagon.ts';
import {isScoredSnap,inspectScoredSnapConstruction,scoredSnapEngagement} from './scored-snap.ts';
import {isCoreRevision,inspectCorePairs} from './core-pilots.ts';
const cross=(a:Point,b:Point,c:Point)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
const properCross=(a:Point,b:Point,c:Point,d:Point)=>cross(a,b,c)*cross(a,b,d)<-1e-8&&cross(c,d,a)*cross(c,d,b)<-1e-8;
const inside=(p:Point,polygon:Point[])=>{
  let result=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const a=polygon[j],b=polygon[i];
    if(Math.abs(cross(a,b,p))<1e-7&&p.x>=Math.min(a.x,b.x)-1e-7&&p.x<=Math.max(a.x,b.x)+1e-7&&p.y>=Math.min(a.y,b.y)-1e-7&&p.y<=Math.max(a.y,b.y)+1e-7)return false;
    if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)result=!result;
  }return result;
};
export function productionAudit(definition:OpenPackDefinition,samples=51) {
  const issues:ValidationIssue[]=[...validateDefinition(definition),...inspectOctagonConstruction(definition),...inspectScoredSnapConstruction(definition),...inspectCorePairs(definition)];
  const same=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)<1e-6;
  const rectangularWindow=definition.source.provider==='openpack-clean-room'&&definition.metadata.generator.includes('|rectangular-window-v1')&&definition.panels.every(p=>(p.holes??[]).every(hole=>hole.length===4&&hole.every((a,i)=>{const b=hole[(i+1)%4];return (Math.abs(a.x-b.x)<1e-6||Math.abs(a.y-b.y)<1e-6)&&Math.hypot(a.x-b.x,a.y-b.y)>=2*definition.parameters.boardThickness&&definition.geometry.segments.some(s=>s.semantic==='cut'&&!s.curve&&(same(a,s.start)&&same(b,s.end)||same(a,s.end)&&same(b,s.start)));})));
  if(definition.panels.some(p=>p.holes?.length)&&!rectangularWindow)issues.push({id:'hole-contact-study',severity:'error',code:'HOLE_CONTACT_UNQUALIFIED',message:'Only validated generated rectangular cut windows use the conservative full-panel collision envelope; other hole contact studies remain unqualified'});
  if(definition.panels.some(p=>p.components?.length))issues.push({id:'component-contact-study',severity:'error',code:'COMPONENT_CONTACT_UNQUALIFIED',message:'Multi-region rendering is available; disjoint-region hinge/contact qualification is pending'});
  const add=(code:string,message:string,objectId?:string)=>issues.push({id:`${code}:${objectId??issues.length}`,code,message,objectId,severity:'error'});
  const ids=new Set(definition.panels.map(p=>p.id)),reached=new Set<string>(),visiting=new Set<string>();
  const visit=(id:string)=>{if(visiting.has(id)){add('FOLD_CYCLE','Fold graph contains a cycle',id);return;}if(reached.has(id))return;reached.add(id);visiting.add(id);for(const h of definition.hinges.filter(h=>h.parentPanelId===id))visit(h.childPanelId);visiting.delete(id);};
  if(!ids.has(definition.foldState.rootPanelId))add('INVALID_ROOT','Root panel is missing');
  else visit(definition.foldState.rootPanelId);
  for(const id of ids)if(!reached.has(id))add('DISCONNECTED_PANEL','Panel is disconnected from the fold graph',id);
  for(const h of definition.hinges)if(!Number.isFinite(h.targetAngle)||!Number.isFinite(h.sequence)||!Number.isFinite(h.thicknessOffset))add('INVALID_FOLD_VALUE','Non-finite fold value',h.id);
  for(let i=0;i<definition.panels.length;i++)for(let j=i+1;j<definition.panels.length;j++){
    const a=definition.panels[i],b=definition.panels[j];
    if(a.polygon.some(p=>inside(p,b.polygon))||b.polygon.some(p=>inside(p,a.polygon))||a.polygon.some((p,k)=>b.polygon.some((q,m)=>properCross(p,a.polygon[(k+1)%a.polygon.length],q,b.polygon[(m+1)%b.polygon.length]))))
      add('FLAT_PANEL_OVERLAP',`${a.label} overlaps ${b.label} on the cutting sheet`,a.id);
  }
  if(definition.parameters.boardThickness>Math.min(definition.parameters.length,definition.parameters.width,definition.parameters.height)*.1)
    add('THICKNESS_RANGE','Board is too thick for these dimensions; no validated compensation is available');
  const unqualifiedShell=!definition.panels.some(isShellPanel);
  const shellQualification=()=>{if(unqualifiedShell)add('SHELL_MAPPING_UNQUALIFIED','Shell/closure and source unit/assembly mapping are not verified; a crossing-free rigid pose does not qualify this source study for cutting');};
  if(issues.some(i=>i.severity==='error')){shellQualification();return {issues,findings:[],samples:0,canPrototype:false};}
  try{const count=isCoreRevision(definition)||isScoredSnap(definition)||isPregluedOctagon(definition)?101:samples,fold=inspectFolding(definition,count);shellQualification();issues.push(...inspectSlottedProfile(definition));
    if(isCoreRevision(definition))fold.findings.push(...inspectPanelStock(definition,count));
    if(definition.hinges.some(h=>h.neutralCoupling))add('NEUTRAL_MECHANISM_UNQUALIFIED','Neutral-sheet coupling is a kinematic study; finite stock, adhesive contacts and physical assembly are unqualified');
    if(isScoredSnap(definition)){
      fold.findings.push(...inspectPanelStock(definition,count));
      const lock=scoredSnapEngagement(definition);
      if(lock.underlapMm2===null||lock.underlapMm2<=0||lock.surfaceGapMm===null||Math.abs(lock.surfaceGapMm)>1e-6)add('LOCK_ENGAGEMENT_MISMATCH','Retaining tongue must have real underlap at one-caliper surface contact');
    }
    if(isPregluedOctagon(definition)){
      fold.findings.push(...inspectPanelStock(definition,count));
      const glue=inspectOctagonGlue(definition,generatePregluedOctagon(definition.parameters).gluePairs,count);
      for(const pair of glue.pairs)if(pair.status!=='bounded-face-contact'||!Number.isFinite(pair.worstGapMm)||pair.worstGapMm>1e-6)add('OCTAGON_GLUE_CONTACT','Glue patch must lie on actual ear/receiver stock with opposing faces and no separation: '+pair.earPanelId);
    }
    return {issues,findings:fold.findings,samples:fold.samples,canPrototype:!issues.some(i=>i.severity==='error')&&fold.findings.length===0};}
  catch(error){add('FOLD_FAILURE',error instanceof Error?error.message:'Fold evaluation failed');return {issues,findings:[],samples:0,canPrototype:false};}
}
