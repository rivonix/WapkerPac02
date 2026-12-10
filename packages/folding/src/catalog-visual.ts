import type {OpenPackDefinition} from '../../packaging-format/src/index.ts';

export type CatalogPose='closed'|'open';
export const CATALOG_RENDER_REVISION='core-studio-3';
/** A presentation pose, never persisted or passed to cutting/export checks.
 * Keep the erected body and bottom; open only the actual top closure hinges. */
export function catalogVisualDefinition(d:OpenPackDefinition,pose:CatalogPose):OpenPackDefinition{
 const topFourPattern=/^panel:top:(?:[1-4]|left|right|back|front)$/;
 const isFourFlapTop=d.hinges.filter(h=>topFourPattern.test(h.childPanelId)).length>=4;
 const isBottleCollar=d.metadata.generator.startsWith('openpack-core-bottle-01');
 const hinges=pose==='closed'?d.hinges:d.hinges.map(h=>{
  if(isBottleCollar&&h.childPanelId==='panel:top:2')return h;
  if(isFourFlapTop&&topFourPattern.test(h.childPanelId))return {...h,targetAngle:-h.targetAngle*.28,motionTrack:undefined,insertion:undefined};
  if(/^panel:top:/.test(h.childPanelId)||h.childPanelId==='panel:lid')return {...h,targetAngle:h.targetAngle*.24,motionTrack:undefined,insertion:undefined};
  if(h.childPanelId==='panel:tuck:top'||h.childPanelId==='panel:tuck')return {...h,targetAngle:72,motionTrack:undefined,insertion:undefined};
  return h;
 });
 return {...d,hinges,foldState:{...d.foldState,progress:1},viewState:{...d.viewState,studio:{background:'ink',lighting:'soft',exposure:1.08,shadows:true,projection:'perspective',fieldOfView:32}}};
}
/** Deterministic render cache key; not a security or qualification digest. */
export function catalogVisualKey(d:OpenPackDefinition){
 const text=JSON.stringify({revision:CATALOG_RENDER_REVISION,id:d.id,category:d.category,parameters:d.parameters,geometry:d.geometry,panels:d.panels,hinges:d.hinges,material:d.material,artwork:d.artwork,finishMasks:d.finishMasks,root:d.foldState.rootPanelId});
 let hash=2166136261;for(let i=0;i<text.length;i++){hash^=text.charCodeAt(i);hash=Math.imul(hash,16777619);}
 return (hash>>>0).toString(16).padStart(8,'0');
}
