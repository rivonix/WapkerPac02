import type {Segment,Point} from '../../packaging-format/src';
export type RawCurve={x1:number;y1:number;x2:number;y2:number;curve?:Segment['curve']};
type XY={x:number;y:number};
const point=(p:XY):Point=>({id:'import:control',...p});
function svgArc(a:XY,b:XY,rx:number,ry:number,rotation:number,large:number,sweep:number):RawCurve[]{
 rx=Math.abs(rx);ry=Math.abs(ry);if(!rx||!ry)return[{x1:a.x,y1:a.y,x2:b.x,y2:b.y}];if(Math.hypot(a.x-b.x,a.y-b.y)<1e-10)return[];
 const angle=rotation*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle),dx=(a.x-b.x)/2,dy=(a.y-b.y)/2;
 const x=c*dx+s*dy,y=-s*dx+c*dy,scale=x*x/(rx*rx)+y*y/(ry*ry);if(scale>1){rx*=Math.sqrt(scale);ry*=Math.sqrt(scale);}
 const factor=(large===sweep?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*y*y-ry*ry*x*x)/(rx*rx*y*y+ry*ry*x*x)));
 const cxp=factor*rx*y/ry,cyp=-factor*ry*x/rx,center={x:c*cxp-s*cyp+(a.x+b.x)/2,y:s*cxp+c*cyp+(a.y+b.y)/2};
 if(Math.abs(rx-ry)<1e-8)return[{x1:a.x,y1:a.y,x2:b.x,y2:b.y,curve:{kind:'arc',center:point(center),clockwise:!!sweep}}];
 const start=Math.atan2((y-cyp)/ry,(x-cxp)/rx),end=Math.atan2((-y-cyp)/ry,(-x-cxp)/rx);let delta=end-start;if(sweep&&delta<0)delta+=Math.PI*2;if(!sweep&&delta>0)delta-=Math.PI*2;
 const n=Math.ceil(Math.abs(delta)/(Math.PI/4)),out:RawCurve[]=[];
 const pos=(t:number)=>({x:center.x+rx*c*Math.cos(t)-ry*s*Math.sin(t),y:center.y+rx*s*Math.cos(t)+ry*c*Math.sin(t)});
 const tangent=(t:number)=>({x:-rx*c*Math.sin(t)-ry*s*Math.cos(t),y:-rx*s*Math.sin(t)+ry*c*Math.cos(t)});
 for(let i=0;i<n;i++){const t0=start+delta*i/n,t1=start+delta*(i+1)/n,k=4/3*Math.tan((t1-t0)/4),p=i===0?a:pos(t0),q=i===n-1?b:pos(t1),u=tangent(t0),v=tangent(t1);out.push({x1:p.x,y1:p.y,x2:q.x,y2:q.y,curve:{kind:'bezier',control1:point({x:p.x+k*u.x,y:p.y+k*u.y}),control2:point({x:q.x-k*v.x,y:q.y-k*v.y})}});}return out;
}
/** SVG path parser retains circular arcs/cubic curves; unsupported commands fail explicitly. */
export function pathCurves(d:string):RawCurve[]{
 const tokens=d.match(/[a-df-zA-DF-Z]|[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/g)??[],out:RawCurve[]=[];let i=0,command='',x=0,y=0,sx=0,sy=0,previous='',control:XY|null=null;
 const read=()=>{if(i>=tokens.length||/^[a-z]$/i.test(tokens[i]))throw Error('Incomplete SVG path command');const v=Number(tokens[i++]);if(!Number.isFinite(v))throw Error('Invalid path coordinate');return v;};
 const end=()=>{const a=read(),b=read();return command===command.toLowerCase()?{x:x+a,y:y+b}:{x:a,y:b};};
 const add=(p:XY,curve?:Segment['curve'])=>{out.push({x1:x,y1:y,x2:p.x,y2:p.y,curve});x=p.x;y=p.y;};
 while(i<tokens.length){
  if(/^[a-z]$/i.test(tokens[i]))command=tokens[i++];if(!command)throw Error('Missing SVG command');const upper=command.toUpperCase(),relative=command===command.toLowerCase(),origin={x,y};
  if(upper==='M'){const p=end();x=p.x;y=p.y;sx=x;sy=y;command=relative?'l':'L';control=null;previous='M';continue;}
  if(upper==='Z'){if(x!==sx||y!==sy)add({x:sx,y:sy});command='';control=null;previous='Z';continue;}
  if(upper==='L')add(end());
  else if(upper==='H'){const v=read();add({x:relative?x+v:v,y});}
  else if(upper==='V'){const v=read();add({x,y:relative?y+v:v});}
  else if(upper==='C'||upper==='S'){
   const c1=upper==='C'?end():control&&['C','S'].includes(previous)?{x:2*x-control.x,y:2*y-control.y}:{x,y},c2=end(),p=end();add(p,{kind:'bezier',control1:point(c1),control2:point(c2)});control=c2;
  }else if(upper==='Q'||upper==='T'){
   const q:XY=upper==='Q'?end():control&&['Q','T'].includes(previous)?{x:2*x-control.x,y:2*y-control.y}:{x,y},p=end();
   add(p,{kind:'bezier',control1:point({x:origin.x+(q.x-origin.x)*2/3,y:origin.y+(q.y-origin.y)*2/3}),control2:point({x:p.x+(q.x-p.x)*2/3,y:p.y+(q.y-p.y)*2/3})});control=q;
  }else if(upper==='A'){const rx=read(),ry=read(),rotation=read(),large=read(),sweep=read(),p=end();if(![0,1].includes(large)||![0,1].includes(sweep))throw Error('Invalid arc flags');out.push(...svgArc(origin,p,rx,ry,rotation,large,sweep));x=p.x;y=p.y;}
  else throw Error('Unsupported SVG path command '+command);
  if(!['C','S','Q','T'].includes(upper))control=null;previous=upper;
 }
 return out;
}
