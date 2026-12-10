import type {OpenPackDefinition,Segment,Point} from '../../packaging-format/src';
import {sampleSegment} from '../../geometry/src/curves.ts';
import {boardAllowances} from '../../dieline/src/board-allowances.ts';
/** A cut-only semicircular finger relief; the lid hinge remains straight. */
export function addTuckRelief(d:OpenPackDefinition){
 const panel=d.panels.find(p=>p.id==='panel:tuck');if(!panel)return d;
 const a=panel.polygon[0],b=panel.polygon[1],r=boardAllowances(d.parameters).fingerRadius;
 const x=(a.x+b.x)/2,y=a.y;
 const point=(id:string,x:number,y:number):Point=>({id,x,y});
 const start=point('relief:a',x-r,y),end=point('relief:b',x+r,y);
 const arc:Segment={id:'cut:tuck-relief',semantic:'cut',start,end,curve:{kind:'arc',center:point('relief:center',x,y),clockwise:false}};
 const original=d.geometry.segments.find(s=>s.semantic==='cut'&&Math.abs(s.start.y-y)<1e-6&&Math.abs(s.end.y-y)<1e-6&&Math.abs(Math.min(s.start.x,s.end.x)-a.x)<1e-6&&Math.abs(Math.max(s.start.x,s.end.x)-b.x)<1e-6);
 if(!original)throw Error('Missing tuck outer edge');
 const edges:Segment[]=[{id:original.id+':left',semantic:'cut',start:a,end:start},arc,{id:original.id+':right',semantic:'cut',start:end,end:b}];
 d.geometry.segments=d.geometry.segments.filter(s=>s.id!==original.id).concat(edges);
 d.lineGroups.cut=d.geometry.segments.filter(s=>s.semantic==='cut').map(s=>s.id);
 panel.polygon=[a,...sampleSegment(arc,.03),b,...panel.polygon.slice(2)];
 return d;
}
