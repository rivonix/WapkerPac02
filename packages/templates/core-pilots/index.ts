import type {PackagingParameters} from '../../packaging-format/src/index.ts';
import {buildTemplateDefinition,kraftMaterial,paperboardMaterial,polygon,rectangle,type PanelSpec,type HingeSpec,type TemplateGenerationOptions} from '../shared.ts';
import {roundCutCorners} from '../../geometry/src/round-cut-corners.ts';
import {addTuckRelief} from '../mailer/relief.ts';

type XY=[number,number];
/** Split real partial crease boundaries before deduplication. The remaining
 * boundary pieces are CUT reliefs, never a second cut over a crease. */
function split(panels:PanelSpec[],hinges:HingeSpec[]){
 const points=[...panels.flatMap(p=>p.points),...hinges.flatMap(h=>[h.start,h.end])];
 return panels.map(p=>({...p,points:p.points.flatMap((a,i)=>{
  const b=p.points[(i+1)%p.points.length],dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;
  const ts=[0,...points.filter(q=>Math.abs((q[0]-a[0])*dy-(q[1]-a[1])*dx)<1e-7).map(q=>((q[0]-a[0])*dx+(q[1]-a[1])*dy)/len).filter(t=>t>1e-8&&t<1-1e-8)].sort((a,b)=>a-b);
  return ts.filter((t,i)=>i===0||t-ts[i-1]>1e-8).map(t=>[a[0]+t*dx,a[1]+t*dy] as XY);
 })}));
}

/** New revision only. Clearance is cut into the blank and score positions;
 * no visual layer translation or off-axis hinge is used for qualification. */
export function generateCoreFolder(style:'mailer'|'tray'|'book-wrap',p:PackagingParameters,options:TemplateGenerationOptions={}){
 const {length:l,width:w,height:h,boardThickness:t}=p,c=Math.min(t,h/8,w/12,l/12),ht=c/2;
 const sideH=style==='tray'?h:h-ht;
 const sideInset=style==='book-wrap'?ht:c;
 const tabDepth=style==='tray'?Math.min(h*.68,l*.22):Math.min(h*.45,l*.15);
 const panels:PanelSpec[]=[
  rectangle('panel:base','Base','body',0,0,l,w),
  rectangle('panel:back','Back wall','body',0,-h,l,h),
  rectangle('panel:front','Front wall','body',0,w,l,h),
  rectangle('panel:left','Left wall','flap',-sideH,sideInset,sideH,w-2*sideInset),
  rectangle('panel:right','Right wall','flap',l,sideInset,sideH,w-2*sideInset),
 ];
 const hinges:HingeSpec[]=[
  {id:'hinge:core:back',parentPanelId:'panel:base',childPanelId:'panel:back',start:[0,0],end:[l,0],direction:'valley',sequence:2},
  {id:'hinge:core:front',parentPanelId:'panel:base',childPanelId:'panel:front',start:[0,w],end:[l,w],direction:'mountain',sequence:2},
  {id:'hinge:core:left',parentPanelId:'panel:base',childPanelId:'panel:left',start:[0,sideInset],end:[0,w-sideInset],direction:'mountain',sequence:1},
  {id:'hinge:core:right',parentPanelId:'panel:base',childPanelId:'panel:right',start:[l,sideInset],end:[l,w-sideInset],direction:'valley',sequence:1},
 ];
 if(style!=='book-wrap')for(const side of ['left','right'] as const)for(const end of ['back','front'] as const){
  const right=side==='right',front=end==='front',y=front?w-sideInset:sideInset,topClear=style==='tray'?ht:c,x1=right?l+c:-sideH+topClear,x2=right?l+sideH-topClear:-c,s=front?1:-1;
  const id=`panel:tab:${side}-${end}`;
  panels.push(polygon(id,`${side} ${end} inside glue tab`,'glue',[[x1,y],[x2,y],[x2-ht,y+s*tabDepth],[x1+ht,y+s*tabDepth]]));
  hinges.push({id:`hinge:core:tab:${side}-${end}`,parentPanelId:`panel:${side}`,childPanelId:id,start:[x1,y],end:[x2,y],direction:front?'mountain':'valley',sequence:0});
 }
 if(style!=='tray'){
  const depth=w-c,tuck=Math.min(h-2*c,w*.72,Math.max(t*4,h*.88)),y=-h-depth;
  const inset=style==='mailer'?tabDepth+c:c;
  panels.push(rectangle('panel:lid','Hinged lid','body',0,y,l,depth));
  panels.push(polygon('panel:tuck','Inside front tuck','flap',[[inset+c,y-tuck],[l-inset-c,y-tuck],[l-inset,y],[inset,y]]));
  hinges.push({id:'hinge:core:lid',parentPanelId:'panel:back',childPanelId:'panel:lid',start:[0,-h],end:[l,-h],direction:'valley',sequence:4},
   {id:'hinge:core:tuck',parentPanelId:'panel:lid',childPanelId:'panel:tuck',start:[inset,y],end:[l-inset,y],direction:'valley',sequence:3,insertion:{lidHingeId:'hinge:core:lid',preFoldAngle:125}});
 }
 const id=style==='mailer'?'template:mailer:v2':style==='tray'?'template:tray:v2':'template:studio:book-wrap:v2';
 const name=style==='mailer'?'Corner-glued Mailer':style==='tray'?'Corner-glued Tray':'Book Wrap Folder';
 const d=buildTemplateDefinition({id,name,category:style==='tray'?'tray':'mailer',generator:`openpack-core-${style}-v1`,parameters:p,panels:split(panels,hinges),hinges,rootPanelId:'panel:base',options,material:style==='tray'?paperboardMaterial(t):kraftMaterial(t)});
 d.hinges=d.hinges.map(h=>({...h,thicknessOffset:0}));
 return style==='tray'?d:addTuckRelief(d);
}

