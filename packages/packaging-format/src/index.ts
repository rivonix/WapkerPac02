import { normalizePrintFinishMasks } from './finishes.ts';
import type { PrintFinishMask } from './finishes.ts';
export type { PrintFinishMask } from './finishes.ts';

export type Provenance = {
  type: 'source' | 'derived' | 'generated';
  provider?: string;
  sourceFile?: string;
  sourceId?: string;
  importerVersion?: string;
  confidence?: number;
};

export type Point = { id: string; x: number; y: number };
export type Point3 = { x: number; y: number; z: number };
export type SegmentSemantic = 'cut' | 'crease' | 'score' | 'perforation' | 'construction' | 'bleed' | 'safe';
export type FoldDirection = 'mountain' | 'valley' | 'unknown';
export type Segment = {
  id: string;
  start: Point;
  end: Point;
  semantic: SegmentSemantic;
  foldDirection?: FoldDirection;
  targetAngle?: number;
  curve?: { kind: 'arc'; center: Point; clockwise: boolean } | { kind: 'bezier'; control1: Point; control2: Point }
    | { kind: 'ellipse'; center: Point; radiusX: number; radiusY: number; rotation: number; startAngle: number; sweepAngle: number };
};
export type PanelRegion = { polygon: Point[]; holes?: Point[][] };
export type Panel = {
  id: string;
  label: string;
  role: 'body' | 'flap' | 'glue';
  polygon: Point[];
  /** Interior contours in the same flat millimeter coordinate frame. */
  holes?: Point[][];
  /** Disjoint regions sharing this panel's rigid transform; never bridged with invented material. */
  components?: PanelRegion[];
  localOrigin: Point;
  parentHingeIds: string[];
  childHingeIds: string[];
};
export const panelRegions = (panel: Panel): PanelRegion[] => [panel, ...(panel.components ?? [])];
export const panelContours = (panel: Panel): Point[][] => panelRegions(panel).flatMap(region => [region.polygon, ...(region.holes ?? [])]);
export type NeutralCrashCoupling = {kind:'neutral-crash-bottom/1';role:'body-front'|'body-return'|'closure'|'diagonal';start:number;end:number};
export type OctagonCoupling = {kind:'octagon-gusset/1';role:'a'|'b'|'gusset'|'ear';mirror:1|-1};
export function validOctagonCoupling(value:unknown):value is OctagonCoupling {
  if(!value||typeof value!=='object')return false;
  const c=value as OctagonCoupling;
  return c.kind==='octagon-gusset/1'&&['a','b','gusset','ear'].includes(c.role)&&(c.mirror===1||c.mirror===-1);
}
export function validNeutralCrashCoupling(value:unknown):value is NeutralCrashCoupling {
  if(!value||typeof value!=='object')return false;
  const c=value as NeutralCrashCoupling;
  return c.kind==='neutral-crash-bottom/1'&&['body-front','body-return','closure','diagonal'].includes(c.role)&&Number.isFinite(c.start)&&Number.isFinite(c.end)&&c.start>0&&c.end<=1&&c.end>c.start;
}
export type Hinge = {
  id: string;
  segmentId: string;
  /** Disjoint physical crease pieces on the same infinite straight axis, shared
   * by the same two panels. Never fill a cut/notch gap or change the axis order. */
  additionalSegmentIds?: string[];
  parentPanelId: string;
  childPanelId: string;
  axisStart: Point;
  axisEnd: Point;
  targetAngle: number;
  direction: Exclude<FoldDirection, 'unknown'>;
  sequence: number;
  thicknessOffset: number;
  /** Rigid tuck insertion study: pre-bend the tongue, then settle as its lid closes.
   * Not a compliant-paper/contact or lock simulation. */
  insertion?: { lidHingeId: string; preFoldAngle: number };
  /** Authored angle values relative to the stored axis/direction, including pre-bends. */
  motionTrack?: Array<{progress:number;angle:number}>;
  /** Omitted preserves legacy quintic easing. Source imports can retain linear keyframes. */
  motionInterpolation?: 'linear' | 'smootherstep';
  /** Experimental neutral-sheet closed-loop driver, never a stock/contact approval. */
  neutralCoupling?: NeutralCrashCoupling;
  octagonCoupling?: OctagonCoupling;
};
/** A continuous physical crease that closes a loop in the material graph.
 * It constrains two existing transforms; it is NOT a second parent or glue pair. */
