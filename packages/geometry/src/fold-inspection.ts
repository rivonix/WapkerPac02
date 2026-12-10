import type { OpenPackDefinition, Point3 } from '../../packaging-format/src';
import { evaluateFold, panelFoldLayerOffset, panelWorldVertices } from '../../folding/src/index.ts';
import { closureKind, isShellPanel } from '../../dieline/src/closure.ts';
import { validateDefinition } from './validation.ts';
import { inspectBoardClearance,inspectClosureLayers } from './board-clearance.ts';
import {creaseConnectionGap} from '../../folding/src/crease-connections.ts';
import {inspectSlottedStock} from './slotted-stock.ts';

export type FoldFinding = { code: string; message: string; panelIds: string[]; progress: number; segmentId?:string; gapMm?:number };
const sub = (a: Point3, b: Point3): Point3 => ({ x: a.x-b.x, y: a.y-b.y, z: a.z-b.z });
const dot = (a: Point3, b: Point3) => a.x*b.x+a.y*b.y+a.z*b.z;
const cross = (a: Point3, b: Point3): Point3 => ({ x:a.y*b.z-a.z*b.y, y:a.z*b.x-a.x*b.z, z:a.x*b.y-a.y*b.x });
const normal = (p: Point3[]) => { for (let i=1;i<p.length-1;i++) { const n=cross(sub(p[i],p[0]),sub(p[i+1],p[0])); const length=Math.hypot(n.x,n.y,n.z); if(length>1e-9)return { x:n.x/length,y:n.y/length,z:n.z/length }; } return {x:0,y:0,z:0}; };
function contains(point: Point3, polygon: Point3[], n: Point3, margin=0) {
  const omit = Math.abs(n.x)>Math.abs(n.y) && Math.abs(n.x)>Math.abs(n.z) ? 'x' : Math.abs(n.y)>Math.abs(n.z) ? 'y' : 'z';
  const axes = (['x','y','z'] as const).filter(axis=>axis!==omit); const [u,v]=axes;
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
    const a=polygon[i],b=polygon[j];
    const du=b[u]-a[u],dv=b[v]-a[v],length2=du*du+dv*dv;
    const t=length2?Math.max(0,Math.min(1,((point[u]-a[u])*du+(point[v]-a[v])*dv)/length2)):0;
    if(margin<=0 && Math.hypot(point[u]-a[u]-t*du,point[v]-a[v]-t*dv)<Math.max(1e-7,-margin))return true;
    if(margin>0 && Math.hypot(point[u]-a[u]-t*du,point[v]-a[v]-t*dv)<margin)return false;
    if((a[v]>point[v])!==(b[v]>point[v]) && point[u]<(b[u]-a[u])*(point[v]-a[v])/(b[v]-a[v])+a[u])inside=!inside;
  }
  return inside;
}
/** Proper surface crossing only: shared edges and coplanar intentional overlaps are excluded. */
export function surfacesCross(a: Point3[], b: Point3[], tolerance=.01) {
  const n=normal(b);
  for(let i=0;i<a.length;i++) {
    const p=a[i],q=a[(i+1)%a.length]; const d=dot(sub(p,b[0]),n),e=dot(sub(q,b[0]),n);
    if(!((d>tolerance && e<-tolerance)||(d<-tolerance && e>tolerance)))continue;
    const t=d/(d-e),hit={x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t,z:p.z+(q.z-p.z)*t};
    if(contains(hit,b,n,tolerance))return true;
  }
  return false;
}
/** Convex aperture of the folded shell, not its rectangular bounding box.
 * This keeps triangular/polygonal end caps from being tested outside their
 * actual cross-section. It remains a coarse closure check, not an air seal. */
