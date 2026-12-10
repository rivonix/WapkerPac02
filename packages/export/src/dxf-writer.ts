import {arcInfo} from '../../geometry/src/curves.ts';
import type {Segment,SegmentSemantic} from '../../packaging-format/src/index.ts';
const num=(value:number)=>{if(!Number.isFinite(value))throw Error('Invalid coordinate');return String(Number(value.toFixed(6)));};
const layerColor:Record<string,number>={cut:7,crease:1,score:5,perforation:6,construction:8,bleed:6,safe:3};
/** Low-level 1:1 mm writer. Packaging callers must pass their export gate first. */
export function writePlanarDxf(segments:Segment[],layers:SegmentSemantic[]) { const groups:(string|number)[]=[];
  const pair=(code:number,value:string|number)=>groups.push(code,value);
  pair(0,'SECTION');pair(2,'HEADER');pair(9,'$ACADVER');pair(1,'AC1015');pair(9,'$INSUNITS');pair(70,4);pair(9,'$MEASUREMENT');pair(70,1);pair(0,'ENDSEC');
  pair(0,'SECTION');pair(2,'TABLES');pair(0,'TABLE');pair(2,'LTYPE');pair(70,1);pair(0,'LTYPE');pair(2,'CONTINUOUS');pair(70,0);pair(3,'Solid line');pair(72,65);pair(73,0);pair(40,0);pair(0,'ENDTAB');
  pair(0,'TABLE');pair(2,'LAYER');pair(70,layers.length);
  for(const layer of layers){pair(0,'LAYER');pair(2,layer.toUpperCase());pair(70,0);pair(62,layerColor[layer]);pair(6,'CONTINUOUS');}
  pair(0,'ENDTAB');pair(0,'ENDSEC');pair(0,'SECTION');pair(2,'ENTITIES');
  for(const s of segments){
    if(s.curve?.kind==='ellipse'){
      const e=s.curve,swap=e.radiusY>e.radiusX,rotation=e.rotation+(swap?Math.PI/2:0),major=Math.max(e.radiusX,e.radiusY),minor=Math.min(e.radiusX,e.radiusY),tau=Math.PI*2;
      const parameter=e.startAngle-(swap?Math.PI/2:0),full=Math.abs(Math.abs(e.sweepAngle)-tau)<1e-8;
      let start=-parameter,end=-(parameter+e.sweepAngle);if(e.sweepAngle>0)[start,end]=[end,start];
      const precise=(v:number)=>String(Number(v.toFixed(12))),rad=(v:number)=>precise(((v%tau)+tau)%tau);
      pair(0,'ELLIPSE');pair(100,'AcDbEntity');pair(8,s.semantic.toUpperCase());pair(100,'AcDbEllipse');pair(10,num(e.center.x));pair(20,num(-e.center.y));pair(30,0);
      pair(11,num(major*Math.cos(rotation)));pair(21,num(-major*Math.sin(rotation)));pair(31,0);pair(210,0);pair(220,0);pair(230,1);pair(40,precise(minor/major));pair(41,full?0:rad(start));pair(42,full?precise(tau):rad(end));continue;
    }
    if(s.curve?.kind==='arc'){
      const a=arcInfo(s);if(Math.abs(Math.abs(a.sweep)-Math.PI*2)<1e-10){pair(0,'CIRCLE');pair(100,'AcDbEntity');pair(8,s.semantic.toUpperCase());pair(100,'AcDbCircle');pair(10,num(a.center.x));pair(20,num(-a.center.y));pair(30,0);pair(40,num(a.radius));continue;}let start=-a.start,end=-(a.start+a.sweep);if(a.sweep>0)[start,end]=[end,start];
      const deg=(v:number)=>String(Number((((v*180/Math.PI)%360+360)%360).toFixed(12)));
      pair(0,'ARC');pair(100,'AcDbEntity');pair(8,s.semantic.toUpperCase());pair(100,'AcDbCircle');pair(10,num(a.center.x));pair(20,num(-a.center.y));pair(30,0);pair(40,num(a.radius));pair(100,'AcDbArc');pair(50,deg(start));pair(51,deg(end));continue;
    }
    if(s.curve?.kind==='bezier'){
      pair(0,'SPLINE');pair(100,'AcDbEntity');pair(8,s.semantic.toUpperCase());pair(100,'AcDbSpline');pair(70,8);pair(71,3);pair(72,8);pair(73,4);pair(74,0);
      for(const k of [0,0,0,0,1,1,1,1])pair(40,k);for(const p of [s.start,s.curve.control1,s.curve.control2,s.end]){pair(10,num(p.x));pair(20,num(-p.y));pair(30,0);}continue;
    }
    pair(0,'LINE');pair(100,'AcDbEntity');pair(8,s.semantic.toUpperCase());pair(100,'AcDbLine');pair(10,num(s.start.x));pair(20,num(-s.start.y));pair(30,0);pair(11,num(s.end.x));pair(21,num(-s.end.y));pair(31,0);}
  pair(0,'ENDSEC');pair(0,'EOF');return groups.join('\r\n')+'\r\n';
}
