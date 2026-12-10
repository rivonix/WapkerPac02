import type { PackagingParameters } from '../../packaging-format/src';
import {boardAllowances} from '../../dieline/src/board-allowances.ts';
import {roundCutCorners} from '../../geometry/src/round-cut-corners.ts';
import { buildTemplateDefinition, polygon, rectangle, paperboardMaterial, type PanelSpec, type HingeSpec, type TemplateGenerationOptions } from '../shared.ts';
import { GLUED_PARAMETERS, BASIC_PARAMETERS, type TemplateRecord } from '../types.ts';

type XY = [number,number];
export type FacetedStyle = 'triangle-sleeve'|'hexagon-sleeve'|'octagon-sleeve'|'octagon-tray'|'hexagon-tray'|'triangle-tray';
export function profileFor(style:FacetedStyle, l:number,w:number):XY[] {
  if(style.startsWith('triangle'))return [[0,0],[l,0],[l/2,w]];
  if(style.startsWith('hexagon'))return [[l*.25,0],[l*.75,0],[l,w/2],[l*.75,w],[l*.25,w],[0,w/2]];
  const c=Math.min(l,w)*.24;return [[c,0],[l-c,0],[l,c],[l,w-c],[l-c,w],[c,w],[0,w-c],[0,c]];
}
const turnAt=(points:XY[],index:number)=>{
  const a=points[(index+points.length-1)%points.length],b=points[index],c=points[(index+1)%points.length];
  const u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]];
  return Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1])*180/Math.PI;
};
const names:Record<FacetedStyle,string>={'triangle-sleeve':'Triangular presentation sleeve','hexagon-sleeve':'Six-sided gift sleeve','octagon-sleeve':'Eight-sided presentation sleeve','octagon-tray':'Octagonal taped tray','hexagon-tray':'Hexagonal presentation tray','triangle-tray':'Triangular presentation tray'};
export function generateFaceted(style:FacetedStyle,parameters:PackagingParameters,options:TemplateGenerationOptions={}) {
  const {length:l,width:w,height:h,glueFlap:g}=parameters,profile=profileFor(style,l,w);
  const panels:PanelSpec[]=[],hinges:HingeSpec[]=[];const tray=style.endsWith('-tray');
  if(tray){
    panels.push(polygon('panel:base',`${profile.length}-sided base`,'body',profile));
    profile.forEach((a,i)=>{const b=profile[(i+1)%profile.length],size=Math.hypot(b[0]-a[0],b[1]-a[1]),out:XY=[(b[1]-a[1])/size*h,-(b[0]-a[0])/size*h];
      const id=i===Math.floor(profile.length/2)?'panel:front':`panel:body:${i+1}`;
      panels.push(polygon(id,`Wall ${i+1} · tape corners`,'body',[b,a,[a[0]+out[0],a[1]+out[1]],[b[0]+out[0],b[1]+out[1]]]));
      hinges.push({id:`hinge:wall:${i+1}`,parentPanelId:'panel:base',childPanelId:id,start:a,end:b,direction:'valley',sequence:0});
    });
  }else{
    let x=g;
    profile.forEach((a,i)=>{const b=profile[(i+1)%profile.length],size=Math.hypot(b[0]-a[0],b[1]-a[1]),id=`panel:body:${i+1}`;
      panels.push(rectangle(id,`Facet ${i+1}`,'body',x,0,size,h));
      if(i)hinges.push({id:`hinge:body:${i+1}`,parentPanelId:`panel:body:${i}`,childPanelId:id,start:[x,0],end:[x,h],direction:'valley',targetAngle:turnAt(profile,i),sequence:i});
      x+=size;
    });
    const bevel=Math.min(h*.15,g*.4,1+1.5*parameters.boardThickness);
    panels.push(polygon('panel:glue','Inside glue seam','glue',[[g,0],[g,h],[0,h-bevel],[0,bevel]]));
    hinges.push({id:'hinge:glue',parentPanelId:'panel:body:1',childPanelId:'panel:glue',start:[g,0],end:[g,h],direction:'mountain',targetAngle:turnAt(profile,0),sequence:0});
  }
  const id=`template:faceted:${style}:v1`;
  const def=buildTemplateDefinition({id,name:names[style],category:tray?'tray':'sleeve',generator:'openpack-faceted-v2-board',parameters,panels,hinges,rootPanelId:tray?'panel:base':'panel:body:1',options,material:paperboardMaterial(parameters.boardThickness)});
  if(tray)for(const panel of def.panels.filter(p=>p.id!=='panel:base'))roundCutCorners(def,panel.id,[2,3],boardAllowances(parameters).cornerRadius);
  def.hinges=def.hinges.map(hinge=>({...hinge,thicknessOffset:0}));
  return def;
}
const sources:Partial<Record<FacetedStyle,string>>={'triangle-sleeve':'16673','hexagon-sleeve':'17825','octagon-sleeve':'18007','octagon-tray':'16456'};
export const FACETED_TEMPLATES:TemplateRecord[]=(Object.keys(sources) as FacetedStyle[]).map(style=>{
  const tray=style==='octagon-tray',n=style==='triangle-sleeve'?3:style==='hexagon-sleeve'?6:8;
  return {id:`template:faceted:${style}:v1`,slug:style,name:names[style],description:tray?'Eight flat walls around a chamfered octagonal base. Tape the vertical corners; this is not a self-locking tray.':'A clean-room faceted sleeve with a glued side seam and open ends. L/W measure the cross-section envelope; H is the sleeve length. No end caps.',
    category:tray?'Tray':'Sleeve',subcategory:'Faceted study',standardCode:'WapkerPac clean-room adaptation',source:'openpack',status:'EXPERIMENTAL',thumbnail2d:'generated',thumbnail3d:'generated',parameterDefinitions:tray?BASIC_PARAMETERS:GLUED_PARAMETERS,
    defaultParameters:{length:180,width:120,height:tray?35:130,boardThickness:.5,glueFlap:12},geometryProvider:'generateFaceted',supports3D:true,supportsArtwork:true,tags:['faceted','new','prototype',style.split('-')[0]],legacySourceId:`TreeNode:${sources[style]} · family inspiration only, not recovered geometry`,templateVersionId:`faceted-${style}@1`,artworkPanelId:tray?'panel:base':'panel:body:1',expectedPanelCount:tray?9:n+1,expectedHingeCount:tray?8:n,generate:(parameters,options)=>generateFaceted(style,parameters,options)};
});
