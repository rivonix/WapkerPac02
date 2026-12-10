import type { ArtworkPlacement, FoldState, Hinge, MaterialSystem, OpenPackDefinition, PackagingParameters, Panel, Point, Segment, SegmentSemantic, ViewState } from '../packaging-format/src';
import { defaultCameraForCategory } from '../folding/src/index.ts';

export type TemplateGenerationOptions = { artwork?: ArtworkPlacement[]; finishMasks?: OpenPackDefinition['finishMasks']; hingeOverrides?: Record<string, Partial<Pick<Hinge, 'direction' | 'targetAngle' | 'sequence' | 'parentPanelId'>>>; material?: MaterialSystem; foldState?: Partial<FoldState>; viewState?: Partial<ViewState> };
export type PanelSpec = { id: string; label: string; role: Panel['role']; points: Array<[number, number]> };
export type HingeSpec = { id: string; parentPanelId: string; childPanelId: string; start: [number, number]; end: [number, number]; direction: Hinge['direction']; sequence: number; targetAngle?: number; insertion?: Hinge['insertion'] };

const point = (id: string, [x, y]: [number, number]): Point => ({ id, x, y });
const key = (a: [number, number], b: [number, number]) => [a, b].map(([x, y]) => `${x.toFixed(6)},${y.toFixed(6)}`).sort().join('|');

export function rectangle(id: string, label: string, role: Panel['role'], x: number, y: number, width: number, height: number): PanelSpec {
  return { id, label, role, points: [[x, y], [x + width, y], [x + width, y + height], [x, y + height]] };
}

export function polygon(id: string, label: string, role: Panel['role'], points: Array<[number, number]>): PanelSpec { return { id, label, role, points }; }