export function generateCoreTuck(reverse:boolean,p:PackagingParameters,options:TemplateGenerationOptions={}){
 const {length:l,width:w,height:h,boardThickness:t,glueFlap:g}=p,c=Math.min(t,h/12,w/12,l/12),ht=c/2,widths=[l,w,l,w-t],xs=[0,l,l+w,2*l+w];
 const lidDepth=w-t;
 // Scale tuck tongue proportionally to box width/height (not a fixed 19 mm cap),
 // while staying safely below half the height and the pre-bent insertion arc.
 const tongueDepth=Math.min(h*.28,(h-4*c)*.42,lidDepth*.52,Math.max(14,w*.34));
 const panels:PanelSpec[]=[],hinges:HingeSpec[]=[];
 for(let i=0;i<4;i++){
  const x=xs[i],width=widths[i],n=i+1,top=i%2?c:0,bottom=i%2?h-c:h;
  panels.push(rectangle(`panel:body:${n}`,`Body ${n}`,'body',x,top,width,bottom-top));
  if(i)hinges.push({id:`hinge:core:body:${n}`,parentPanelId:`panel:body:${i}`,childPanelId:`panel:body:${n}`,start:[x,c],end:[x,h-c],direction:'valley',sequence:1});
 }
 const gx=xs[3]+widths[3],glueEnd=tongueDepth+c;
 // Stop the seam above/below the tongue entry regions. A full-height side lap
 // would occupy the same stock as the reverse bottom's receiving tongue.
 panels.push(polygon('panel:glue','Inside return glue lap','glue',[[gx,glueEnd],[gx+g,glueEnd+c],[gx+g,h-glueEnd-c],[gx,h-glueEnd]]));
 hinges.push({id:'hinge:core:glue',parentPanelId:'panel:body:4',childPanelId:'panel:glue',start:[gx,glueEnd],end:[gx,h-glueEnd],direction:'valley',sequence:0});
 for(const end of ['bottom','top'] as const){
  const top=end==='top',sgn=top?-1:1,major=!top&&reverse?2:0,sequence=top?5:2,direction=top?'valley':'mountain';
  for(const i of [1,3]){
   const x=xs[i]+ht,span=widths[i]-2*ht,y=top?c:h-c;
   // Full proportional ECMA-style dust flaps (~72% of W, capped below L/2)
   // so dust flaps support the lid and seal the opening properly.
   const depth=Math.min(w*.72,l*.44);
   // Exact geometric clearance where the vertically pre-bent tongue crosses the
   // dust-flap plane: z_entry = sqrt(lidDepth^2 - (tongueDepth - t/2)^2).
   const sweep=Math.max(0,w-Math.sqrt(Math.max(0,lidDepth*lidDepth-Math.max(0,tongueDepth-ht)**2)));
   const notch=Math.max(2*c,Math.min(span*.35,sweep+1.5*c));
   const outerBevel=Math.min((span-notch)*.2,depth*.18,8);
   let points:XY[]=[[x,y],[x+span,y],[x+span,y+sgn*c],[x+span-notch,y+sgn*c],[x+span-notch,y+sgn*depth],[x+outerBevel,y+sgn*depth]];
   if((i===1)!==(major===0))points=points.map(([u,v])=>[2*x+span-u,v]);
   panels.push(polygon(`panel:${end}:${i+1}`,`${end} dust flap ${i+1}`,'flap',points));
   hinges.push({id:`hinge:core:${end}:${i+1}`,parentPanelId:`panel:body:${i+1}`,childPanelId:`panel:${end}:${i+1}`,start:[x,y],end:[x+span,y],direction,sequence});
  }
  const x=xs[major]+ht,span=l-2*ht,y=top?0:h,tongueY=y+sgn*lidDepth,inset=c,n=major+1,lid=`panel:${end}:${n}`,lidHinge=`hinge:core:${end}:${n}`;
  panels.push(polygon(lid,`${end} lid`,'flap',[[x,y],[x+span,y],[x+span,tongueY],[x+span-inset,tongueY],[x+inset,tongueY],[x,tongueY]]));
  panels.push(polygon(`panel:tuck:${end}`,`${end} inside tuck tongue`,'flap',[[x+inset,tongueY],[x+span-inset,tongueY],[x+span-inset-c,tongueY+sgn*tongueDepth],[x+inset+c,tongueY+sgn*tongueDepth]]));
  hinges.push({id:lidHinge,parentPanelId:`panel:body:${n}`,childPanelId:lid,start:[x,y],end:[x+span,y],direction,sequence:sequence+2},
   {id:`hinge:core:tuck:${end}`,parentPanelId:lid,childPanelId:`panel:tuck:${end}`,start:[x+inset,tongueY],end:[x+span-inset,tongueY],direction,sequence:sequence+1,insertion:{lidHingeId:lidHinge,preFoldAngle:125}});
 }
 const style=reverse?'reverse-tuck':'straight-tuck';
 const d=buildTemplateDefinition({id:`template:${style}:v2`,name:reverse?'Reverse Tuck End Carton':'Straight Tuck End Carton',category:'folding-carton',generator:`openpack-core-${style}-v1`,parameters:p,panels:split(panels,hinges),hinges,rootPanelId:'panel:body:1',options,material:paperboardMaterial(t)});
 d.hinges=d.hinges.map(h=>({...h,thicknessOffset:0}));
 for(const end of ['top','bottom'])roundCutCorners(d,`panel:tuck:${end}`,[2,3],Math.min(t*.8,1));
 return d;
}

