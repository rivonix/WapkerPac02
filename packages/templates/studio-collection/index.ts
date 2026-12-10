import type {OpenPackDefinition,PackagingParameters,Point,Segment} from '../../packaging-format/src/index.ts';
import {generateFaceted,profileFor,type FacetedStyle} from '../faceted/index.ts';
import {generateMailer,mailerTuckPanel} from '../mailer/index.ts';
import {addTuckRelief} from '../mailer/relief.ts';
import {generateStraightTuckEnd} from '../straight-tuck-end/index.ts';
import {generateSleeve} from '../sleeve/index.ts';
import {buildTemplateDefinition,rectangle,polygon,paperboardMaterial,kraftMaterial,type PanelSpec,type HingeSpec,type TemplateGenerationOptions} from '../shared.ts';
import {boardAllowances} from '../../dieline/src/board-allowances.ts';
import {BASIC_PARAMETERS,GLUED_PARAMETERS,type TemplateRecord} from '../types.ts';
import {generateCoreDisplayTray,generateCoreDoubleDoor,generateCoreFolder,generateCoreWindowTuck} from '../core-pilots/index.ts';

function identity(d:OpenPackDefinition,slug:string,name:string){d.id=`template:studio:${slug}:v1`;d.name=name;d.metadata={...d.metadata,templateId:d.id,generator:`studio-${slug}-v1|${d.metadata.generator}`};return d;}

export function generatePrism(sides:3|6|8,p:PackagingParameters,options:TemplateGenerationOptions={}){
 const style=({3:'triangle-sleeve',6:'hexagon-sleeve',8:'octagon-sleeve'} as const)[sides],profile=profileFor(style,p.length,p.width),g=p.glueFlap,h=p.height;
 const sizes=profile.map((a,i)=>{const b=profile[(i+1)%profile.length];return Math.hypot(b[0]-a[0],b[1]-a[1]);});
 const base=generateFaceted(style,p),panels:PanelSpec[]=base.panels.map(panel=>polygon(panel.id,panel.label,panel.role,panel.polygon.map(v=>[v.x,v.y]))),hinges:HingeSpec[]=base.hinges.map(hinge=>({id:hinge.id,parentPanelId:hinge.parentPanelId,childPanelId:hinge.childPanelId,start:[hinge.axisStart.x,hinge.axisStart.y],end:[hinge.axisEnd.x,hinge.axisEnd.y],direction:hinge.direction,targetAngle:hinge.targetAngle,sequence:hinge.sequence}));
 for(const top of [true,false]){const family=top?'top':'bottom',y=top?0:h;
  panels.push(polygon(`panel:${family}:1`,`${top?'Top':'Bottom'} end cap · tape/glue edges`,'flap',profile.map(([x,v])=>[g+x-profile[0][0],y+(top?-v:v)])));
  hinges.push({id:`hinge:${family}:1`,parentPanelId:'panel:body:1',childPanelId:`panel:${family}:1`,start:[g,y],end:[g+sizes[0],y],direction:top?'valley':'mountain',sequence:sides+(top?1:0)});
 }
 const name=({3:'Triangular gift carton',6:'Hexagonal gift carton',8:'Octagonal gift carton'} as const)[sides],slug=({3:'triangle-gift-carton',6:'hexagon-gift-carton',8:'octagon-gift-carton'} as const)[sides];
 const d=buildTemplateDefinition({id:`template:studio:${slug}:v1`,name,category:'folding-carton',generator:`studio-prism-${sides}-v1`,parameters:p,panels,hinges,rootPanelId:'panel:body:1',options,material:paperboardMaterial(p.boardThickness)});d.hinges=d.hinges.map(h=>({...h,thicknessOffset:0}));return d;
}

export function generateBookWrap(p:PackagingParameters,options:TemplateGenerationOptions={}){
 const d=generateMailer(p,options),tabs=new Set(d.panels.filter(p=>p.id.startsWith('panel:tab:')).map(p=>p.id));
 d.panels=d.panels.filter(p=>!tabs.has(p.id));d.hinges=d.hinges.filter(h=>!tabs.has(h.childPanelId));
 // Rebuild from the seven retained polygons so removed corner tabs cannot leave
 // orphan cutting/creasing segments behind. The finger-relief curve is retained separately.
 const raw=buildTemplateDefinition({id:'template:studio:book-wrap:v1',name:'Book wrap folder',category:'mailer',generator:'studio-book-wrap-v2-board-flaps',parameters:p,panels:d.panels.map(panel=>panel.id==='panel:tuck'?mailerTuckPanel(p):polygon(panel.id,panel.label,panel.role,panel.polygon.map(v=>[v.x,v.y]))),hinges:d.hinges.map(h=>({id:h.id,parentPanelId:h.parentPanelId,childPanelId:h.childPanelId,start:[h.axisStart.x,h.axisStart.y],end:[h.axisEnd.x,h.axisEnd.y],direction:h.direction,sequence:h.sequence,insertion:h.insertion})),rootPanelId:'panel:base',options,material:kraftMaterial(p.boardThickness)});
 raw.hinges=raw.hinges.map(h=>({...h,thicknessOffset:0}));return addTuckRelief(raw);
}

