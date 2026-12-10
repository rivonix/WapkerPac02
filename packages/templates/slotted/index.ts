import type {PackagingParameters} from '../../packaging-format/src';
import {slottedLayout,slottedTemplateId,type SlottedStyle} from '../../dieline/src/slotted-layout.ts';
import {buildTemplateDefinition,kraftMaterial,polygon,rectangle,type HingeSpec,type PanelSpec,type TemplateGenerationOptions} from '../shared.ts';
type XY=[number,number];

/** Split boundaries at actual crease endpoints before sharing edges. This
 * preserves real short CUT reliefs alongside a partial common wall crease. */
function splitBoundaries(panels:PanelSpec[],hinges:HingeSpec[]):PanelSpec[]{
  const points=[...panels.flatMap(p=>p.points),...hinges.flatMap(h=>[h.start,h.end])];
  return panels.map(panel=>({...panel,points:panel.points.flatMap((a,i)=>{
    const b=panel.points[(i+1)%panel.points.length],dx=b[0]-a[0],dy=b[1]-a[1],length2=dx*dx+dy*dy;
    const sorted=[0,...points.filter(p=>Math.abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)<1e-7).map(p=>((p[0]-a[0])*dx+(p[1]-a[1])*dy)/length2).filter(t=>t>1e-8&&t<1-1e-8)].sort((a,b)=>a-b);
    return sorted.filter((t,j)=>j===0||t-sorted[j-1]>1e-8).map(t=>[a[0]+t*dx,a[1]+t*dy] as XY);
  })}));
}

export function generateSlotted(code:SlottedStyle,p:PackagingParameters,options:TemplateGenerationOptions={}){
  const plan=slottedLayout(code,p),panels:PanelSpec[]=[],hinges:HingeSpec[]=[];
  let x=0;
  for(let i=0;i<4;i++){
    const n=i+1,top=plan.top[i],bottom=plan.bottom[i],width=plan.widths[i];
    panels.push(rectangle(`panel:body:${n}`,`Body ${n}`,'body',x,top,width,bottom-top));
    if(i)hinges.push({id:`hinge:slotted:body:${n}`,parentPanelId:`panel:body:${i}`,childPanelId:`panel:body:${n}`,start:[x,Math.max(top,plan.top[i-1])],end:[x,Math.min(bottom,plan.bottom[i-1])],direction:'valley',sequence:1});
    for(const end of ['top','bottom'] as const){
      const y=end==='top'?top:bottom,sign=end==='top'?-1:1,a=x+plan.slot,b=x+width-plan.slot;
      panels.push(polygon(`panel:${end}:${n}`,`${end==='top'?'Top':'Bottom'} flap ${n}`,'flap',[[a,y],[b,y],[b,y+sign*plan.depth[i]],[a,y+sign*plan.depth[i]]]));
      const sequence=plan.meeting?(end==='top'?4:2)+(i%2?0:1):(end==='top'?6:2)+[2,0,3,1][i];
      hinges.push({id:`hinge:slotted:${end}:${n}`,parentPanelId:`panel:body:${n}`,childPanelId:`panel:${end}:${n}`,start:[a,y],end:[b,y],direction:end==='top'?'valley':'mountain',sequence});
    }
    x+=width;
  }
  // A real return lap on the last wall. Shortening that wall by one caliper
  // puts this lap's neutral plane one caliper inside body 1 after erection.
  const gt=plan.top[3],gb=plan.bottom[3];
  panels.push(polygon('panel:glue','Inside return glue lap','glue',[[x,gt],[x+p.glueFlap,gt+plan.bevel],[x+p.glueFlap,gb-plan.bevel],[x,gb]]));
  hinges.push({id:'hinge:slotted:glue',parentPanelId:'panel:body:4',childPanelId:'panel:glue',start:[x,gt],end:[x,gb],direction:'valley',sequence:0});
  const d=buildTemplateDefinition({id:slottedTemplateId(code),name:code==='0201'?'Regular Slotted Carton':`FEFCO ${code} Slotted Container`,category:'corrugated-box',generator:`openpack-slotted-neutral-${code}-v1`,parameters:p,panels:splitBoundaries(panels,hinges),hinges,rootPanelId:'panel:body:1',options,material:kraftMaterial(p.boardThickness)});
  // Every neutral crease remains attached throughout the motion. Stock spacing
  // comes from the score coordinates above, not an off-axis rotation pivot.
  const stages=plan.meeting?[...new Set(d.hinges.map(h=>h.sequence))].sort((a,b)=>a-b):[];
  d.hinges=d.hinges.map(h=>{
    if(!plan.meeting)return {...h,thicknessOffset:0};
    const idx=stages.indexOf(h.sequence),n=stages.length,s0=idx/n,s1=(idx+1)/n;
    const motionTrack=[{progress:0,angle:0}];
    if(s0>0)motionTrack.push({progress:s0,angle:0});
    if(s1<1)motionTrack.push({progress:s1,angle:h.targetAngle});
    motionTrack.push({progress:1,angle:h.targetAngle});
    return {...h,thicknessOffset:0,motionTrack,motionInterpolation:'smootherstep' as const};
  });
  return d;
}