/** Caliper-aware glued rectangular sleeve with thickness-deducted return wall
 * and recessed beveled inside glue lap so ends stay open and flush. */
export function generateCoreSleeve(p:PackagingParameters,options:TemplateGenerationOptions={}){
 const {length:l,width:w,height:h,boardThickness:t,glueFlap:g}=p,c=Math.min(t,h/12,w/12,l/12);
 const widths=[l,w,l,w-t],xs=[0,l,l+w,2*l+w];
 const panels:PanelSpec[]=[],hinges:HingeSpec[]=[];
 for(let i=0;i<4;i++){
  const x=xs[i],width=widths[i],n=i+1;
  panels.push(rectangle(`panel:body:${n}`,i%2?`Side ${Math.ceil(n/2)}`:`Face ${Math.ceil(n/2)}`,'body',x,0,width,h));
  if(i)hinges.push({id:`hinge:core:body:${n}`,parentPanelId:`panel:body:${i}`,childPanelId:`panel:body:${n}`,start:[x,0],end:[x,h],direction:'valley',sequence:1});
 }
 const gx=xs[3]+widths[3],bevel=Math.min(h*.12,g*.45,Math.max(3,2*c));
 panels.push(polygon('panel:glue','Inside return glue lap','glue',[[gx,c],[gx+g,c+bevel],[gx+g,h-c-bevel],[gx,h-c]]));
 hinges.push({id:'hinge:core:glue',parentPanelId:'panel:body:4',childPanelId:'panel:glue',start:[gx,c],end:[gx,h-c],direction:'valley',sequence:0});
 const d=buildTemplateDefinition({id:'template:sleeve:v2',name:'Calibrated Glued Sleeve',category:'sleeve',generator:'openpack-core-sleeve-v2',parameters:p,panels:split(panels,hinges),hinges,rootPanelId:'panel:body:1',options,material:paperboardMaterial(t)});
 d.hinges=d.hinges.map(h=>({...h,thicknessOffset:0}));
 return d;
}

/** Caliper-aware Straight Tuck End carton with a validated die-cut display
 * window on the primary front panel and reinforced frame margins. */