export function buildTemplateDefinition(input: {
  id: string;
  name: string;
  category: OpenPackDefinition['category'];
  generator: string;
  parameters: PackagingParameters;
  panels: PanelSpec[];
  hinges: HingeSpec[];
  rootPanelId: string;
  options?: TemplateGenerationOptions;
  extraSegments?: Array<{ id: string; semantic: Exclude<SegmentSemantic, 'cut' | 'crease'>; start: [number, number]; end: [number, number] }>;
  material?: MaterialSystem;
}): OpenPackDefinition {
  const { parameters, options = {} } = input;
  const panels: Panel[] = input.panels.map((item) => ({ id: item.id, label: item.label, role: item.role, polygon: item.points.map((value, index) => point(`${item.id}:${index}`, value)), localOrigin: point(`${item.id}:origin`, item.points[0]), parentHingeIds: [], childHingeIds: [] }));
  const hingeByEdge = new Map(input.hinges.map((hinge) => [key(hinge.start, hinge.end), hinge]));
  const segments: Segment[] = []; const segmentByEdge = new Map<string, Segment>(); let cutIndex = 0;
  for (const panel of input.panels) for (let index = 0; index < panel.points.length; index += 1) {
    const start = panel.points[index]; const end = panel.points[(index + 1) % panel.points.length]; const edgeKey = key(start, end); if (segmentByEdge.has(edgeKey)) continue;
    const hinge = hingeByEdge.get(edgeKey); const id = hinge ? `crease:${hinge.id.replace(/^hinge:/, '')}` : `cut:${input.id.replace(/^template:/, '').replace(/:/g, '-')}:${++cutIndex}`;
    // A shared polygon edge may be encountered in either winding direction. Hinge
    // direction is only meaningful against the authored axis, so crease segments
    // must retain HingeSpec.start -> HingeSpec.end instead of inheriting whichever
    // panel happened to contribute the edge first.
    const segmentStart = hinge?.start ?? start; const segmentEnd = hinge?.end ?? end;
    const segment: Segment = { id, semantic: hinge ? 'crease' : 'cut', start: point(`${id}:a`, segmentStart), end: point(`${id}:b`, segmentEnd), ...(hinge ? { foldDirection: hinge.direction, targetAngle: hinge.targetAngle ?? 90 } : {}) };
    segmentByEdge.set(edgeKey, segment); segments.push(segment);
  }
  for (const item of input.extraSegments ?? []) segments.push({ id: item.id, semantic: item.semantic, start: point(`${item.id}:a`, item.start), end: point(`${item.id}:b`, item.end) });
  const hinges: Hinge[] = input.hinges.map((item) => {
    const axis = segmentByEdge.get(key(item.start, item.end)); if (!axis) throw new Error(`Missing edge for ${item.id}`);
    return { id: item.id, segmentId: axis.id, parentPanelId: item.parentPanelId, childPanelId: item.childPanelId, axisStart: axis.start, axisEnd: axis.end, targetAngle: item.targetAngle ?? 90, direction: item.direction, sequence: item.sequence, thicknessOffset: parameters.boardThickness / 2, ...(item.insertion ? { insertion: item.insertion } : {}), ...options.hingeOverrides?.[item.id] };
  });
  for (const panel of panels) { panel.parentHingeIds = hinges.filter((hinge) => hinge.childPanelId === panel.id).map((hinge) => hinge.id); panel.childHingeIds = hinges.filter((hinge) => hinge.parentPanelId === panel.id).map((hinge) => hinge.id); }
  const idsFor = (semantic: SegmentSemantic) => segments.filter((segment) => segment.semantic === semantic).map((segment) => segment.id);
  const fallbackMaterial: MaterialSystem = input.material ?? { structural: { name: 'White paperboard', category: 'paperboard', thickness: parameters.boardThickness }, appearance: { color: '#eee9df', roughness: 0.62, metalness: 0 } };
  const material = options.material ?? fallbackMaterial;
  const defaultCamera = defaultCameraForCategory(input.category);
  return {
    schemaVersion: '1.1.0', id: input.id, name: input.name, category: input.category, units: 'mm', source: { type: 'generated', provider: 'openpack-clean-room', importerVersion: '1.2.0', confidence: 1 }, parameters,
    geometry: { segments }, lineGroups: { cut: idsFor('cut'), crease: idsFor('crease'), score: idsFor('score'), perforation: idsFor('perforation'), construction: idsFor('construction'), bleed: idsFor('bleed'), safe: idsFor('safe') }, panels, hinges,
    foldSequence: [...hinges].sort((a, b) => a.sequence - b.sequence).map((hinge) => hinge.id), artwork: options.artwork?.filter((item) => item.coordinateSpace === 'sheet-mm' || panels.some((panel) => panel.id === item.panelId)) ?? [],
    ...(options.finishMasks === undefined ? {} : { finishMasks: options.finishMasks }),
    material: { ...material, structural: { ...material.structural, thickness: parameters.boardThickness } },
    foldState: { progress: options.foldState?.progress ?? 1, rootPanelId: panels.some((panel) => panel.id === options.foldState?.rootPanelId) ? options.foldState!.rootPanelId! : input.rootPanelId, staged: options.foldState?.staged ?? true },
    viewState: { mode: options.viewState?.mode ?? 'split', splitRatio: options.viewState?.splitRatio ?? 0.56, showGrid: options.viewState?.showGrid ?? true, showRuler: options.viewState?.showRuler ?? false, camera: options.viewState?.camera ?? defaultCamera,studio:options.viewState?.studio },
    metadata: { generator: input.generator, generatedAt: new Date(0).toISOString(), templateId: input.id },
  };
}

export const paperboardMaterial = (thickness: number): MaterialSystem => ({ structural: { name: 'White paperboard', category: 'paperboard', thickness }, appearance: { color: '#f0ece2', roughness: 0.58, metalness: 0 } });
export const kraftMaterial = (thickness: number): MaterialSystem => ({ structural: { name: 'Kraft', category: 'corrugated', thickness, flute: 'E' }, appearance: { color: '#b9834f', roughness: 0.82, metalness: 0 } });