export type CreaseConnection = { segmentId:string; panelIds:[string,string] };
export type ArtworkPlacement = {
  id: string;
  panelId: string;
  objectKey?: string;
  previewUrl?: string;
  name: string;
  mimeType?: string;
  /** Legacy default is panel-local, centered on panelId. Sheet x/y are mm from sheet bounds' top-left. */
  coordinateSpace?: 'panel-local' | 'sheet-mm';
  /** Inside artwork is supplied as viewed from inside; canonical outside proofs mirror its X. */
  side?: 'outside' | 'inside';
  /** Sheet art never silently scales with regenerated dimensions. Fit is an explicit user operation. */
  resizeBehavior?: 'physical-size';
  includeGlueFlaps?: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
  rotation: number;
  opacity: number;
  locked: boolean;
  hidden: boolean;
};

export function normalizeArtworkPlacement(candidate: Partial<ArtworkPlacement>, index: number, parameters: RscParameters): ArtworkPlacement {
  if (candidate.coordinateSpace !== undefined && !['panel-local', 'sheet-mm'].includes(candidate.coordinateSpace)) throw Error('Unsupported artwork coordinate space');
  if (candidate.side !== undefined && !['outside', 'inside'].includes(candidate.side)) throw Error('Unsupported artwork side');
  if (candidate.resizeBehavior !== undefined && candidate.resizeBehavior !== 'physical-size') throw Error('Unsupported artwork resize behavior');
  const placement: ArtworkPlacement = { ...candidate, id: candidate.id ?? `artwork:${index + 1}`, panelId: candidate.panelId ?? 'panel:body:1', name: candidate.name ?? `Artwork ${index + 1}`, x: candidate.x ?? 0, y: candidate.y ?? 0, width: candidate.width ?? parameters.length * .7, height: candidate.height ?? parameters.height * .7, scale: candidate.scale ?? 1, rotation: candidate.rotation ?? 0, opacity: candidate.opacity ?? 1, locked: candidate.locked ?? false, hidden: candidate.hidden ?? false };
  for (const key of ['x', 'y', 'width', 'height', 'scale', 'rotation', 'opacity'] as const) if (!Number.isFinite(placement[key])) throw Error('Invalid artwork ' + key);
  if (placement.width <= 0 || placement.height <= 0 || placement.scale <= 0 || placement.opacity < 0 || placement.opacity > 1) throw Error('Invalid artwork transform');
  return placement;
}
export type RscParameters = {
  length: number;
  width: number;
  height: number;
  boardThickness: number;
  glueFlap: number;
};
export type PackagingParameters = RscParameters;
export type MaterialSystem = {
  structural: { name: string; category: 'corrugated' | 'paperboard'; thickness: number; flute?: string; grainAngle?: number; sourcePreset?: string };
  appearance: { color: string; roughness: number; metalness: number };
};
export type CameraState = { orbitX: number; orbitY: number; zoom: number; panX: number; panY: number };
export type ViewState = {
  studio?: import('./studio.ts').StudioState;
  mode: '2d' | 'split' | '3d';
  splitRatio: number;
  showGrid: boolean;
  showRuler: boolean;
  camera: CameraState;
};
export type FoldState = { progress: number; rootPanelId: string; staged: boolean };
export type OpenPackDefinition = {
  schemaVersion: '1.1.0';
  id: string;
  name: string;
  category: 'corrugated-box' | 'folding-carton' | 'mailer' | 'tray' | 'sleeve';
  units: 'mm';
  source: Provenance;
  parameters: RscParameters;
  geometry: { segments: Segment[] };
  lineGroups: Record<SegmentSemantic, string[]>;
  panels: Panel[];
  hinges: Hinge[];
  creaseConnections?: CreaseConnection[];
  foldSequence: string[];
  artwork: ArtworkPlacement[];
  /** Appearance masks only; v1 is persisted but not yet rendered. */
  finishMasks?: PrintFinishMask[];
  material: MaterialSystem;
  foldState: FoldState;
  viewState: ViewState;
  metadata: { generator: string; generatedAt: string; templateId?: string };
};

const DEFAULT_CAMERA: CameraState = { orbitX: -28, orbitY: -34, zoom: 1, panX: 0, panY: 0 };

