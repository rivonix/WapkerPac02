import type {OpenPackDefinition} from '../../packaging-format/src/index.ts';
import type {ValidationIssue} from './validation.ts';
import {analyzeFlaps} from './flap-engineering.ts';

export const isCoreRevision=(d:OpenPackDefinition)=>d.metadata.generator.startsWith('openpack-core-')&&d.source.type==='generated'&&d.source.provider==='openpack-clean-room';
/** Projected coverage alone used to pass coincident glue sheets. The new
 * revision requires explicit receivers and one-caliper mid-plane spacing. */
export function inspectCorePairs(d:OpenPackDefinition):ValidationIssue[]{
 if(!isCoreRevision(d))return [];
 const report=analyzeFlaps(d),issues:ValidationIssue[]=[],t=d.material.structural.thickness;
 for(const flap of report.flaps.filter(f=>f.kind==='glue-lap'||f.kind==='tuck')){
  const p=flap.pair;
  if(!p||p.status!=='projected-overlap'||p.coverage===null||p.coverage<.999||p.planeGapMm===null||p.planeGapMm<t-1e-6||p.purpose==='glue'&&Math.abs(p.planeGapMm-t)>1e-6)
   issues.push({id:'core-pair:'+flap.panelId,code:'CORE_PAIR_CONTACT',severity:'error',objectId:flap.panelId,message:'Core flap requires an explicit receiving panel, full projected coverage and finite-stock clearance; glue sheets must meet at one-caliper mid-plane separation'});
  if(flap.reachMm===null||flap.reachMm<=2*t)issues.push({id:'core-reach:'+flap.panelId,code:'CORE_FLAP_REACH',severity:'error',objectId:flap.panelId,message:'Flap reach must exceed two input calipers; this size requires redesign before sample cutting'});
 }
 return issues;
}