export function generateCoreWindowTuck(p:PackagingParameters,options:TemplateGenerationOptions={}){
 const d=generateCoreTuck(false,p,options);
 const panel=d.panels.find(item=>item.id==='panel:body:1')!;
 const xs=panel.polygon.map(pt=>pt.x),ys=panel.polygon.map(pt=>pt.y);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const pw=maxX-minX,ph=maxY-minY;
 const baseMarginX=Math.min(pw*.34,Math.max(14,p.boardThickness*6,pw*.18));
 const glueClear=p.glueFlap+Math.max(3,p.boardThickness*3);
 const symMarginX=Math.max(baseMarginX,glueClear);
 const leftMargin=pw-2*symMarginX>=Math.max(10,p.boardThickness*6)?symMarginX:Math.min(pw*.46,glueClear);
 const rightMargin=pw-2*symMarginX>=Math.max(10,p.boardThickness*6)?symMarginX:Math.min(pw-leftMargin-Math.max(8,p.boardThickness*4),baseMarginX);
 const marginY=Math.min(ph*.34,Math.max(14,p.boardThickness*6,ph*.18));
 const x0=minX+leftMargin,x1=maxX-rightMargin,y0=minY+marginY,y1=maxY-marginY;
 const hole=([[x0,y0],[x1,y0],[x1,y1],[x0,y1]] as XY[]).map(([x,y],i)=>({id:`window:${i}`,x,y}));
 panel.holes=[hole];
 const cuts=hole.map((start,i)=>({id:`cut:window:${i}`,semantic:'cut' as const,start,end:hole[(i+1)%hole.length]}));
 d.geometry.segments.push(...cuts);
 d.lineGroups.cut.push(...cuts.map(s=>s.id));
 d.id='template:studio:window-tuck-carton:v2';
 d.name='Window Tuck Carton';
 d.metadata={...d.metadata,templateId:d.id,generator:'openpack-core-window-tuck-v2|rectangular-window-v1'};
 return d;
}

/** Caliper-aware counter display tray with full-height back, sloped side walls
 * inset by board thickness, low presentation lip, and 4 inside beveled glue tabs. */
export function generateCoreDisplayTray(p:PackagingParameters,options:TemplateGenerationOptions={}){
 const {length:l,width:w,height:h,boardThickness:t}=p,c=Math.min(t,h/8,w/12,l/12),ht=c/2;
 const frontH=Math.max(Math.min(16,h*.4),Math.min(h*.55,Math.round(h*.38)));
 const backSideH=h-ht,frontSideH=frontH-ht,sideInset=c;
 const panels:PanelSpec[]=[
  rectangle('panel:base','Display base','body',0,0,l,w),
  rectangle('panel:back','Full-height back wall','body',0,-h,l,h),
  rectangle('panel:front','Low front presentation lip','body',0,w,l,frontH),
  polygon('panel:left','Sloped left wall','flap',[[0,sideInset],[0,w-sideInset],[-frontSideH,w-sideInset],[-backSideH,sideInset]]),
  polygon('panel:right','Sloped right wall','flap',[[l,sideInset],[l+backSideH,sideInset],[l+frontSideH,w-sideInset],[l,w-sideInset]]),
 ];
 const hinges:HingeSpec[]=[
  {id:'hinge:core:back',parentPanelId:'panel:base',childPanelId:'panel:back',start:[0,0],end:[l,0],direction:'valley',sequence:2},
  {id:'hinge:core:front',parentPanelId:'panel:base',childPanelId:'panel:front',start:[0,w],end:[l,w],direction:'mountain',sequence:2},
  {id:'hinge:core:left',parentPanelId:'panel:base',childPanelId:'panel:left',start:[0,sideInset],end:[0,w-sideInset],direction:'mountain',sequence:1},
  {id:'hinge:core:right',parentPanelId:'panel:base',childPanelId:'panel:right',start:[l,sideInset],end:[l,w-sideInset],direction:'valley',sequence:1},
 ];
 for(const side of ['left','right'] as const)for(const end of ['back','front'] as const){
  const right=side==='right',front=end==='front',y=front?w-sideInset:sideInset,s=front?1:-1;
  const wallH=front?frontSideH:backSideH,topClear=ht;
  const x1=right?l+c:-wallH+topClear,x2=right?l+wallH-topClear:-c;
  const span=Math.abs(x2-x1),tabDepth=Math.min(Math.max(wallH*.62,12),l*.2);
  const bevel=Math.min(span*.18,tabDepth*.25,Math.max(ht,2));
  const id=`panel:tab:${side}-${end}`;
  panels.push(polygon(id,`${side} ${end} inside glue tab`,'glue',[[x1,y],[x2,y],[x2-bevel,y+s*tabDepth],[x1+bevel,y+s*tabDepth]]));
  hinges.push({id:`hinge:core:tab:${side}-${end}`,parentPanelId:`panel:${side}`,childPanelId:id,start:[x1,y],end:[x2,y],direction:front?'mountain':'valley',sequence:0});
 }
 const d=buildTemplateDefinition({id:'template:studio:counter-display-tray:v2',name:'Counter Display Tray',category:'tray',generator:'openpack-core-display-tray-v2',parameters:p,panels:split(panels,hinges),hinges,rootPanelId:'panel:base',options,material:paperboardMaterial(t)});
 d.hinges=d.hinges.map(h=>({...h,thicknessOffset:0}));
 return d;
}

