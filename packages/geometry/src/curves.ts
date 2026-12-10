import type {Point,Segment} from '../../packaging-format/src';
const tau=Math.PI*2;
function ellipsePoint(s:Segment,angle:number):Point {
 if(s.curve?.kind!=='ellipse')throw Error('Not an ellipse');
 const e=s.curve,c=Math.cos(e.rotation),r=Math.sin(e.rotation),x=e.radiusX*Math.cos(angle),y=e.radiusY*Math.sin(angle);
 return {id:s.id+':ellipse',x:e.center.x+c*x-r*y,y:e.center.y+r*x+c*y};
}
export function arcInfo(segment:Segment){
 if(segment.curve?.kind!=='arc')throw Error('Not a circular arc');
 const c=segment.curve.center,r=Math.hypot(segment.start.x-c.x,segment.start.y-c.y);
 const start=Math.atan2(segment.start.y-c.y,segment.start.x-c.x),end=Math.atan2(segment.end.y-c.y,segment.end.x-c.x);
 let sweep=((end-start)%tau+tau)%tau;if(segment.curve.clockwise){if(sweep<1e-12)sweep=tau;}else{sweep-=tau;}
 return {center:c,radius:r,start,sweep};
}
export function curvePoint(s:Segment,t:number):Point {
 if(s.curve?.kind==='ellipse')return ellipsePoint(s,s.curve.startAngle+s.curve.sweepAngle*t);
 if(s.curve?.kind==='arc'){const a=arcInfo(s),angle=a.start+a.sweep*t;return{id:s.id+':'+t,x:a.center.x+a.radius*Math.cos(angle),y:a.center.y+a.radius*Math.sin(angle)};}
 if(s.curve?.kind==='bezier'){const a=1-t,{control1:b,control2:c}=s.curve;return{id:s.id+':'+t,x:a*a*a*s.start.x+3*a*a*t*b.x+3*a*t*t*c.x+t*t*t*s.end.x,y:a*a*a*s.start.y+3*a*a*t*b.y+3*a*t*t*c.y+t*t*t*s.end.y};}
 return{id:s.id+':'+t,x:s.start.x+(s.end.x-s.start.x)*t,y:s.start.y+(s.end.y-s.start.y)*t};
}
/** Flatten for meshes only; vector exports retain the analytic curve. Error is mm. */
export function sampleSegment(s:Segment,tolerance=.05):Point[]{
 if(!Number.isFinite(tolerance)||tolerance<=0)throw Error('Curve mesh tolerance must be positive and finite');
 if(!s.curve)return[s.start,s.end];
 if(s.curve.kind==='ellipse'){
  // An ellipse is an affine image of a unit circle. The largest radius bounds
  // chord error under that map, including very eccentric or rotated ellipses.
  const e=s.curve,r=Math.max(e.radiusX,e.radiusY),step=2*Math.acos(Math.max(-1,Math.min(1,1-tolerance/Math.max(r,tolerance))));
  const n=Math.max(2,Math.ceil(Math.abs(e.sweepAngle)/Math.max(step,1e-4)));
  if(n>8192)throw Error('Ellipse mesh exceeds bounded tessellation budget');
  return Array.from({length:n+1},(_,i)=>i===0?s.start:i===n?s.end:curvePoint(s,i/n));
 }
 if(s.curve.kind==='arc'){const a=arcInfo(s),step=2*Math.acos(Math.max(-1,Math.min(1,1-tolerance/Math.max(a.radius,tolerance))));const n=Math.max(2,Math.ceil(Math.abs(a.sweep)/Math.max(step,1e-12)));if(n>8192)throw Error('Arc mesh exceeds bounded tessellation budget');return Array.from({length:n+1},(_,i)=>i===0?s.start:i===n?s.end:curvePoint(s,i/n));}
 const points=[s.start];
 const split=(a:Point,b:Point,c:Point,d:Point,depth:number)=>{
  const distance=(p:Point)=>{const dx=d.x-a.x,dy=d.y-a.y,s=dx*dx+dy*dy,t=s?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/s)):0;return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);};
  if(Math.max(distance(b),distance(c))<=tolerance){points.push(d);return;}
  if(depth>=16)throw Error('Bezier mesh exceeds bounded tessellation budget');
  const mid=(p:Point,q:Point)=>({id:s.id+':sample',x:(p.x+q.x)/2,y:(p.y+q.y)/2});
  const ab=mid(a,b),bc=mid(b,c),cd=mid(c,d),abc=mid(ab,bc),bcd=mid(bc,cd),m=mid(abc,bcd);split(a,ab,abc,m,depth+1);split(m,bcd,cd,d,depth+1);
 };split(s.start,s.curve.control1,s.curve.control2,s.end,0);return points;
}
export function segmentPath(s:Segment){
 const n=(v:number)=>String(Number(v.toFixed(6))),p=(v:Point)=>n(v.x)+' '+n(v.y);
 if(s.curve?.kind==='ellipse'){
  const e=s.curve,count=Math.max(1,Math.ceil(Math.abs(e.sweepAngle)/Math.PI));let path='M '+p(s.start);
  for(let i=1;i<=count;i++)path+=' A '+n(e.radiusX)+' '+n(e.radiusY)+' '+n(e.rotation*180/Math.PI)+' 0 '+(e.sweepAngle>0?1:0)+' '+p(i===count?s.end:curvePoint(s,i/count));
  return path;
 }
 if(s.curve?.kind==='arc'){const a=arcInfo(s);if(Math.abs(Math.abs(a.sweep)-tau)<1e-10){const command=' A '+n(a.radius)+' '+n(a.radius)+' 0 0 '+(s.curve.clockwise?1:0)+' ';return 'M '+p(s.start)+command+p(curvePoint(s,.5))+command+p(s.end);}return 'M '+p(s.start)+' A '+n(a.radius)+' '+n(a.radius)+' 0 '+(Math.abs(a.sweep)>Math.PI?1:0)+' '+(s.curve.clockwise?1:0)+' '+p(s.end);}
 if(s.curve?.kind==='bezier')return 'M '+p(s.start)+' C '+p(s.curve.control1)+' '+p(s.curve.control2)+' '+p(s.end);
 return 'M '+p(s.start)+' L '+p(s.end);
}
/** Tight bounds retain extrema, independent of display tessellation. */
export function segmentExtrema(s:Segment):Point[]{
 const candidates=[s.start,s.end];
 if(s.curve?.kind==='ellipse'){
  const e=s.curve,c=Math.cos(e.rotation),r=Math.sin(e.rotation);
  for(const angle of [Math.atan2(-r*e.radiusY,c*e.radiusX),Math.atan2(c*e.radiusY,r*e.radiusX)])for(const a of [angle,angle+Math.PI]){
   const delta=e.sweepAngle>0?((a-e.startAngle)%tau+tau)%tau:-((e.startAngle-a)%tau+tau)%tau,t=delta/e.sweepAngle;
   if(t>=0&&t<=1)candidates.push(curvePoint(s,t));
  }
 }
 if(s.curve?.kind==='arc'){const a=arcInfo(s);for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const delta=a.sweep>0?((angle-a.start)%tau+tau)%tau:-((a.start-angle)%tau+tau)%tau;if(delta/a.sweep>=0&&delta/a.sweep<=1)candidates.push(curvePoint(s,delta/a.sweep));}}
 if(s.curve?.kind==='bezier')for(const axis of ['x','y'] as const){
 const p=s.start[axis],q=s.curve.control1[axis],r=s.curve.control2[axis],v=s.end[axis],a=-p+3*q-3*r+v,b=2*(p-2*q+r),c=q-p;
 const roots=Math.abs(a)<1e-12?(Math.abs(b)>1e-12?[-c/b]:[]):b*b-4*a*c<0?[]:[(-b+Math.sqrt(b*b-4*a*c))/(2*a),(-b-Math.sqrt(b*b-4*a*c))/(2*a)];
 for(const t of roots)if(t>0&&t<1)candidates.push(curvePoint(s,t));
 }return candidates;
}
/** PDF arcs use cubic pieces with an explicit maximum angular interval. */
export function cubicPieces(s:Segment):Array<{start:Point;c1:Point;c2:Point;end:Point}>{
 if(s.curve?.kind==='bezier')return[{start:s.start,c1:s.curve.control1,c2:s.curve.control2,end:s.end}];
 if(s.curve?.kind==='ellipse'){
  const e=s.curve,n=Math.max(1,Math.ceil(Math.abs(e.sweepAngle)/(Math.PI/8))),out=[];
  const derivative=(angle:number)=>({x:-e.radiusX*Math.sin(angle)*Math.cos(e.rotation)-e.radiusY*Math.cos(angle)*Math.sin(e.rotation),y:-e.radiusX*Math.sin(angle)*Math.sin(e.rotation)+e.radiusY*Math.cos(angle)*Math.cos(e.rotation)});
  for(let i=0;i<n;i++){const a=e.startAngle+e.sweepAngle*i/n,b=e.startAngle+e.sweepAngle*(i+1)/n,k=4/3*Math.tan((b-a)/4),start=curvePoint(s,i/n),end=curvePoint(s,(i+1)/n),da=derivative(a),db=derivative(b);out.push({start,c1:{id:s.id+':c1',x:start.x+k*da.x,y:start.y+k*da.y},c2:{id:s.id+':c2',x:end.x-k*db.x,y:end.y-k*db.y},end});}
  return out;
 }
 if(s.curve?.kind!=='arc')return[];
 const a=arcInfo(s),n=Math.max(1,Math.ceil(Math.abs(a.sweep)/(Math.PI/4))),out=[];
 for(let i=0;i<n;i++){const t0=a.start+a.sweep*i/n,t1=a.start+a.sweep*(i+1)/n,k=4/3*Math.tan((t1-t0)/4),start=curvePoint(s,i/n),end=curvePoint(s,(i+1)/n);out.push({start,c1:{id:s.id+':c1',x:start.x-k*a.radius*Math.sin(t0),y:start.y+k*a.radius*Math.cos(t0)},c2:{id:s.id+':c2',x:end.x+k*a.radius*Math.sin(t1),y:end.y-k*a.radius*Math.cos(t1)},end});}return out;
}
