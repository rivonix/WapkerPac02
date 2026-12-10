import { segmentExtrema } from '../../geometry/src/curves.ts';
import {boardAllowances} from './board-allowances.ts';
import type { ArtworkPlacement, FoldState, Hinge, MaterialSystem, OpenPackDefinition, Panel, Point, RscParameters, Segment, SegmentSemantic, ViewState } from '../../packaging-format/src';
import { defaultCameraForCategory } from '../../folding/src/index.ts';

const point = (id: string, x: number, y: number): Point => ({ id, x, y });
const segment = (id: string, semantic: SegmentSemantic, x1: number, y1: number, x2: number, y2: number): Segment => ({ id, semantic, start: point(`${id}:a`, x1, y1), end: point(`${id}:b`, x2, y2), ...(semantic === 'crease' ? { foldDirection: 'valley' as const, targetAngle: 90 } : {}) });
const rectangle = (id: string, label: string, role: Panel['role'], x: number, y: number, width: number, height: number): Panel => ({ id, label, role, polygon: [point(`${id}:0`, x, y), point(`${id}:1`, x + width, y), point(`${id}:2`, x + width, y + height), point(`${id}:3`, x, y + height)], localOrigin: point(`${id}:origin`, x, y), parentHingeIds: [], childHingeIds: [] });

export const RSC_DEFAULTS: RscParameters = { length: 400, width: 300, height: 250, boardThickness: 3, glueFlap: 35 };
export type RscGenerationOptions = { artwork?: ArtworkPlacement[]; finishMasks?: OpenPackDefinition['finishMasks']; hingeOverrides?: Record<string, Partial<Pick<Hinge, 'direction' | 'targetAngle' | 'sequence' | 'parentPanelId'>>>; material?: MaterialSystem; foldState?: Partial<FoldState>; viewState?: Partial<ViewState> };

export function validateRscParameters(parameters: RscParameters): string[] {
  const issues: string[] = [];
  for (const [name, value] of Object.entries(parameters)) if (!Number.isFinite(value) || value <= 0) issues.push(`${name} must be greater than zero`);
  if (parameters.length < parameters.width) issues.push('Length should be greater than or equal to width for this RSC template');
  if (parameters.glueFlap >= Math.min(parameters.height, parameters.width)) issues.push('Glue flap exceeds the practical template limit');
  if (parameters.boardThickness * 4 >= Math.min(parameters.length, parameters.width, parameters.height)) issues.push('Board thickness is incompatible with these dimensions');
  return issues;
}

