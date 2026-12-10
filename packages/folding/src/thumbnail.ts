import type {OpenPackDefinition,Point3} from '../../packaging-format/src/index.ts';
import {panelContours} from '../../packaging-format/src/index.ts';
import {closureKind,isShellPanel} from '../../dieline/src/closure.ts';
import {defaultCameraForCategory,evaluateFold,panelCentroid,panelFoldLayerOffset,panelNormal,rotateForPresentation,transformPoint} from './index.ts';
import {catalogVisualDefinition,type CatalogPose} from './catalog-visual.ts';

type ThumbnailPoint={x:number;y:number};
export type ThumbnailSurface={panelId:string;label:string;kind:'face'|'edge';tone:number;depth:number;loops:ThumbnailPoint[][]};
const centerOf=(points:Point3[])=>points.reduce((sum,p)=>({x:sum.x+p.x/points.length,y:sum.y+p.y/points.length,z:sum.z+p.z/points.length}),{x:0,y:0,z:0});

/** View-only orthographic product image from the authored 100% fold and stock.
 * Does not mutate OPD, solve contacts, repair closures or qualify manufacturing.
 */
export function foldedThumbnail(definition:OpenPackDefinition,pose:CatalogPose='closed'){
 const visual=catalogVisualDefinition(definition,pose);
 const fold=evaluateFold(visual,1),camera=defaultCameraForCategory(definition.category),display=/display/.test(definition.id);
 if(display){camera.orbitX=-36;camera.orbitY=-34;}
 if(pose==='open'){camera.orbitY+=180;camera.orbitX=definition.category==='tray'?-52:-38;}
 const rotate=(p:Point3)=>rotateForPresentation(p,definition.category,camera,definition.foldState.rootPanelId);
 const shell=definition.panels.filter(isShellPanel),centers=(shell.length?shell:definition.panels).map(panel=>panelCentroid(panel,fold.transforms.get(panel.id)!)),center=centerOf(centers);
 const isClosed=pose==='closed'&&closureKind(definition)==='closed-design'&&!display&&!definition.panels.some(p=>p.holes?.length||p.components?.some(c=>c.holes?.length));
 const thickness=definition.material.structural.thickness;
 const candidates:{panel:typeof definition.panels[number];matrix:ReturnType<typeof evaluateFold>['transforms'] extends Map<string,infer M>?M:never;offset:number;outwardSign:1|-1;outwardDist:number;viewNormal:Point3;normalKey:string}[]=[];
 const groupMaxOutward=new Map<string,number>();
 for(const panel of definition.panels){
  const matrix=fold.transforms.get(panel.id)!,offset=panelFoldLayerOffset(definition,panel),centroid=panelCentroid(panel,matrix,offset),normal=panelNormal(matrix),viewNormal=rotate(normal);
  const outward=(centroid.x-center.x)*normal.x+(centroid.y-center.y)*normal.y+(centroid.z-center.z)*normal.z;
  const isInteriorFlap=panel.role==='glue'||/dust|tuck|glue/i.test(panel.label);
  const outwardSign:1|-1=outward>=0?1:-1;
  // Opaque closed cartons need only their visible exterior shell. Inner glue tabs,
  // tucked tongues, and enclosed dust flaps sit beneath outer lids and must stay occluded.
  if(isClosed&&(isInteriorFlap||viewNormal.z*outwardSign<1e-7))continue;
  const outwardDist=Math.abs(outward)+offset*outwardSign;
  const onx=normal.x*outwardSign,ony=normal.y*outwardSign,onz=normal.z*outwardSign;
  const normalKey=`${Math.round(onx*5)},${Math.round(ony*5)},${Math.round(onz*5)}`;
  if(isClosed){
   const prev=groupMaxOutward.get(normalKey);
   if(prev===undefined||outwardDist>prev)groupMaxOutward.set(normalKey,outwardDist);
  }
  candidates.push({panel,matrix,offset,outwardSign,outwardDist,viewNormal,normalKey});
 }
 const raw:ThumbnailSurface[]=[];
 for(const {panel,matrix,offset,outwardSign,outwardDist,viewNormal,normalKey} of candidates){
  const side=viewNormal.z>=0?1:-1,inside=side*outwardSign<0;
  const point=(p:{x:number;y:number},z:number)=>rotate(transformPoint(matrix,{...p,z:offset+z}));
  const cap=panelContours(panel).map(loop=>loop.map(p=>point(p,side*thickness/2)));
  const n={x:viewNormal.x*side,y:viewNormal.y*side,z:viewNormal.z*side};
  const tone=Math.max(.66,Math.min(1.12,.79+(-n.x*.34-n.y*.44+n.z*.74)*.25+(inside?.06:0)));
  // On closed boxes, coplanar under-flaps (e.g. RSC inner minor flaps beneath major flaps)
  // sit strictly deeper along the face outward normal and must paint before outer flaps.
  const maxPlane=isClosed?(groupMaxOutward.get(normalKey)??outwardDist):outwardDist;
  const planeInset=Math.max(0,maxPlane-outwardDist);
  const stackOffset=planeInset>0.05?-planeInset*250:0;
  raw.push({panelId:panel.id,label:panel.label,kind:'face',tone,depth:centerOf(cap.flat()).z+stackOffset,loops:cap});
  for(const loop of panelContours(panel))for(let i=0;i<loop.length;i++){
   const a=loop[i],b=loop[(i+1)%loop.length],quad=[point(a,-thickness/2),point(b,-thickness/2),point(b,thickness/2),point(a,thickness/2)];
   const projectedArea=Math.abs(quad.reduce((sum,p,index)=>{const next=quad[(index+1)%quad.length];return sum+p.x*next.y-next.x*p.y;},0));
   if(projectedArea>1e-8)raw.push({panelId:panel.id,label:panel.label,kind:'edge',tone:Math.max(.56,tone*.82),depth:centerOf(quad).z+stackOffset-0.05,loops:[quad]});
  }
 }
 const points=raw.flatMap(s=>s.loops.flat());if(!points.length||points.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))throw Error('No finite folded thumbnail geometry');
 const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x)),minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y));
 const scale=Math.min(306/Math.max(1,maxX-minX),190/Math.max(1,maxY-minY)),cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 const surfaces=raw.sort((a,b)=>a.depth-b.depth||(a.kind==='edge'?-1:1)).map(surface=>({...surface,loops:surface.loops.map(loop=>loop.map(p=>({x:(p.x-cx)*scale+180,y:(p.y-cy)*scale+121})))}));
 return {surfaces,width:360,height:260,productWidth:(maxX-minX)*scale,productHeight:(maxY-minY)*scale,scale,stockThickness:thickness,camera,closedExterior:isClosed};
}

export const thumbnailSurfacePath=(surface:ThumbnailSurface)=>surface.loops.map(loop=>loop.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(4)} ${p.y.toFixed(4)}`).join(' ')+' Z').join(' ');

/** Material colors in generated OPDs are hexadecimal; retain a visible paper
 * fallback for malformed external appearance metadata rather than a black face.
 */
export function thumbnailShade(color:string,factor:number){
 const raw=color.replace(/^#/,'');const hex=/^[a-f\d]{3}$/i.test(raw)?raw.split('').map(c=>c+c).join(''):/^[a-f\d]{6}$/i.test(raw)?raw:'e5ddce';
 const value=parseInt(hex,16);return `rgb(${[16,8,0].map(shift=>Math.round(Math.max(0,Math.min(255,((value>>shift)&255)*factor)))).join(',')})`;
}
