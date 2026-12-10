import {writePlanarDxf} from './dxf-writer.ts';
import { cubicPieces } from '../../geometry/src/curves.ts';
import type { OpenPackDefinition, SegmentSemantic } from '../../packaging-format/src';
import { definitionBounds } from '../../dieline/src/rsc.ts';
import { assertPrototypeExportable } from './preflight.ts';
export const productionLayers: SegmentSemantic[] = ['cut','crease','score','perforation'];
const num=(value:number)=>{if(!Number.isFinite(value))throw Error('Invalid coordinate');return String(Number(value.toFixed(6)));};
function segmentsFor(definition:OpenPackDefinition,layers:SegmentSemantic[]) {
  assertPrototypeExportable(definition);
  const segments=definition.geometry.segments.filter(s=>layers.includes(s.semantic));
  if(!segments.length)throw Error('Choose at least one non-empty production layer');
  return segments;
}
/** ASCII DXF R2000: explicit millimeters, analytic LINE/ARC/CIRCLE/ELLIPSE/SPLINE entities. */
export function serializeDxf(definition:OpenPackDefinition,layers=productionLayers) {
  const unique=[...new Set(layers)];return writePlanarDxf(segmentsFor(definition,unique),unique);
}
/** Single-page vector PDF, native 1:1 mm coordinates, selectable production layers. No artwork. */
export function serializeDielinePdf(definition:OpenPackDefinition,layers=productionLayers) {
  const segments=segmentsFor(definition,layers),bounds=definitionBounds(definition),pt=72/25.4,pad=15;
  const width=Math.max(210,bounds.width+pad*2)*pt,height=(bounds.height+pad*2+12)*pt;
  if(width>14400||height>14400)throw Error('PDF page exceeds 200 inches. Use DXF instead.');
  const x=(value:number)=>num((value-bounds.minX+pad)*pt),y=(value:number)=>num((bounds.maxY-value+pad+12)*pt);
  const colors:Record<string,string>={cut:'0 0 0',crease:'.8 .2 .1',score:'.1 .3 .8',perforation:'.6 .1 .65',construction:'.5 .5 .5',bleed:'.8 .1 .5',safe:'.1 .5 .3'};
  let stream='0.5 w\n';
  layers.forEach((layer,index)=>{
    const dash=layer==='crease'?'[6 4]':layer==='score'?'[12 4 2 4]':layer==='perforation'?'[3 3]':'[]';
    stream+=`/OC /L${index} BDC\n${colors[layer]} RG ${dash} 0 d\n`;
    for(const s of segments.filter(s=>s.semantic===layer)){
      stream+=`${x(s.start.x)} ${y(s.start.y)} m `;
      if(s.curve)for(const piece of cubicPieces(s))stream+=`${x(piece.c1.x)} ${y(piece.c1.y)} ${x(piece.c2.x)} ${y(piece.c2.y)} ${x(piece.end.x)} ${y(piece.end.y)} c `;
      else stream+=`${x(s.end.x)} ${y(s.end.y)} l `;
      stream+='S\n';
    }
    stream+='EMC\n';
  });
  // The gauge is proof-only, outside the dieline, and is not in DXF cutter layers.
  const gauge=Math.min(100,bounds.width); const gaugeY=pad*pt;
  stream+=`0 0 0 RG [] 0 d ${num(pad*pt)} ${num(gaugeY)} m ${num((pad+gauge)*pt)} ${num(gaugeY)} l S\n`;
  const text=`WapkerPac | 1:1 mm | L ${num(definition.parameters.length)} W ${num(definition.parameters.width)} H ${num(definition.parameters.height)} | crease reference`;
  stream+=`BT /F1 9 Tf 0 0 0 rg ${num(pad*pt)} ${num(6*pt)} Td (${text}) Tj ET\n`;
  stream+=`BT /F1 8 Tf ${num(pad*pt)} ${num((pad+2)*pt)} Td (Gauge ${num(gauge)} mm - print Actual Size, no Fit - structure only, no artwork) Tj ET\n`;
  const refs=layers.map((_,i)=>`${6+i} 0 R`).join(' ');
  const objects=[
    `<< /Type /Catalog /Pages 2 0 R /OCProperties << /OCGs [${refs}] /D << /Order [${refs}] /ON [${refs}] >> >> >>`,
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(width)} ${num(height)}] /Resources << /Font << /F1 4 0 R >> /Properties << ${layers.map((_,i)=>`/L${i} ${6+i} 0 R`).join(' ')} >> >> /Contents 5 0 R >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
    ...layers.map(layer=>`<< /Type /OCG /Name (${layer.toUpperCase()}) >>`),
  ];
  let pdf='%PDF-1.5\n';const offsets=[0];objects.forEach((object,i)=>{offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${object}\nendobj\n`;});
  const xref=pdf.length;pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  for(const offset of offsets.slice(1))pdf+=String(offset).padStart(10,'0')+' 00000 n \n';
  return pdf+`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}