export function normalizeOpenPackDefinition(value: unknown): OpenPackDefinition {
  if (!value || typeof value !== 'object') throw new Error('Definition must be an object');
  const input = value as Record<string, unknown>;
  const parameters = input.parameters as RscParameters;
  if (!parameters || !input.geometry || !Array.isArray(input.panels) || !Array.isArray(input.hinges)) throw new Error('Definition is missing structural fields');
  const panels = (input.panels as Array<Record<string, unknown>>).map((panel) => {
    const polygon = panel.polygon as Point[];
    return { ...panel, localOrigin: (panel.localOrigin as Point | undefined) ?? polygon[0], parentHingeIds: (panel.parentHingeIds as string[] | undefined) ?? [], childHingeIds: (panel.childHingeIds as string[] | undefined) ?? [] } as Panel;
  });
  const segments = (input.geometry as { segments: Segment[] }).segments;
  const segmentById = new Map(segments.map((item) => [item.id, item]));
  const hinges = (input.hinges as Array<Record<string, unknown>>).map((hinge, index) => {
    if(hinge.motionInterpolation!==undefined&&!['linear','smootherstep'].includes(hinge.motionInterpolation as string))throw Error('Invalid fold motion interpolation');
    if(hinge.neutralCoupling!==undefined&&!validNeutralCrashCoupling(hinge.neutralCoupling))throw Error('Invalid neutral crash-bottom coupling');
    if(hinge.octagonCoupling!==undefined&&!validOctagonCoupling(hinge.octagonCoupling))throw Error('Invalid octagonal gusset coupling');
    if(hinge.additionalSegmentIds!==undefined&&(!Array.isArray(hinge.additionalSegmentIds)||hinge.additionalSegmentIds.length>64||hinge.additionalSegmentIds.some(id=>typeof id!=='string'||!id||id===hinge.segmentId)||new Set(hinge.additionalSegmentIds).size!==hinge.additionalSegmentIds.length))throw Error('Invalid additional crease association');
    const source = segmentById.get(hinge.segmentId as string);
    return { ...hinge, axisStart: (hinge.axisStart as Point | undefined) ?? source?.start, axisEnd: (hinge.axisEnd as Point | undefined) ?? source?.end, sequence: (hinge.sequence as number | undefined) ?? index, thicknessOffset: (hinge.thicknessOffset as number | undefined) ?? parameters.boardThickness / 2 } as Hinge;
  });
  if(input.creaseConnections!==undefined&&(!Array.isArray(input.creaseConnections)||input.creaseConnections.length>512||input.creaseConnections.some(c=>!c||typeof c!=='object'||typeof c.segmentId!=='string'||!Array.isArray(c.panelIds)||c.panelIds.length!==2||c.panelIds.some((id:unknown)=>typeof id!=='string')||c.panelIds[0]===c.panelIds[1])))throw Error('Invalid continuous crease connections');
  for (const panel of panels) {
    panel.parentHingeIds = hinges.filter((hinge) => hinge.childPanelId === panel.id).map((hinge) => hinge.id);
    panel.childHingeIds = hinges.filter((hinge) => hinge.parentPanelId === panel.id).map((hinge) => hinge.id);
  }
  const finishMasks = normalizePrintFinishMasks(input.finishMasks);
  const legacyArtwork = input.artwork;
  const artworkItems = Array.isArray(legacyArtwork) ? legacyArtwork : legacyArtwork ? [legacyArtwork] : [];
  const artwork = artworkItems.map((item, index) => {
    const candidate = item as Partial<ArtworkPlacement>;
    return normalizeArtworkPlacement(candidate, index, parameters);
  });
  const oldMaterial = input.material as Record<string, unknown> | undefined;
  const material = oldMaterial && 'structural' in oldMaterial ? oldMaterial as MaterialSystem : { structural: { name: String(oldMaterial?.name ?? 'Natural kraft E-flute'), category: 'corrugated' as const, thickness: parameters.boardThickness, flute: 'E' }, appearance: { color: String(oldMaterial?.color ?? '#b9834f'), roughness: 0.82, metalness: 0 } };
  return { ...(input as unknown as OpenPackDefinition), schemaVersion: '1.1.0', panels, hinges, foldSequence: (input.foldSequence as string[] | undefined) ?? hinges.map((hinge) => hinge.id), artwork, ...(finishMasks === undefined ? {} : { finishMasks }), material, foldState: (input.foldState as FoldState | undefined) ?? { progress: 1, rootPanelId: 'panel:body:1', staged: true }, viewState: (input.viewState as ViewState | undefined) ?? { mode: 'split', splitRatio: 0.58, showGrid: true, showRuler: true, camera: DEFAULT_CAMERA } };
}

export function assertOpenPackDefinition(value: unknown): asserts value is OpenPackDefinition {
  const candidate = normalizeOpenPackDefinition(value);
  if (candidate.units !== 'mm') throw new Error('Unsupported OPD units');
  for (const [name, number] of Object.entries(candidate.parameters)) if (!Number.isFinite(number) || number <= 0) throw new Error(`Invalid parameter ${name}`);
  if (!candidate.panels.length || !candidate.hinges.length || !candidate.geometry.segments.length) throw new Error('Definition is missing structural data');
}
