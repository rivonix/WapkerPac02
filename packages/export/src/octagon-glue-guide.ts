import type {OpenPackDefinition,Point} from '../../packaging-format/src';
import {generatePregluedOctagon} from '../../templates/engineered-locks/octagon.ts';
import {isPregluedOctagon} from '../../geometry/src/preglued-octagon.ts';
import {assertPrototypeExportable} from './preflight.ts';
import {serializeSvg} from './svg.ts';
import {definitionBounds} from '../../dieline/src/rsc.ts';
/** Print-only overlay. Never included in the DXF CUT/CREASE layers. */
export function serializeOctagonGlueGuide(d:OpenPackDefinition){
 if(!isPregluedOctagon(d))throw Error('Glue guide requires the authored octagonal candidate');
 assertPrototypeExportable(d);
 const pairs=generatePregluedOctagon(d.parameters).gluePairs;
 const patch=(points:Point[],color:string,label:string)=>{const x=points.reduce((s,p)=>s+p.x/points.length,0),y=points.reduce((s,p)=>s+p.y/points.length,0);return `<polygon points="${points.map(p=>`${p.x},${p.y}`).join(' ')}" fill="${color}" fill-opacity=".5"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="2.3">${label}</text>`;};
 const bounds=definitionBounds(d),overlays=pairs.map((p,i)=>patch(p.earPatch,'#3698dd',String(i+1)+'E')+patch(p.receiverPatch,'#39b486',String(i+1)+'R')).join('');
 return serializeSvg(d).replace('<g id="dimensions">','<g id="dimensions" font-size="3">').replace('</svg>',`<g id="glue-guide-only" aria-label="PROTOTYPE GLUE GUIDE ONLY - DO NOT CUT COLORED PATCHES"><text x="${bounds.minX}" y="${bounds.minY-7}" font-size="2.5">GLUE GUIDE ONLY: blue E = ear, green R = receiver. Match numbers. DO NOT CUT colored patches.</text>${overlays}</g></svg>`).replace('<metadata>','<metadata>PROTOTYPE GLUE GUIDE ONLY; E=ear / R=receiver, bond matching numbers after factory folding at 35%; DO NOT CUT COLORED PATCHES; no physical approval. ');
}
