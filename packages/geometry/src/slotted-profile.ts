import type {OpenPackDefinition} from '../../packaging-format/src/index.ts';
import type {ValidationIssue} from './validation.ts';
import {engineeredSlottedCode,slottedLayout} from '../../dieline/src/slotted-layout.ts';
import {evaluateFold} from '../../folding/src/index.ts';
import {projectedFlapPair} from './flap-engineering.ts';

function inspectEngineeredSlotted(d:OpenPackDefinition):ValidationIssue[]{
 const code=engineeredSlottedCode(d);if(!code)return [];
 const p=slottedLayout(code,d.parameters),issues:ValidationIssue[]=[],eps=1e-7;
 const add=(message:string)=>issues.push({id:'slotted-construction:'+issues.length,code:'SLOTTED_CONSTRUCTION_MISMATCH',severity:'error',message});
 for(const message of p.errors)add(message);
 if(d.panels.length!==13||d.hinges.length!==12)add('Expected four walls, eight separate closure flaps and one return glue lap');
 let x=0;
 for(let i=0;i<4;i++){
  const body=d.panels.find(q=>q.id===`panel:body:${i+1}`);
  if(!body){add('Missing reference wall '+(i+1));continue;}
  const xs=body.polygon.map(v=>v.x),ys=body.polygon.map(v=>v.y);
  if(Math.abs(Math.min(...xs)-x)>eps||Math.abs(Math.max(...xs)-x-p.widths[i])>eps||Math.abs(Math.min(...ys)-p.top[i])>eps||Math.abs(Math.max(...ys)-p.bottom[i])>eps)add('Wall '+(i+1)+' contradicts the score envelope/return seam allowance');
  if(i){const h=d.hinges.find(h=>h.childPanelId===body.id);if(!h||h.parentPanelId!==`panel:body:${i}`||h.direction!=='valley'||h.targetAngle!==90||Math.abs(h.axisStart.x-x)>eps||Math.abs(h.axisEnd.x-x)>eps||Math.abs(h.axisStart.y-Math.max(p.top[i],p.top[i-1]))>eps||Math.abs(h.axisEnd.y-Math.min(p.bottom[i],p.bottom[i-1]))>eps)add('Wall '+(i+1)+' must use its actual common vertical 90-degree crease');}
  for(const end of ['top','bottom']){
   const flap=d.panels.find(q=>q.id===`panel:${end}:${i+1}`),h=d.hinges.find(h=>h.childPanelId===flap?.id),y=end==='top'?p.top[i]:p.bottom[i];
   if(!flap||!h){add('Missing '+end+' flap '+(i+1));continue;}
   const reach=Math.max(...flap.polygon.map(v=>Math.abs(v.y-y)));
   if(Math.abs(reach-p.depth[i])>eps||Math.abs(h.axisStart.x-x-p.slot)>eps||Math.abs(h.axisEnd.x-x-p.widths[i]+p.slot)>eps||Math.abs(h.axisStart.y-y)>eps||Math.abs(h.axisEnd.y-y)>eps||h.targetAngle!==90||h.direction!==(end==='top'?'valley':'mountain'))add(`${end} ${i+1}: actual flap/score contradicts FEFCO ${code} nominal profile and declared caliper allowances`);
  }x+=p.widths[i];
 }
 if(d.hinges.some(h=>h.thicknessOffset!==0||!h.id.startsWith('hinge:slotted:')))add('Explicit scored revisions require attached neutral axes, not offset pivots or legacy display shims');
 const lap=d.panels.find(p=>p.id==='panel:glue'),first=d.panels.find(p=>p.id==='panel:body:1'),joint=d.hinges.find(h=>h.childPanelId==='panel:glue');
 if(!lap||lap.role!=='glue'||!first||joint?.parentPanelId!=='panel:body:4'||joint.direction!=='valley'||joint.targetAngle!==90)add('The return glue lap must connect wall 4 to receiving wall 1');
 else{
  const f=evaluateFold(d,1),pair=projectedFlapPair(lap,first,f.transforms.get(lap.id)!,f.transforms.get(first.id)!,'glue');
  if(pair.status!=='projected-overlap'||pair.coverage===null||pair.coverage<.999999||pair.planeGapMm===null||Math.abs(pair.planeGapMm-d.parameters.boardThickness)>eps)add('Return glue lap does not lie one caliper inside, fully over the receiving first wall');
 }
 // The actual die and panel mesh must describe exactly the same atomic edges.
 // This detects a missing/moved CUT even when the preview polygons still look good.
 const key=(a:{x:number;y:number},b:{x:number;y:number})=>[a,b].map(v=>v.x.toFixed(6)+','+v.y.toFixed(6)).sort().join('|');
 const edges=new Map<string,number>();for(const panel of d.panels)panel.polygon.forEach((a,i)=>{const k=key(a,panel.polygon[(i+1)%panel.polygon.length]);edges.set(k,(edges.get(k)??0)+1);});
 const segments=new Map<string,string>();
 for(const s of d.geometry.segments){
  if(!['cut','crease','score','perforation'].includes(s.semantic))continue;
  const k=key(s.start,s.end),owners=edges.get(k);
  if(s.curve||!owners||owners>2||s.semantic!==(owners===2?'crease':'cut')||segments.has(k))add('CUT/CREASE contour or seam relief mismatch: '+s.id);
  segments.set(k,s.id);
 }
 for(const k of edges.keys())if(!segments.has(k))add('A panel boundary is missing from the actual die: '+k);
 return issues;
}

/** Basic FEFCO schematic proportions (12th edition pp18-20), NOT factory
 * caliper compensation or standard certification. The legacy clean-room ratio
 * profiles must not be exported under these codes while contradicting them. */
export function inspectSlottedProfile(d:OpenPackDefinition):ValidationIssue[]{
 if(engineeredSlottedCode(d))return inspectEngineeredSlotted(d);
 const match=d.id.match(/^template:packlib:fefco-(020[2-6]):v1$/);if(!match)return [];
 const code=match[1],l=d.parameters.length,w=d.parameters.width,issues:ValidationIssue[]=[];
 const expected=code==='0203'?[w,w,w,w]:code==='0204'?[w/2,l/2,w/2,l/2]:code==='0205'?[l/2,l/2,l/2,l/2]:[w,l/2,w,l/2];
 for(const end of ['top','bottom']){
  const depths=[1,2,3,4].map(n=>{
   const p=d.panels.find(p=>p.id===`panel:${end}:${n}`),h=d.hinges.find(h=>h.childPanelId===p?.id);if(!p||!h)return NaN;
   const dx=h.axisEnd.x-h.axisStart.x,dy=h.axisEnd.y-h.axisStart.y,span=Math.hypot(dx,dy);
   return Math.max(...p.polygon.map(p=>Math.abs((p.x-h.axisStart.x)*dy-(p.y-h.axisStart.y)*dx)/span));
  });
  const mismatch=code==='0202'?depths.some(v=>!Number.isFinite(v)||v<w/2-1e-6||Math.abs(v-depths[0])>1e-6):depths.some((v,i)=>!Number.isFinite(v)||Math.abs(v-expected[i])>1e-6);
  if(mismatch)issues.push({id:`standard-profile:${end}`,code:'STANDARD_PROFILE_MISMATCH',severity:'error',message:`FEFCO ${code} ${end}: current depths [${depths.map(n=>n.toFixed(2)).join(', ')}] mm contradict the nominal reference profile ${code==='0202'?'equal (W + overlap)/2':`[${expected.join(', ')}] mm`}. Reconstruct and verify board/assembly allowances before cutting; this check is not certification.`});
 }return issues;
}
