import { segmentPath } from '../../geometry/src/curves.ts';
import { definitionBounds } from '../../dieline/src/rsc.ts';
import type { OpenPackDefinition, SegmentSemantic } from '../../packaging-format/src';
import {artworkFrame,artworkPanels,artworkSide,artworkSvgTransform} from '../../artwork/src/index.ts';
import {panelPath} from '../../geometry/src/panel-shape.ts';
import { assertPrototypeExportable } from './preflight.ts';
import { assertPrintFinishRenderingSupported } from '../../packaging-format/src/finishes.ts';
const escapeXml = (value: string) => value.replace(/[<>&"']/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[character] ?? character);
const coordinate = (value: number) => { if (!Number.isFinite(value)) throw new Error('Cannot export a non-finite production coordinate'); const rounded = Math.abs(value) < 5e-7 ? 0 : Number(value.toFixed(6)); return String(rounded); };
/** Cutting export shares the PDF/DXF gate. Raw SVG serialization remains available for study/proof workflows. */
export function serializePrototypeSvg(definition: OpenPackDefinition): string {
  assertPrototypeExportable(definition);
  return serializeSvg({ ...definition, artwork: [], finishMasks: [] });
}
export function serializeSvg(definition: OpenPackDefinition, side: 'outside'|'inside' = 'outside'): string {
  assertPrintFinishRenderingSupported(definition,'svg-proof');
  const bounds = definitionBounds(definition); const pad = 10; const groups: SegmentSemantic[] = ['cut', 'crease', 'score', 'perforation', 'construction', 'bleed', 'safe']; const strokes: Record<SegmentSemantic, string> = { cut: '#111111', crease: '#d35f3f', score: '#3f73d3', perforation: '#8b4bb8', construction: '#9aa29d', bleed: '#d44d98', safe: '#298e68' };
  const segments = groups.map((semantic) => { const lines = definition.geometry.segments.filter((item) => item.semantic === semantic).map((item) => item.curve ? `<path id="${escapeXml(item.id)}" d="${segmentPath(item)}"/>` : `<line id="${escapeXml(item.id)}" x1="${coordinate(item.start.x)}" y1="${coordinate(item.start.y)}" x2="${coordinate(item.end.x)}" y2="${coordinate(item.end.y)}"/>`).join(''); const dash = semantic === 'crease' ? ' stroke-dasharray="3 2"' : semantic === 'score' ? ' stroke-dasharray="8 3 2 3"' : semantic === 'perforation' ? ' stroke-dasharray="2.5 2.5"' : ''; return `<g id="${semantic}" fill="none" stroke="${strokes[semantic]}" stroke-width="0.3" stroke-linecap="butt" stroke-linejoin="miter" shape-rendering="geometricPrecision"${dash}>${lines}</g>`; }).join('');
  const artwork = definition.artwork.filter(item=>!item.hidden&&item.previewUrl&&artworkSide(item)===side).map((item,index)=>{
    const panels=artworkPanels(definition,item);if(!panels.length)return '';
    const f=artworkFrame(definition,item),clip='proof-artwork-'+index;
    return `<defs><clipPath id="${clip}" clipPathUnits="userSpaceOnUse">${panels.map(panel=>`<path d="${panelPath(panel)}" clip-rule="evenodd" fill-rule="evenodd"/>`).join('')}</clipPath></defs><g data-artwork-id="${escapeXml(item.id)}" data-coordinate-space="${item.coordinateSpace??'panel-local'}" data-side="${side}" clip-path="url(#${clip})"><image href="${escapeXml(item.previewUrl!)}" x="${coordinate(f.x)}" y="${coordinate(f.y)}" width="${coordinate(f.width)}" height="${coordinate(f.height)}" opacity="${coordinate(item.opacity)}" transform="${artworkSvgTransform(definition,item)}" preserveAspectRatio="none"/></g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${coordinate(bounds.width + pad * 2)}mm" height="${coordinate(bounds.height + pad * 2)}mm" viewBox="${coordinate(bounds.minX - pad)} ${coordinate(bounds.minY - pad)} ${coordinate(bounds.width + pad * 2)} ${coordinate(bounds.height + pad * 2)}" shape-rendering="geometricPrecision" data-units="mm" data-coordinate-precision="0.000001" data-template="${escapeXml(definition.id)}" data-length="${coordinate(definition.parameters.length)}" data-width="${coordinate(definition.parameters.width)}" data-height="${coordinate(definition.parameters.height)}"><title>${escapeXml(definition.name)}</title><metadata>${escapeXml(JSON.stringify({ schemaVersion: definition.schemaVersion, parameters: definition.parameters }))}</metadata><g id="artwork">${artwork}</g>${segments}<g id="dimensions"><text x="${coordinate(bounds.minX)}" y="${coordinate(bounds.minY - 3)}">L ${coordinate(definition.parameters.length)} mm · W ${coordinate(definition.parameters.width)} mm · H ${coordinate(definition.parameters.height)} mm</text></g></svg>`;
}