export function generateDoubleDoor(p:PackagingParameters,options:TemplateGenerationOptions={}){
 const {length:l,width:w,height:h}=p,x=h+l/2,y=h;
 const panels:PanelSpec[]=[rectangle('panel:base','Base','body',x,y,l,w),rectangle('panel:back','Back wall','body',x,0,l,h),rectangle('panel:front','Front wall','body',x,y+w,l,h),rectangle('panel:left','Left wall','body',x-h,y,h,w),rectangle('panel:right','Right wall','body',x+l,y,h,w),rectangle('panel:top:1','Left opening lid','flap',0,y,l/2,w),rectangle('panel:top:2','Right opening lid','flap',x+l+h,y,l/2,w)];
 const hinges:HingeSpec[]=[{id:'hinge:back',parentPanelId:'panel:base',childPanelId:'panel:back',start:[x,y],end:[x+l,y],direction:'valley',sequence:0},{id:'hinge:front',parentPanelId:'panel:base',childPanelId:'panel:front',start:[x,y+w],end:[x+l,y+w],direction:'mountain',sequence:0},{id:'hinge:left',parentPanelId:'panel:base',childPanelId:'panel:left',start:[x,y],end:[x,y+w],direction:'mountain',sequence:0},{id:'hinge:right',parentPanelId:'panel:base',childPanelId:'panel:right',start:[x+l,y],end:[x+l,y+w],direction:'valley',sequence:0},{id:'hinge:top:1',parentPanelId:'panel:left',childPanelId:'panel:top:1',start:[x-h,y],end:[x-h,y+w],direction:'mountain',sequence:1},{id:'hinge:top:2',parentPanelId:'panel:right',childPanelId:'panel:top:2',start:[x+l+h,y],end:[x+l+h,y+w],direction:'valley',sequence:1}];
 const d=buildTemplateDefinition({id:'template:studio:double-door-mailer:v1',name:'Double-door mailer',category:'mailer',generator:'studio-double-door-v1',parameters:p,panels,hinges,rootPanelId:'panel:base',options,material:kraftMaterial(p.boardThickness)});d.hinges=d.hinges.map(h=>({...h,thicknessOffset:0}));return d;
}

export function generateDisplayTray(p:PackagingParameters,options:TemplateGenerationOptions={}){
 const {length:l,width:w,height:h}=p,x=h,y=h,f=h*.35,panels:PanelSpec[]=[rectangle('panel:base','Display base','body',x,y,l,w),rectangle('panel:back','Full-height back','flap',x,0,l,h),rectangle('panel:front','Low presentation lip','flap',x,y+w,l,f),polygon('panel:left','Sloped left wall','flap',[[x,y],[x,y+w],[x-f,y+w],[0,y]]),polygon('panel:right','Sloped right wall','flap',[[x+l,y],[x+l+h,y],[x+l+f,y+w],[x+l,y+w]])];
 const hinges:HingeSpec[]=[{id:'hinge:back',parentPanelId:'panel:base',childPanelId:'panel:back',start:[x,y],end:[x+l,y],direction:'valley',sequence:2},{id:'hinge:front',parentPanelId:'panel:base',childPanelId:'panel:front',start:[x,y+w],end:[x+l,y+w],direction:'mountain',sequence:2},{id:'hinge:left',parentPanelId:'panel:base',childPanelId:'panel:left',start:[x,y],end:[x,y+w],direction:'mountain',sequence:0},{id:'hinge:right',parentPanelId:'panel:base',childPanelId:'panel:right',start:[x+l,y],end:[x+l,y+w],direction:'valley',sequence:0}];
 for(const right of [false,true])for(const front of [false,true]){const side=right?'right':'left',end=front?'front':'back',depth=front?f:h,v=front?y+w:y,a:[number,number]=[right?x+l:x-depth,v],b:[number,number]=[right?x+l+depth:x,v],sign=front?1:-1,inset=Math.min(depth*.2,boardAllowances(p).tabInset),reach=Math.max(depth*.1,Math.min(depth*.5,l*.15)-p.boardThickness),id=`panel:tab:${side}-${end}`;
  panels.push(polygon(id,`${side} ${end} glue tab`,'glue',[a,b,[b[0]-inset,v+sign*reach],[a[0]+inset,v+sign*reach]]));hinges.push({id:`hinge:tab:${side}-${end}`,parentPanelId:`panel:${side}`,childPanelId:id,start:a,end:b,direction:front?'mountain':'valley',sequence:1});
 }
 const d=buildTemplateDefinition({id:'template:studio:counter-display-tray:v1',name:'Counter display tray',category:'tray',generator:'studio-display-tray-v1',parameters:p,panels,hinges,rootPanelId:'panel:base',options,material:paperboardMaterial(p.boardThickness)});d.hinges=d.hinges.map(h=>({...h,thicknessOffset:0}));return d;
}

