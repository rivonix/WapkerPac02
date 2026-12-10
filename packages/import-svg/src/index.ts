import {combine,parseTransform,transformed,type Affine} from './transforms.ts';
import { pathCurves, type RawCurve } from './paths.ts';
import {svgDocumentUnits,type SvgUnits} from './units.ts';
import type { Point, Segment, SegmentSemantic } from '../../packaging-format/src';

export type ImportedSvgSegment = Segment & { sourceElementId?: string; sourceGroup?: string; confidence: number; requiresConfirmation: boolean };
export type SvgImportResult = { segments: ImportedSvgSegment[]; groups: Array<{ name: string; semantic: SegmentSemantic; confidence: number; requiresConfirmation: boolean; count: number }>; warnings: string[];svgUnits:SvgUnits };

const attrs = (value: string) => { const result: Record<string, string> = {}; for (const match of value.matchAll(/([:\w-]+)\s*=\s*(["'])(.*?)\2/g)) result[match[1]] = match[3]; return result; };
const number = (value: string | undefined, fallback = 0) => { if(value===undefined)return fallback;const parsed=Number(value);if(!value.trim()||!Number.isFinite(parsed))throw Error('Unsupported or invalid SVG numeric coordinate: '+value);return parsed; };
const points = (value: string) => [...value.matchAll(/[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi)].map((match) => Number(match[0]));

function inferSemantic(group: string, attributes: Record<string, string>): { semantic: SegmentSemantic; confidence: number } {
  const name = `${group} ${attributes.id ?? ''} ${attributes.class ?? ''}`.toLowerCase(); const stroke = (attributes.stroke ?? '').toLowerCase(); const dashed = Boolean(attributes['stroke-dasharray']) && attributes['stroke-dasharray'] !== 'none';
  if (/\b(cut|die|knife|contour)\b/.test(name)) return { semantic: 'cut', confidence: 0.96 };
  if (/\b(crease|fold)\b/.test(name)) return { semantic: 'crease', confidence: 0.96 };
  if (/\bscore\b/.test(name)) return { semantic: 'score', confidence: 0.94 };
  if (/\b(perf|perforation)\b/.test(name)) return { semantic: 'perforation', confidence: 0.94 };
  if (/\bbleed\b/.test(name)) return { semantic: 'bleed', confidence: 0.94 };
  if (/\b(safe|safety)\b/.test(name)) return { semantic: 'safe', confidence: 0.94 };
  if (stroke === '#ff0000' || stroke === 'red' || stroke === 'rgb(255,0,0)') return { semantic: dashed ? 'crease' : 'cut', confidence: 0.76 };
  if (stroke === '#0000ff' || stroke === 'blue' || dashed) return { semantic: 'crease', confidence: dashed ? 0.72 : 0.62 };
  return { semantic: 'construction', confidence: 0.25 };
}

type RawLine = RawCurve;

export function parseSvgDieline(svg: string): SvgImportResult {
  if (!/<svg\b/i.test(svg)) throw new Error('The document is not an SVG'); const segments: ImportedSvgSegment[] = []; const warnings: string[] = []; const groupStack: string[] = []; let counter = 0;const root=svgDocumentUnits(attrs(/<svg\b([^>]*)>/i.exec(svg)![1]));const transforms:Affine[]=[combine(root.matrix,parseTransform(attrs(/<svg\b([^>]*)>/i.exec(svg)![1]).transform))];
  if(root.units.basis==='unresolved')warnings.push(root.units.description);
  if((svg.match(/<svg\b/gi)??[]).length>1)throw Error('SVG ซ้อนหลายหน้าเอกสารยังไม่รองรับ กรุณาบันทึกเป็นหน้าเดียว');
  for (const match of svg.matchAll(/<\s*(\/?)\s*([a-zA-Z][\w:-]*)([^>]*)>/g)) {
    const closing = match[1] === '/'; const tag = match[2].toLowerCase(); const attributes = attrs(match[3]); const selfClosing = /\/\s*$/.test(match[3]);
    if (closing) { if (tag === 'g') {groupStack.pop();transforms.pop();} continue; }
    if (tag === 'g') { transforms.push(combine(transforms.at(-1)!,parseTransform(attributes.transform)));groupStack.push(attributes['inkscape:label'] ?? attributes['data-name'] ?? attributes.id ?? `group-${groupStack.length + 1}`); if (!selfClosing) continue; groupStack.pop();transforms.pop(); }
    if (!['line','polyline','polygon','path','circle','ellipse'].includes(tag)) continue; const group = groupStack.join(' / ') || 'Ungrouped'; const inference = inferSemantic(group, attributes); const raw: RawLine[] = [];
    if(tag==='circle'||tag==='ellipse'){
      const cx=number(attributes.cx),cy=number(attributes.cy),rx=number(tag==='circle'?attributes.r:attributes.rx),ry=tag==='circle'?rx:number(attributes.ry);
      if(rx<0||ry<0)throw Error('SVG radii must not be negative');
      if(rx>0&&ry>0){const center:Point={id:'import:center',x:cx,y:cy};raw.push({x1:cx+rx,y1:cy,x2:cx+rx,y2:cy,curve:tag==='circle'?{kind:'arc',center,clockwise:true}:{kind:'ellipse',center,radiusX:rx,radiusY:ry,rotation:0,startAngle:0,sweepAngle:Math.PI*2}});}
    }
    if (tag === 'line') raw.push({ x1: number(attributes.x1), y1: number(attributes.y1), x2: number(attributes.x2), y2: number(attributes.y2) });
    if (tag === 'polyline' || tag === 'polygon') { const coords = points(attributes.points ?? ''); for (let i = 0; i + 3 < coords.length; i += 2) raw.push({ x1: coords[i], y1: coords[i + 1], x2: coords[i + 2], y2: coords[i + 3] }); if (tag === 'polygon' && coords.length >= 6) raw.push({ x1: coords.at(-2)!, y1: coords.at(-1)!, x2: coords[0], y2: coords[1] }); }
    if (tag === 'path') raw.push(...pathCurves(attributes.d ?? ''));
    for (const line of raw) { const id = `import:${++counter}`; const makePoint = (suffix: string, x: number, y: number): Point => ({ id: `${id}:${suffix}`, x, y }); const original:ImportedSvgSegment={ id, semantic: inference.semantic, start: makePoint('a',line.x1,line.y1), end: makePoint('b',line.x2,line.y2), curve:line.curve, sourceElementId: attributes.id, sourceGroup: group, confidence: inference.confidence, requiresConfirmation: inference.confidence < 0.8 };for(const segment of transformed(original,combine(transforms.at(-1)!,parseTransform(attributes.transform))))segments.push({...original,...segment}); }
  }
  if (!segments.length) warnings.push('No supported line, polyline, polygon, path, circle or ellipse geometry was found');
  if (segments.some((item) => item.requiresConfirmation)) warnings.push('Low-confidence semantic groups require CUT / CREASE / PERF confirmation');
  const groupMap = new Map<string, SvgImportResult['groups'][number]>(); for (const item of segments) { const name = item.sourceGroup ?? 'Ungrouped'; const key = `${name}:${item.semantic}`; const current = groupMap.get(key); if (current) current.count += 1; else groupMap.set(key, { name, semantic: item.semantic, confidence: item.confidence, requiresConfirmation: item.requiresConfirmation, count: 1 }); }
  return { segments, groups: [...groupMap.values()], warnings,svgUnits:root.units };
}