/** Caliper-aware corrugated double-door presentation mailer with 4 rigid inside
 * corner glue tabs and symmetrical twin meeting doors with flush center seam. */
export function generateCoreDoubleDoor(p:PackagingParameters,options:TemplateGenerationOptions={}){
 const {length:l,width:w,height:h,boardThickness:t}=p,c=Math.min(t,h/8,w/12,l/12),ht=c/2;
 const sideH=h-ht,sideInset=c,tabDepth=Math.min(h*.55,l*.18);
 const doorSpan=l/2-Math.min(.05,t*.08);
 const panels:PanelSpec[]=[
  rectangle('panel:base','Base','body',0,0,l,w),
  rectangle('panel:back','Back wall','body',0,-h,l,h),
  rectangle('panel:front','Front wall','body',0,w,l,h),
  rectangle('panel:left','Left wall','flap',-sideH,sideInset,sideH,w-2*sideInset),
  rectangle('panel:right','Right wall','flap',l,sideInset,sideH,w-2*sideInset),
  rectangle('panel:top:1','Left opening door','flap',-sideH-doorSpan,sideInset,doorSpan,w-2*sideInset),
  rectangle('panel:top:2','Right opening door','flap',l+sideH,sideInset,doorSpan,w-2*sideInset),
 ];
 const hinges:HingeSpec[]=[
  {id:'hinge:core:back',parentPanelId:'panel:base',childPanelId:'panel:back',start:[0,0],end:[l,0],direction:'valley',sequence:2},
  {id:'hinge:core:front',parentPanelId:'panel:base',childPanelId:'panel:front',start:[0,w],end:[l,w],direction:'mountain',sequence:2},
  {id:'hinge:core:left',parentPanelId:'panel:base',childPanelId:'panel:left',start:[0,sideInset],end:[0,w-sideInset],direction:'mountain',sequence:1},
  {id:'hinge:core:right',parentPanelId:'panel:base',childPanelId:'panel:right',start:[l,sideInset],end:[l,w-sideInset],direction:'valley',sequence:1},
  {id:'hinge:core:door:left',parentPanelId:'panel:left',childPanelId:'panel:top:1',start:[-sideH,sideInset],end:[-sideH,w-sideInset],direction:'mountain',sequence:3},
  {id:'hinge:core:door:right',parentPanelId:'panel:right',childPanelId:'panel:top:2',start:[l+sideH,sideInset],end:[l+sideH,w-sideInset],direction:'valley',sequence:3},
 ];
 for(const side of ['left','right'] as const)for(const end of ['back','front'] as const){
  const right=side==='right',front=end==='front',y=front?w-sideInset:sideInset,s=front?1:-1;
  const x1=right?l+c:-sideH+c,x2=right?l+sideH-c:-c;
  const id=`panel:tab:${side}-${end}`;
  panels.push(polygon(id,`${side} ${end} inside glue tab`,'glue',[[x1,y],[x2,y],[x2-ht,y+s*tabDepth],[x1+ht,y+s*tabDepth]]));
  hinges.push({id:`hinge:core:tab:${side}-${end}`,parentPanelId:`panel:${side}`,childPanelId:id,start:[x1,y],end:[x2,y],direction:front?'mountain':'valley',sequence:0});
 }
 const d=buildTemplateDefinition({id:'template:studio:double-door-mailer:v2',name:'Double-Door Mailer',category:'mailer',generator:'openpack-core-double-door-v2',parameters:p,panels:split(panels,hinges),hinges,rootPanelId:'panel:base',options,material:kraftMaterial(t)});
 d.hinges=d.hinges.map(h=>({...h,thicknessOffset:0}));
 return d;
}
