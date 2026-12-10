import type {Point,Segment} from '../../packaging-format/src';
import {cubicPieces} from '../../geometry/src/curves.ts';
export type Affine=readonly[number,number,number,number,number,number];
export const identity:Affine=[1,0,0,1,0,0];
export function combine(a:Affine,b:Affine):Affine{return[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];}
export function parseTransform(text=''):Affine{
 let out=identity,consumed='';
 for(const match of text.matchAll(/([a-z]+)\s*\(([^)]*)\)/gi)){
 consumed+=match[0];const v=match[2].trim().split(/[\s,]+/).filter(Boolean).map(Number);if(v.some(x=>!Number.isFinite(x)))throw Error('Invalid SVG transform');
 let m:Affine;switch(match[1].toLowerCase()){
 case 'matrix':if(v.length!==6)throw Error('Invalid matrix');m=v as unknown as Affine;break;
 case 'translate':if(v.length<1||v.length>2)throw Error('Invalid translate');m=[1,0,0,1,v[0],v[1]??0];break;
 case 'scale':if(v.length<1||v.length>2)throw Error('Invalid scale');m=[v[0],0,0,v[1]??v[0],0,0];break;
 case 'rotate':{if(v.length!==1&&v.length!==3)throw Error('Invalid rotate');const a=v[0]*Math.PI/180,c=Math.cos(a),s=Math.sin(a);m=[c,s,-s,c,0,0];if(v.length===3)m=combine(combine([1,0,0,1,v[1],v[2]],m),[1,0,0,1,-v[1],-v[2]]);break;}
 case 'skewx':case 'skewy':{if(v.length!==1)throw Error('Invalid skew');const t=Math.tan(v[0]*Math.PI/180);m=match[1].toLowerCase()==='skewx'?[1,0,t,1,0,0]:[1,t,0,1,0,0];break;}
 default:throw Error('Unsupported transform '+match[1]);
 }out=combine(out,m);
 }if(text.replace(/[\s,]/g,'')!==consumed.replace(/[\s,]/g,''))throw Error('Unsupported SVG transform syntax');return out;
}
export function transformed(s:Segment,m:Affine):Segment[]{
 const p=(v:Point):Point=>({...v,x:m[0]*v.x+m[2]*v.y+m[4],y:m[1]*v.x+m[3]*v.y+m[5]});
 if(s.curve?.kind==='ellipse'){
  // Similarities preserve an analytic ellipse. A general skew requires a
  // conic decomposition, so reject it instead of silently degrading precision.
  const x=Math.hypot(m[0],m[1]),y=Math.hypot(m[2],m[3]);
  if(x<=1e-12||Math.abs(x-y)>1e-8||Math.abs(m[0]*m[2]+m[1]*m[3])>1e-8)throw Error('Non-similarity ellipse transform is not supported');
  const e=s.curve,reflected=m[0]*m[3]-m[1]*m[2]<0,rotation=Math.atan2(m[1]*Math.cos(e.rotation)+m[3]*Math.sin(e.rotation),m[0]*Math.cos(e.rotation)+m[2]*Math.sin(e.rotation));
  return [{...s,start:p(s.start),end:p(s.end),curve:{...e,center:p(e.center),radiusX:e.radiusX*x,radiusY:e.radiusY*x,rotation,startAngle:reflected?-e.startAngle:e.startAngle,sweepAngle:reflected?-e.sweepAngle:e.sweepAngle}}];
 }
 if(s.curve?.kind==='arc'){
  const scaleX=Math.hypot(m[0],m[1]),scaleY=Math.hypot(m[2],m[3]),orthogonal=Math.abs(m[0]*m[2]+m[1]*m[3])<1e-8;
  if(orthogonal&&Math.abs(scaleX-scaleY)<1e-8)return[{...s,start:p(s.start),end:p(s.end),curve:{kind:'arc',center:p(s.curve.center),clockwise:m[0]*m[3]-m[1]*m[2]<0?!s.curve.clockwise:s.curve.clockwise}}];
  return cubicPieces(s).map((piece,i)=>({...s,id:s.id+':'+i,start:p(piece.start),end:p(piece.end),curve:{kind:'bezier',control1:p(piece.c1),control2:p(piece.c2)}}));
 }
 return[{...s,start:p(s.start),end:p(s.end),curve:s.curve?{kind:'bezier',control1:p(s.curve.control1),control2:p(s.curve.control2)}:undefined}];
}