function apertureHull(points:Point3[],u:'x'|'y'|'z',v:'x'|'y'|'z',axis:'x'|'y'|'z',plane:number){
 const unique=[...new Map(points.map(p=>[p[u].toFixed(6)+','+p[v].toFixed(6),{...p,[axis]:plane}])).values()].sort((a,b)=>a[u]-b[u]||a[v]-b[v]);
 const cross=(a:Point3,b:Point3,c:Point3)=>(b[u]-a[u])*(c[v]-a[v])-(b[v]-a[v])*(c[u]-a[u]),lower:Point3[]=[],upper:Point3[]=[];
 for(const p of unique){while(lower.length>=2&&cross(lower.at(-2)!,lower.at(-1)!,p)<=1e-8)lower.pop();lower.push(p);}
 for(const p of unique.toReversed()){while(upper.length>=2&&cross(upper.at(-2)!,upper.at(-1)!,p)<=1e-8)upper.pop();upper.push(p);}lower.pop();upper.pop();return lower.concat(upper);
}
export function inspectFolding(definition: OpenPackDefinition, samples=21) {
  const findings: FoldFinding[] = validateDefinition(definition).map(issue=>({code:issue.code,message:issue.message,panelIds:definition.panels.some(p=>p.id===issue.objectId)?[issue.objectId!]:[],progress:0}));
  const seen=new Set<string>(); const adjacent=new Set(definition.hinges.map(h=>[h.parentPanelId,h.childPanelId].sort().join('|')));
  const count=Math.max(2,Math.min(101,Math.trunc(samples)));
  const connectionWorst=new Map<string,FoldFinding>();
  for(let sample=0;sample<count;sample++) {
    const progress=sample/(count-1); const fold=evaluateFold(definition,progress);
    for(const c of definition.creaseConnections??[]){
      const gap=creaseConnectionGap(definition,fold,c);
      if(gap>.01&&gap>(connectionWorst.get(c.segmentId)?.gapMm??0))connectionWorst.set(c.segmentId,{code:'CONTINUOUS_CREASE_GAP',message:`${c.segmentId}: continuous material separates ${gap.toFixed(3)} mm; closed-loop kinematics are not satisfied`,panelIds:[...c.panelIds],segmentId:c.segmentId,gapMm:gap,progress});
    }
    const world=definition.panels.map(panel=>({panel,vertices:panelWorldVertices(panel,fold.transforms.get(panel.id)!,panelFoldLayerOffset(definition,panel)*progress)}));
    for(let i=0;i<world.length;i++)for(let j=i+1;j<world.length;j++) {
      const a=world[i],b=world[j],key=[a.panel.id,b.panel.id].sort().join('|');
      if(adjacent.has(key)||seen.has(key))continue;
      const tolerance=Math.max(.05,definition.parameters.boardThickness);
      if(surfacesCross(a.vertices,b.vertices,tolerance)||surfacesCross(b.vertices,a.vertices,tolerance)) {
        seen.add(key); findings.push({code:'SURFACE_CROSSING',message:`${a.panel.label} crosses ${b.panel.label}`,panelIds:[a.panel.id,b.panel.id],progress});
      }
    }
    if(sample!==count-1)continue;
    const bodies=world.filter(item=>isShellPanel(item.panel)).flatMap(item=>item.vertices);
    if(!bodies.length)continue;
    const axes=['x','y','z'] as const;
    const bounds=Object.fromEntries(axes.map(axis=>[axis,{min:Math.min(...bodies.map(p=>p[axis])),max:Math.max(...bodies.map(p=>p[axis]))}])) as Record<typeof axes[number],{min:number;max:number}>;
    const allowance=Math.max(.5,definition.parameters.boardThickness*3);
    for(const item of world.filter(item=>item.panel.role==='glue'||/tab|tuck/i.test(item.panel.id))) {
      if(item.vertices.some(p=>axes.some(axis=>p[axis]<bounds[axis].min-allowance||p[axis]>bounds[axis].max+allowance)))
        findings.push({code:'TAB_OUTSIDE',message:`${item.panel.label} extends beyond the body envelope`,panelIds:[item.panel.id],progress:1});
    }
    // Coarse aperture sampling detects substantial uncovered closure areas, not airtightness.
    if(closureKind(definition)==='closed-design') {
      const axis=definition.panels.some(p=>p.id==='panel:base')?'z':'y';
      const [u,v]=axes.filter(a=>a!==axis);
      for(const side of ['min','max'] as const) {
        const plane=bounds[axis][side]; let uncovered=0;
        const aperture=apertureHull(bodies,u,v,axis,plane),apertureNormal=normal(aperture);
        const candidates=world.filter(item=>Math.abs(normal(item.vertices)[axis])>.98 && item.vertices.every(p=>Math.abs(p[axis]-plane)<=allowance));
        const seamTol=Math.min(.25,definition.parameters.boardThickness*.1);
        for(let a=0;a<5;a++)for(let b=0;b<5;b++) {
          const point={x:0,y:0,z:0}; point[axis]=plane; point[u]=bounds[u].min+(a+.5)/5*(bounds[u].max-bounds[u].min); point[v]=bounds[v].min+(b+.5)/5*(bounds[v].max-bounds[v].min);
          if(!contains(point,aperture,apertureNormal))continue;
          if(!candidates.some(item=>contains(point,item.vertices,normal(item.vertices),-seamTol)))uncovered++;
        }
        if(uncovered) findings.push({code:'CLOSURE_GAP',message:`Closure ${side}: ${uncovered}/25 sample points uncovered`,panelIds:candidates.map(item=>item.panel.id),progress:1});
      }
    }
  }
  findings.push(...inspectBoardClearance(definition,count));
  findings.push(...inspectClosureLayers(definition));
  findings.push(...inspectSlottedStock(definition,count));
  findings.push(...connectionWorst.values());
  return { findings, samples:count, note:'Sampled surface/shell inspection plus 100%-pose closure slab clearance. Shared-hinge contacts and other coplanar contacts remain outside the general crossing test. Does not simulate swept closure slabs, board compression, contact forces or certify manufacturing fit.' };
}
