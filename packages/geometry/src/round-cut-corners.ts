import type {OpenPackDefinition,Point,Segment} from '../../packaging-format/src/index.ts';
import {sampleSegment} from './curves.ts';
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y),same=(a:Point,b:Point)=>distance(a,b)<1e-6;
/** Round only private cut/cut vertices. Shared edges and hinge endpoints are
 * deliberately excluded: rounding a crease would disconnect rigid panels. */
export function roundCutCorners(d:OpenPackDefinition,panelId:string,indices:number[],radius:number){
 const panel=d.panels.find(p=>p.id===panelId);if(!panel||radius<=0)return d;
 const polygon=panel.polygon,edges=polygon.map((a,i)=>d.geometry.segments.find(s=>(same(s.start,a)&&same(s.end,polygon[(i+1)%polygon.length]))||(same(s.end,a)&&same(s.start,polygon[(i+1)%polygon.length]))));
 const corners=new Map<number,{start:Point;end:Point;arc:Segment}>();
 const area=polygon.reduce((sum,a,i)=>{const b=polygon[(i+1)%polygon.length];return sum+a.x*b.y-a.y*b.x;},0);
 for(const i of indices){
  const before=(i+polygon.length-1)%polygon.length,after=(i+1)%polygon.length,v=polygon[i],a=polygon[before],b=polygon[after],incoming=edges[before],outgoing=edges[i];
  if(!incoming||!outgoing||incoming.semantic!=='cut'||outgoing.semantic!=='cut'||incoming.curve||outgoing.curve)continue;
  if(((v.x-a.x)*(b.y-v.y)-(v.y-a.y)*(b.x-v.x))*area<=0)continue;
  const privateEdge=(s:Segment)=>!d.panels.some(p=>p!==panel&&p.polygon.some((x,k)=>{const y=p.polygon[(k+1)%p.polygon.length];return same(x,s.start)&&same(y,s.end)||same(x,s.end)&&same(y,s.start);}));
  if(!privateEdge(incoming)||!privateEdge(outgoing))continue;
  const la=distance(a,v),lb=distance(b,v),u={x:(a.x-v.x)/la,y:(a.y-v.y)/la},w={x:(b.x-v.x)/lb,y:(b.y-v.y)/lb},theta=Math.acos(Math.max(-1,Math.min(1,u.x*w.x+u.y*w.y)));
  if(theta<1e-5||Math.PI-theta<1e-5)continue;
  const inset=Math.min(radius/Math.tan(theta/2),la*.4,lb*.4),r=inset*Math.tan(theta/2),bisector=Math.hypot(u.x+w.x,u.y+w.y),offset=r/Math.sin(theta/2),point=(suffix:string,x:number,y:number):Point=>({id:`${panel.id}:round:${i}:${suffix}`,x,y});
  const start=point('a',v.x+u.x*inset,v.y+u.y*inset),end=point('b',v.x+w.x*inset,v.y+w.y*inset),center=point('center',v.x+(u.x+w.x)/bisector*offset,v.y+(u.y+w.y)/bisector*offset);
  const clockwise=(v.x-a.x)*(b.y-v.y)-(v.y-a.y)*(b.x-v.x)>0;
  corners.set(i,{start,end,arc:{id:`cut:round:${panel.id}:${i}`,semantic:'cut',start,end,curve:{kind:'arc',center,clockwise}}});
 }
 if(!corners.size)return d;
 for(let i=0;i<polygon.length;i++){
  const edge=edges[i],next=(i+1)%polygon.length;if(!edge||(!corners.has(i)&&!corners.has(next)))continue;
  const start=corners.get(i)?.end??polygon[i],end=corners.get(next)?.start??polygon[next],forward=same(edge.start,polygon[i]);edge.start=forward?start:end;edge.end=forward?end:start;
 }
 panel.polygon=polygon.flatMap((p,i)=>corners.has(i)?sampleSegment(corners.get(i)!.arc,.03):[p]);panel.localOrigin=panel.polygon[0];
 d.geometry.segments.push(...[...corners.values()].map(c=>c.arc));d.lineGroups.cut=d.geometry.segments.filter(s=>s.semantic==='cut').map(s=>s.id);return d;
}
