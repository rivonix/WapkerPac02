import { ShapeUtils, Vector2 } from 'three';
import { panelRegions, type OpenPackDefinition, type Panel, type Point } from '../../packaging-format/src/index.ts';
import { evaluateFold, panelNormal, transformPoint, type Matrix4 } from '../../folding/src/index.ts';
import { assemblyAssessment } from './assembly-assessment.ts';

type XY = { x: number; y: number };
export type FlapPair = { receiverPanelId: string; purpose: 'glue' | 'tuck'; basis: 'authored-prototype-topology'; status: 'projected-overlap' | 'no-overlap' | 'not-parallel' | 'unavailable'; overlapMm2: number | null; coverage: number | null; planeGapMm: number | null; physicalVerified: false };
export type FlapMeasurement = { panelId: string; label: string; kind: 'glue-lap' | 'tuck' | 'closure'; areaMm2: number; hingeSpanMm: number | null; reachMm: number | null; freeEdgeInsetMm: number | null; pair: FlapPair | null };
export type FlapReport = { version: 1; units: 'mm'; areaUnits: 'mm2'; caliperMm: number; physicalVerified: false; geometryBasis: string; flaps: FlapMeasurement[]; warnings: string[] };
const cross = (a: XY, b: XY, c: XY) => (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
const signedArea = (p: XY[]) => p.reduce((s,a,i) => { const b=p[(i+1)%p.length]; return s+a.x*b.y-a.y*b.x; },0)/2;

/** Net area of the actual panel mesh contours, including holes and rigid components.
 * Curves use the same sampled polygon as the fold mesh, not a bounding rectangle. */
export function netPanelArea(panel: Panel): number {
  return panelRegions(panel).reduce((s,r) => s+Math.abs(signedArea(r.polygon))-(r.holes??[]).reduce((n,h)=>n+Math.abs(signedArea(h)),0),0);
}

function triangles(panel: Panel, map: (p: Point)=>XY): XY[][] {
  return panelRegions(panel).flatMap(r=>{
    const outer=r.polygon.map(p=>{const q=map(p);return new Vector2(q.x,q.y);});
    const holes=(r.holes??[]).map(h=>h.map(p=>{const q=map(p);return new Vector2(q.x,q.y);}));
    const faces=ShapeUtils.triangulateShape(outer,holes),all=[...outer,...holes.flat()];
    return faces.map(face=>face.map(i=>all[i]));
  });
}

function triangleIntersection(a: XY[], b: XY[]): number {
  let out=a; const sign=Math.sign(signedArea(b));
  for(let i=0;i<3&&out.length;i++){
    const c=b[i],d=b[(i+1)%3],input=out;out=[];
    for(let j=0;j<input.length;j++){
      const p=input[j],q=input[(j+1)%input.length],dp=sign*cross(c,d,p),dq=sign*cross(c,d,q);
      if(dp>=0)out.push(p);
      if((dp>=0)!==(dq>=0)){const t=dp/(dp-dq);out.push({x:p.x+t*(q.x-p.x),y:p.y+t*(q.y-p.y)});}
    }
  }
  return Math.abs(signedArea(out));
}

/** Area projected into the receiving panel plane. No contact/friction/adhesive claim.
 * The full rigid contours (holes included) are triangulated, so concave tabs
 * cannot get a falsely enlarged bounding-box glue footprint. */
export function projectedFlapPair(flap: Panel, receiver: Panel, flapMatrix: Matrix4, receiverMatrix: Matrix4, purpose: FlapPair['purpose']): FlapPair {
  const pair:FlapPair={receiverPanelId:receiver.id,purpose,basis:'authored-prototype-topology',status:'unavailable',overlapMm2:null,coverage:null,planeGapMm:null,physicalVerified:false};
  const a=panelNormal(flapMatrix),b=panelNormal(receiverMatrix),dot=a.x*b.x+a.y*b.y+a.z*b.z;
  if(!Number.isFinite(dot))return pair;
  if(Math.abs(dot)<1-1e-7)return {...pair,status:'not-parallel'};
  const origin=transformPoint(receiverMatrix,{x:0,y:0,z:0});
  const local=(p:Point)=>{
    const q=transformPoint(flapMatrix,{...p,z:0}),x=q.x-origin.x,y=q.y-origin.y,z=q.z-origin.z;
    return {x:x*receiverMatrix[0]+y*receiverMatrix[1]+z*receiverMatrix[2],y:x*receiverMatrix[4]+y*receiverMatrix[5]+z*receiverMatrix[6]};
  };
  try{
    const ft=triangles(flap,local),rt=triangles(receiver,p=>({x:p.x,y:p.y}));
    if(!ft.length||!rt.length||ft.length*rt.length>250_000)return pair;
    let overlap=0;for(const t of ft)for(const r of rt)overlap+=triangleIntersection(t,r);
    const area=netPanelArea(flap);if(!Number.isFinite(overlap)||!Number.isFinite(area)||area<=0)return pair;
    overlap=Math.max(0,Math.min(area,overlap));
    const q=transformPoint(flapMatrix,{...flap.polygon[0],z:0});
    const gap=Math.abs((q.x-origin.x)*b.x+(q.y-origin.y)*b.y+(q.z-origin.z)*b.z);
    return {...pair,status:overlap>1e-6?'projected-overlap':'no-overlap',overlapMm2:overlap,coverage:overlap/area,planeGapMm:gap};
  }catch{return pair;}
}

/** Explicit intentions for our authored topology only. Never infer glue/lock
 * metadata from a legacy label, filename, angle animation or a source thumbnail. */
function intendedReceiver(d:OpenPackDefinition,panel:Panel):{id:string;purpose:FlapPair['purpose']}|null{
  if(d.source.type!=='generated'||d.source.provider!=='openpack-clean-room')return null;
  const hinge=d.hinges.find(h=>h.childPanelId===panel.id);
  if(!hinge)return null;
  if((d.metadata.generator.startsWith('openpack-core-')||d.metadata.generator.startsWith('openpack-slotted-neutral-')||d.metadata.generator==='openpack-scored-snap-lock-v1')&&panel.id==='panel:glue'&&hinge.parentPanelId==='panel:body:4')return {id:'panel:body:1',purpose:'glue'};
  if(d.metadata.generator==='wapkerpac-preglued-octagon-study-v1'&&panel.role==='glue'&&/^panel:ear:[0-7]$/.test(panel.id)){const corner=Number(panel.id.split(':').at(-1)),wall=corner%2===0?corner:(corner+7)%8;return {id:`panel:body:${wall+1}`,purpose:'glue'};}
  const bodies=d.panels.filter(p=>/^panel:body:\d+$/.test(p.id)),faceted=/openpack-faceted|studio-prism-/.test(d.metadata.generator);
  if(panel.id==='panel:glue'&&hinge.parentPanelId==='panel:body:1'&&(bodies.length===4||faceted&&bodies.length>=3)&&Array.from({length:bodies.length-1},(_,i)=>i+2).every(n=>d.hinges.some(h=>h.parentPanelId===`panel:body:${n-1}`&&h.childPanelId===`panel:body:${n}`)))return {id:`panel:body:${bodies.length}`,purpose:'glue'};
  const tab=panel.id.match(/^panel:tab:(left|right)-(back|front)$/);
  if(tab&&panel.role==='glue'&&hinge.parentPanelId===`panel:${tab[1]}`&&d.foldState.rootPanelId==='panel:base')return {id:`panel:${tab[2]}`,purpose:'glue'};
  if(panel.id==='panel:tuck'&&hinge.parentPanelId==='panel:lid'&&d.foldState.rootPanelId==='panel:base')return {id:'panel:front',purpose:'tuck'};
  if(/^panel:tuck:(top|bottom)$/.test(panel.id)){
    const lid=d.hinges.find(h=>h.childPanelId===hinge.parentPanelId);
    if(lid?.parentPanelId==='panel:body:1')return {id:'panel:body:3',purpose:'tuck'};
    if(lid?.parentPanelId==='panel:body:3')return {id:'panel:body:1',purpose:'tuck'};
  }
  return null;
}

export function analyzeFlaps(d:OpenPackDefinition):FlapReport{
  const report:FlapReport={version:1,units:'mm',areaUnits:'mm2',caliperMm:d.parameters.boardThickness,physicalVerified:false,geometryBasis:'OPD sampled mesh contours; full-fold rigid mid-planes, without visual layer offsets',flaps:[],warnings:[]};
  const assembly=assemblyAssessment(d);
  if(assembly.simplifiedClosure)report.warnings.push('INCOMPLETE_LOCK: Auto-lock/Snap-lock glue pairs and interlock engagement are not modeled. Do not cut as a completed lock.');
  if(d.source.type!=='generated')report.warnings.push('SOURCE_PAIRS_UNKNOWN: Source glue/contact/lock pairs and native units are not verified. No pairs are guessed from the preview.');
  let transforms:Map<string,Matrix4>|null=null;
  try{transforms=evaluateFold(d,1).transforms;}catch{report.warnings.push('FOLD_UNAVAILABLE: Invalid fold graph; pair calculations unavailable.');}
  for(const panel of d.panels.filter(p=>p.role==='glue'||p.role==='flap')){
    const area=netPanelArea(panel),hinge=d.hinges.find(h=>h.childPanelId===panel.id);
    let span:number|null=null,reach:number|null=null,inset:number|null=null;
    if(hinge){
      const dx=hinge.axisEnd.x-hinge.axisStart.x,dy=hinge.axisEnd.y-hinge.axisStart.y;span=Math.hypot(dx,dy);
      if(span>1e-7){
        const points=panelRegions(panel).flatMap(r=>r.polygon).map(p=>({u:((p.x-hinge.axisStart.x)*dx+(p.y-hinge.axisStart.y)*dy)/span!,v:Math.abs(((p.x-hinge.axisStart.x)*dy-(p.y-hinge.axisStart.y)*dx)/span!)}));
        reach=Math.max(...points.map(p=>p.v));
        const tip=points.filter(p=>Math.abs(p.v-reach!)<1e-6);
        inset=tip.length?Math.min(...tip.map(p=>Math.min(p.u,span!-p.u))):null;
      }
    }
    const kind=panel.role==='glue'?'glue-lap':/^panel:tuck(?::|$)/.test(panel.id)?'tuck':'closure';
    const intended=intendedReceiver(d,panel),receiver=d.panels.find(p=>p.id===intended?.id);
    const pair=intended&&receiver&&transforms?projectedFlapPair(panel,receiver,transforms.get(panel.id)!,transforms.get(receiver.id)!,intended.purpose):null;
    report.flaps.push({panelId:panel.id,label:panel.label,kind,areaMm2:area,hingeSpanMm:span,reachMm:reach,freeEdgeInsetMm:inset,pair});
    if(!Number.isFinite(area)||area<=0)report.warnings.push(`${panel.id}: INVALID_AREA`);
    if((kind==='tuck'||kind==='glue-lap')&&reach!==null&&reach<=2*d.parameters.boardThickness)report.warnings.push(`${panel.id}: SHORT_REACH — depth is at most two input calipers; review before sample cutting.`);
    if(pair&&(pair.status!=='projected-overlap'||pair.coverage!<.95))report.warnings.push(`${panel.id}: PAIR_REVIEW — ${pair.status}; projected coverage ${pair.coverage===null?'unknown':(pair.coverage*100).toFixed(1)+'%'}.`);
    if(pair?.purpose==='glue'&&pair.planeGapMm!==null&&pair.planeGapMm>2*d.parameters.boardThickness)report.warnings.push(`${panel.id}: GLUE_GAP — mid-plane gap exceeds two calipers. Projection alone is not glue contact.`);
  }
  report.warnings.push('PHYSICAL_TEST_REQUIRED: Projected overlap is an upper bound, not bonded area or proof of inward insertion/locking. Measure caliper, edge setbacks, adhesive coverage, compression, grain, friction and load on paper. No universal factory tolerances are assumed.');
  return report;
}
