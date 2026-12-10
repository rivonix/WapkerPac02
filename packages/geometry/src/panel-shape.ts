import {Shape,Path} from 'three';
import {panelRegions,panelContours,type Panel,type PanelRegion} from '../../packaging-format/src/index.ts';
export function panelShape(panel:PanelRegion){
 const shape=new Shape();panel.polygon.forEach((p,i)=>i?shape.lineTo(p.x,p.y):shape.moveTo(p.x,p.y));shape.closePath();
 for(const contour of panel.holes??[]){const hole=new Path();contour.forEach((p,i)=>i?hole.lineTo(p.x,p.y):hole.moveTo(p.x,p.y));hole.closePath();shape.holes.push(hole);}
 return shape;
}
export const panelShapes=(panel:Panel)=>panelRegions(panel).map(panelShape);
export const panelPath=(panel:Panel)=>panelContours(panel).map(loop=>loop.map((p,i)=>`${i?'L':'M'}${p.x} ${p.y}`).join(' ')+' Z').join(' ');