export function addWindow(d:OpenPackDefinition,panelId:string,slug:string,name:string){
 const panel=d.panels.find(p=>p.id===panelId)!;const xs=panel.polygon.map(p=>p.x),ys=panel.polygon.map(p=>p.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),w=maxX-minX,h=maxY-minY;
 const inset=Math.max(d.parameters.boardThickness*3,Math.min(w,h)*.18),cx=(minX+maxX)/2,cy=(minY+maxY)/2,hw=Math.max(.1,w/2-inset),hh=Math.max(.1,h/2-inset);
 const hole:Point[]=[[cx-hw,cy-hh],[cx+hw,cy-hh],[cx+hw,cy+hh],[cx-hw,cy+hh]].map(([x,y],i)=>({id:`window:${i}`,x,y}));panel.holes=[hole];
 const cuts:Segment[]=hole.map((start,i)=>({id:`cut:window:${i}`,semantic:'cut',start,end:hole[(i+1)%hole.length]}));d.geometry.segments.push(...cuts);d.lineGroups.cut.push(...cuts.map(s=>s.id));identity(d,slug,name);d.metadata.generator+='|rectangular-window-v1';return d;
}

const entries:Array<{slug:string;name:string;category:TemplateRecord['category'];size:[number,number,number];panels:number;generate:(p:PackagingParameters,o?:TemplateGenerationOptions)=>OpenPackDefinition;description:string}>=[
 {slug:'triangle-gift-carton',name:'Triangular gift carton',category:'Folding Carton',size:[150,95,160],panels:6,generate:(p,o)=>generatePrism(3,p,o),description:'Three-sided presentation carton with full triangular end caps; tape or glue the cap edges.'},
 {slug:'hexagon-gift-carton',name:'Hexagonal gift carton',category:'Folding Carton',size:[160,140,150],panels:9,generate:(p,o)=>generatePrism(6,p,o),description:'Six-sided gift carton with full end caps. Glue the side seam and tape/glue the caps.'},
 {slug:'octagon-gift-carton',name:'Octagonal gift carton',category:'Folding Carton',size:[180,140,160],panels:11,generate:(p,o)=>generatePrism(8,p,o),description:'Eight-sided gift carton with full polygonal end caps and a glued seam.'},
 {slug:'book-wrap',name:'Book wrap folder',category:'Mailer',size:[260,190,30],panels:7,generate:generateBookWrap,description:'Seven-panel book/document folder. Tape the vertical corner seams and front tuck; not a locking mailer.'},
 {slug:'double-door-mailer',name:'Double-door mailer',category:'Mailer',size:[280,180,70],panels:7,generate:generateDoubleDoor,description:'Two independently hinged lids meet over a rectangular base. Tape corners and lid seam.'},
 {slug:'counter-display-tray',name:'Counter display tray',category:'Display',size:[250,180,70],panels:9,generate:generateDisplayTray,description:'A full-height back, sloped side walls and low front lip for shelf presentation. Glue corner tabs.'},
 {slug:'hexagon-tray',name:'Hexagonal presentation tray',category:'Tray',size:[180,150,40],panels:7,generate:(p,o)=>identity(generateFaceted('hexagon-tray' as FacetedStyle,p,o),'hexagon-tray','Hexagonal presentation tray'),description:'Six upright walls around a hexagonal base. Tape the vertical corner seams.'},
 {slug:'triangle-tray',name:'Triangular presentation tray',category:'Tray',size:[180,140,35],panels:4,generate:(p,o)=>identity(generateFaceted('triangle-tray' as FacetedStyle,p,o),'triangle-tray','Triangular presentation tray'),description:'Three straight-fold walls around a triangular base. Tape the vertical corners.'},
 {slug:'window-tuck-carton',name:'Window tuck carton',category:'Folding Carton',size:[180,80,140],panels:13,generate:(p,o)=>addWindow(generateStraightTuckEnd(p,o),'panel:body:1','window-tuck-carton','Window tuck carton'),description:'Articulated tuck-end carton with a real rectangular window cut; add clear film separately if required.'},
 {slug:'window-mailer',name:'Window mailer',category:'Mailer',size:[260,180,65],panels:11,generate:(p,o)=>addWindow(generateMailer(p,o),'panel:lid','window-mailer','Window mailer'),description:'Hinged mailer with a genuine window opening in its lid. Film is an optional separate assembly operation.'},
 {slug:'window-sleeve',name:'Window product sleeve',category:'Sleeve',size:[210,65,130],panels:5,generate:(p,o)=>addWindow(generateSleeve(p,o),'panel:body:1','window-sleeve','Window product sleeve'),description:'Open-ended glued sleeve with an actual display-window cut, not a printed window graphic.'},
];
const original:TemplateRecord[]=entries.map(e=>({id:`template:studio:${e.slug}:v1`,slug:e.slug,name:e.name,description:e.description,category:e.category,subcategory:'Studio collection',standardCode:'WapkerPac original structure',thumbnail2d:'generated',thumbnail3d:'generated',source:'openpack',status:'PARAMETRIC',parameterDefinitions:e.category==='Tray'||e.category==='Display'||e.category==='Mailer'?BASIC_PARAMETERS:GLUED_PARAMETERS,defaultParameters:{length:e.size[0],width:e.size[1],height:e.size[2],boardThickness:.5,glueFlap:18},geometryProvider:'studio-collection-v1',supports3D:true,supportsArtwork:true,tags:['studio',e.category.toLowerCase()],templateVersionId:`studio-${e.slug}@1`,artworkPanelId:e.slug==='window-mailer'?'panel:base':e.category==='Mailer'||e.category==='Tray'||e.category==='Display'?'panel:base':'panel:body:1',expectedPanelCount:e.panels,expectedHingeCount:e.panels-1,generate:e.generate}));
const upgradedStudioSlugs=new Set(['book-wrap','window-tuck-carton','counter-display-tray','double-door-mailer']);
export const RETAINED_STUDIO_TEMPLATES=original.filter(t=>upgradedStudioSlugs.has(t.slug));
export const STUDIO_ADDITIONS=original.map(t=>{
 if(t.slug==='book-wrap')return {...t,id:'template:studio:book-wrap:v2',templateVersionId:'studio-book-wrap@2',geometryProvider:'core-stock-v1',generate:(p:PackagingParameters,o?:TemplateGenerationOptions)=>generateCoreFolder('book-wrap',p,o)};
 if(t.slug==='window-tuck-carton')return {...t,id:'template:studio:window-tuck-carton:v2',templateVersionId:'studio-window-tuck-carton@2',standardCode:'WapkerPac core prototype',geometryProvider:'core-stock-v1',description:'Caliper-aware straight-tuck carton with relieved dust flaps, inside tongues, shortened glue lap and a reinforced rectangular display window. Add clear film separately if needed.',generate:(p:PackagingParameters,o?:TemplateGenerationOptions)=>generateCoreWindowTuck(p,o)};
 if(t.slug==='counter-display-tray')return {...t,id:'template:studio:counter-display-tray:v2',templateVersionId:'studio-counter-display-tray@2',standardCode:'WapkerPac core prototype',geometryProvider:'core-stock-v1',description:'Caliper-aware counter display tray with sloped side walls, balanced front presentation lip and four inside corner glue tabs. Glue all four corner tabs.',generate:(p:PackagingParameters,o?:TemplateGenerationOptions)=>generateCoreDisplayTray(p,o)};
 if(t.slug==='double-door-mailer')return {...t,id:'template:studio:double-door-mailer:v2',templateVersionId:'studio-double-door-mailer@2',standardCode:'WapkerPac core prototype',geometryProvider:'core-stock-v1',defaultParameters:{length:280,width:180,height:70,boardThickness:2,glueFlap:28},expectedPanelCount:11,expectedHingeCount:10,description:'Caliper-aware double-door mailer with four inside corner glue tabs and twin meeting top doors. Glue the four corner tabs and seal the center seam with tape or label.',generate:(p:PackagingParameters,o?:TemplateGenerationOptions)=>generateCoreDoubleDoor(p,o)};
 return t;
});
