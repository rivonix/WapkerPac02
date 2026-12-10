type V=[number,number,number];
const dot=(a:V,b:V)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(v:V):V=>{const n=Math.hypot(...v);return v.map(x=>x/n) as V;};
const rotate=(v:V,axis:V,deg:number):V=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),k=unit(axis),q=cross(k,v),d=dot(k,v);return v.map((x,i)=>x*c+q[i]*s+k[i]*d*(1-c)) as V;};
const around=(axis:V,a:V,b:V)=>{const k=unit(axis),u=a.map((x,i)=>x-k[i]*dot(k,a)) as V,v=b.map((x,i)=>x-k[i]*dot(k,b)) as V;return Math.atan2(dot(k,cross(u,v)),dot(u,v))*180/Math.PI;};
const smooth=(p:number)=>{const t=Math.max(0,Math.min(1,p));return t*t*t*(t*(t*6-15)+10);};
/** Corner at the origin in a right-handed local frame. The chamfer wall and
 * two articulated gussets close a glue loop onto the trimmed long wall.
 * The receiver is cut away under the filler gusset; only its outside ear glues.
 */
export function octagonCornerAngles(progress:number){
 const factory=.35;
 if(progress<=factory)return {a:0,b:180*smooth(progress/factory),gusset:0,ear:0};
 const a=90*smooth((progress-factory)/(1-factory)),r=a*Math.PI/180,A=(Math.cos(r)-1-Math.SQRT2)/Math.SQRT2,B=Math.sin(r);
 const b=(Math.atan2(B,A)-Math.acos(Math.max(-1,Math.min(1,1/Math.hypot(A,B)))))*180/Math.PI;
 const d:V=[1,1,0],tb:V=[-1,-1,0],nb:V=[-1,1,0],g:V=[.5,(1+Math.SQRT2)*.5,0];
 const gluedG=rotate(rotate(g,d,-180),[1,0,0],-a),gInB=rotate(gluedG,tb,-b),gusset=around(nb,g,gInB);
 const dInGusset=rotate(rotate(rotate(d,[1,0,0],-a),tb,-b),nb,-gusset),rawEar=around(g,d,dInGusset),ear=rawEar>90?rawEar-360:rawEar;
 return {a,b,gusset,ear};
}