export function generateRsc(parameters: RscParameters, options: RscGenerationOptions = {}): OpenPackDefinition {
  const { length: l, width: w, height: h, glueFlap: g, boardThickness } = parameters;
  const flap = w / 2; const panelWidths = [l, w, l, w]; const bodyX = g; const bodyY = flap; const bodyBottom = bodyY + h; const totalWidth = panelWidths.reduce((sum, value) => sum + value, 0);
  const cut: Segment[] = []; const crease: Segment[] = []; const panels: Panel[] = [];const bevel=boardAllowances(parameters).glueBevel;
  panels.push({ id: 'panel:glue', label: 'Glue flap', role: 'glue', polygon: [point('glue:0', 0, bodyY + bevel), point('glue:1', g, bodyY), point('glue:2', g, bodyBottom), point('glue:3', 0, bodyBottom - bevel)], localOrigin: point('glue:origin', 0, bodyY), parentHingeIds: [], childHingeIds: [] });
  cut.push(segment('cut:glue-top', 'cut', 0, bodyY + bevel, g, bodyY), segment('cut:glue-side', 'cut', 0, bodyY + bevel, 0, bodyBottom - bevel), segment('cut:glue-bottom', 'cut', 0, bodyBottom - bevel, g, bodyBottom));
  crease.push(segment('crease:glue', 'crease', g, bodyY, g, bodyBottom));
  let x = bodyX;
  panelWidths.forEach((panelWidth, index) => {
    const inset=boardAllowances(parameters).slotInset;
    const top=rectangle(`panel:top:${index + 1}`, `Top flap ${index + 1}`, 'flap', x, 0, panelWidth, flap),bottom=rectangle(`panel:bottom:${index + 1}`, `Bottom flap ${index + 1}`, 'flap', x, bodyBottom, panelWidth, flap);
    top.polygon[0].x+=inset;top.polygon[1].x-=inset;bottom.polygon[2].x-=inset;bottom.polygon[3].x+=inset;top.localOrigin=top.polygon[0];
    panels.push(rectangle(`panel:body:${index + 1}`, `Body ${index + 1}`, 'body', x, bodyY, panelWidth, h),top,bottom);
    cut.push(segment(`cut:top:${index}:left`, 'cut', x+inset, 0, x, bodyY), segment(`cut:top:${index}:edge`, 'cut', x+inset, 0, x + panelWidth-inset, 0),segment(`cut:top:${index}:right`, 'cut',x+panelWidth-inset,0,x+panelWidth,bodyY), segment(`cut:bottom:${index}:left`, 'cut', x, bodyBottom, x+inset, bodyBottom + flap), segment(`cut:bottom:${index}:edge`, 'cut', x+inset, bodyBottom + flap, x + panelWidth-inset, bodyBottom + flap),segment(`cut:bottom:${index}:right`, 'cut',x+panelWidth,bodyBottom,x+panelWidth-inset,bodyBottom+flap));
    crease.push(segment(`crease:top:${index}`, 'crease', x, bodyY, x + panelWidth, bodyY), segment(`crease:bottom:${index}`, 'crease', x, bodyBottom, x + panelWidth, bodyBottom));
    if (index > 0) crease.push(segment(`crease:body:${index}`, 'crease', x, bodyY, x, bodyBottom));
    x += panelWidth;
  });
  cut.push(segment('cut:body:right', 'cut', bodyX + totalWidth, bodyY, bodyX + totalWidth, bodyBottom));
  const segments = [...cut, ...crease]; const segmentById = new Map(segments.map((item) => [item.id, item]));
  const makeHinge = (id: string, segmentId: string, parentPanelId: string, childPanelId: string, direction: Hinge['direction'], sequence: number): Hinge => {
    const axis = segmentById.get(segmentId); if (!axis) throw new Error(`Missing hinge segment ${segmentId}`);
    axis.foldDirection = direction; axis.targetAngle = 90;
    return { id, segmentId, parentPanelId, childPanelId, axisStart: axis.start, axisEnd: axis.end, targetAngle: 90, direction, sequence, thicknessOffset: boardThickness / 2, ...options.hingeOverrides?.[id] };
  };
  const hinges: Hinge[] = [makeHinge('hinge:body:2', 'crease:body:1', 'panel:body:1', 'panel:body:2', 'valley', 0), makeHinge('hinge:body:3', 'crease:body:2', 'panel:body:2', 'panel:body:3', 'valley', 0), makeHinge('hinge:body:4', 'crease:body:3', 'panel:body:3', 'panel:body:4', 'valley', 0), makeHinge('hinge:glue', 'crease:glue', 'panel:body:1', 'panel:glue', 'mountain', 0), ...panelWidths.flatMap((_, index) => [makeHinge(`hinge:top:${index + 1}`, `crease:top:${index}`, `panel:body:${index + 1}`, `panel:top:${index + 1}`, 'valley', index % 2 ? 3 : 4), makeHinge(`hinge:bottom:${index + 1}`, `crease:bottom:${index}`, `panel:body:${index + 1}`, `panel:bottom:${index + 1}`, 'mountain', index % 2 ? 1 : 2)])];
  for (const panel of panels) { panel.parentHingeIds = hinges.filter((hinge) => hinge.childPanelId === panel.id).map((hinge) => hinge.id); panel.childHingeIds = hinges.filter((hinge) => hinge.parentPanelId === panel.id).map((hinge) => hinge.id); }
  const bySemantic = (semantic: SegmentSemantic) => segments.filter((item) => item.semantic === semantic).map((item) => item.id);
  const material: MaterialSystem = options.material ?? { structural: { name: 'Natural kraft E-flute', category: 'corrugated', thickness: boardThickness, flute: 'E' }, appearance: { color: '#b9834f', roughness: 0.82, metalness: 0 } };
  const actualMaterial = { ...material, structural: { ...material.structural, thickness: boardThickness } };
  return {
    schemaVersion:'1.1.0',id:'template:rsc:v2',name:'Regular Slotted Carton',category:'corrugated-box',units:'mm',source:{type:'generated',provider:'openpack-clean-room',importerVersion:'1.2.0',confidence:1},parameters,geometry:{segments},
    lineGroups:{cut:bySemantic('cut'),crease:bySemantic('crease'),score:[],perforation:[],construction:[],bleed:[],safe:[]},panels,hinges,foldSequence:[...hinges].sort((a,b)=>a.sequence-b.sequence).map(h=>h.id),artwork:options.artwork??[],material:actualMaterial,
    ...(options.finishMasks === undefined ? {} : { finishMasks: options.finishMasks }),
    foldState:{progress:options.foldState?.progress??1,rootPanelId:options.foldState?.rootPanelId??'panel:body:1',staged:options.foldState?.staged??true},
    viewState:{mode:options.viewState?.mode??'split',splitRatio:options.viewState?.splitRatio??.58,showGrid:options.viewState?.showGrid??true,showRuler:options.viewState?.showRuler??true,camera:options.viewState?.camera??defaultCameraForCategory('corrugated-box'),studio:options.viewState?.studio},
    metadata:{generator:'openpack-rsc-v4-board',generatedAt:new Date(0).toISOString(),templateId:'template:rsc:v2'}
  };
}

export function definitionBounds(definition: OpenPackDefinition) { const points = definition.geometry.segments.flatMap(segmentExtrema); const xs = points.map((item) => item.x); const ys = points.map((item) => item.y); return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) }; }
export function panelBounds(panel: Panel) { const vertices=[panel.polygon,...(panel.components??[]).map(c=>c.polygon)].flat(); const xs = vertices.map((item) => item.x); const ys = vertices.map((item) => item.y); return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) }; }
