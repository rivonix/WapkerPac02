import type { CameraState, Hinge, OpenPackDefinition, Panel, Point3 } from '../../packaging-format/src';
import {panelRegions} from '../../packaging-format/src/index.ts';
import {neutralCrashAngle} from './neutral-coupling.ts';
import {octagonCornerAngles} from './octagon-coupling.ts';
import {validOctagonCoupling} from '../../packaging-format/src/index.ts';

export type Matrix4 = readonly [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number];
export type FoldEvaluation = { transforms: Map<string, Matrix4>; angles: Map<string, number>; elapsedMs: number };
export type CameraPreset = { id: string; label: string; shortLabel: string; orbitX: number; orbitY: number };
export const IDENTITY: Matrix4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export const CAMERA_PRESETS: readonly CameraPreset[] = [
  { id: 'isometric', label: 'Isometric', shortLabel: 'Iso', orbitX: -28, orbitY: -34 },
  { id: 'top', label: 'Top', shortLabel: 'Top', orbitX: -90, orbitY: 0 },
  { id: 'front', label: 'Front', shortLabel: 'Front', orbitX: 0, orbitY: 0 },
  { id: 'right', label: 'Right', shortLabel: 'Right', orbitX: 0, orbitY: -90 },
  { id: 'left', label: 'Left', shortLabel: 'Left', orbitX: 0, orbitY: 90 },
  { id: 'back', label: 'Back', shortLabel: 'Back', orbitX: 0, orbitY: 180 },
  { id: 'bottom', label: 'Bottom', shortLabel: 'Bottom', orbitX: 90, orbitY: 0 },
];

export function defaultCameraForCategory(category: OpenPackDefinition['category']): CameraState {
  if (category === 'tray') return { orbitX: -38, orbitY: -34, zoom: 1, panX: 0, panY: 0 };
  return { orbitX: -28, orbitY: -34, zoom: 1, panX: 0, panY: 0 };
}

export function multiply(a: Matrix4, b: Matrix4): Matrix4 {
  const out = new Array<number>(16).fill(0);
  for (let column = 0; column < 4; column += 1) for (let row = 0; row < 4; row += 1) for (let k = 0; k < 4; k += 1) out[column * 4 + row] += a[k * 4 + row] * b[column * 4 + k];
  return out as unknown as Matrix4;
}

const translation = (x: number, y: number, z: number): Matrix4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
function axisRotation(x: number, y: number, z: number, radians: number): Matrix4 {
  const length = Math.hypot(x, y, z) || 1; const nx = x / length; const ny = y / length; const nz = z / length; const c = Math.cos(radians); const s = Math.sin(radians); const t = 1 - c;
  return [t * nx * nx + c, t * nx * ny + s * nz, t * nx * nz - s * ny, 0, t * nx * ny - s * nz, t * ny * ny + c, t * ny * nz + s * nx, 0, t * nx * nz + s * ny, t * ny * nz - s * nx, t * nz * nz + c, 0, 0, 0, 0, 1];
}
export function rotationAroundHinge(hinge: Hinge, degrees: number): Matrix4 {
  const sign = hinge.direction === 'valley' ? 1 : -1; const offsetZ = sign * Math.max(0, hinge.thicknessOffset || 0); const start = { ...hinge.axisStart, z: offsetZ };
  const rotation = axisRotation(hinge.axisEnd.x - start.x, hinge.axisEnd.y - start.y, 0, degrees * sign * Math.PI / 180);
  return multiply(translation(start.x, start.y, start.z), multiply(rotation, translation(-start.x, -start.y, -start.z)));
}
const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const smootherStep = (value: number) => { const t = clamp01(value); return t * t * t * (t * (t * 6 - 15) + 10); };
export function validTuckInsertion(hinge: Hinge, hinges: Hinge[]): boolean {
  if (!hinge.insertion) return true;
  const lid = hinges.find(h => h.id === hinge.insertion!.lidHingeId);
  return Boolean(lid && lid.childPanelId === hinge.parentPanelId && !lid.insertion && lid.direction === hinge.direction && lid.targetAngle === 90 && hinge.targetAngle === 90 && hinge.sequence < lid.sequence && Number.isFinite(hinge.insertion.preFoldAngle) && hinge.insertion.preFoldAngle >= 90 && hinge.insertion.preFoldAngle <= 150);
}
export function foldStageCount(definition: Pick<OpenPackDefinition, 'hinges'>): number { return Math.max(1, new Set(definition.hinges.map((hinge) => hinge.sequence)).size); }
export function hingeFoldProgress(definition: Pick<OpenPackDefinition, 'hinges' | 'foldState'>, hinge: Hinge, progress: number): number {
  const globalProgress = clamp01(progress); if (!definition.foldState.staged || globalProgress === 0 || globalProgress === 1) return globalProgress;
  const stages = [...new Set(definition.hinges.map((item) => item.sequence))].sort((a, b) => a - b); const stageIndex = Math.max(0, stages.indexOf(hinge.sequence));
  // A small overlap keeps adjacent operations fluid without letting bottom or
  // top closures race ahead of the erected body. Quintic easing removes the
  // visible jerk at the start and end of each authored production stage.
  const overlap = .12; const stageDuration = 1 / (1 + Math.max(0, stages.length - 1) * (1 - overlap)); const stageStart = stageIndex * stageDuration * (1 - overlap);
  return smootherStep((globalProgress - stageStart) / stageDuration);
}
export function evaluateFold(definition: OpenPackDefinition, progress = definition.foldState.progress): FoldEvaluation {
  const started = typeof performance === 'undefined' ? Date.now() : performance.now(); const transforms = new Map<string, Matrix4>(); const angles = new Map<string, number>(); const children = new Map<string, Hinge[]>();
  const degreesById = new Map(definition.hinges.map(h => [h.id, h.targetAngle * hingeFoldProgress(definition, h, progress)]));
  for(const hinge of definition.hinges)if(hinge.motionTrack&&definition.foldState.staged){
    if(!validMotionTrack(hinge))throw Error('Invalid fold motion track: '+hinge.id);
    const track=hinge.motionTrack,t=clamp01(progress),index=track.findIndex(k=>k.progress>=t);
    if(index<=0)degreesById.set(hinge.id,track[index<0?track.length-1:0].angle);
    else {const a=track[index-1],b=track[index],fraction=(t-a.progress)/(b.progress-a.progress),mix=hinge.motionInterpolation==='linear'?fraction:smootherStep(fraction);degreesById.set(hinge.id,a.angle+(b.angle-a.angle)*mix);}
  }
  for(const hinge of definition.hinges)if(hinge.neutralCoupling&&definition.foldState.staged){
    const angle=neutralCrashAngle(hinge.neutralCoupling,clamp01(progress));
    if(angle!==null)degreesById.set(hinge.id,angle);
  }
  for(const hinge of definition.hinges)if(hinge.octagonCoupling&&definition.foldState.staged){
    if(!validOctagonCoupling(hinge.octagonCoupling))throw Error('Invalid octagonal gusset coupling');
    const c=hinge.octagonCoupling;
    degreesById.set(hinge.id,octagonCornerAngles(clamp01(progress))[c.role]*c.mirror);
  }
  for (const hinge of definition.hinges) if (hinge.insertion && definition.foldState.staged) {
    const lid = definition.hinges.find(h => h.id === hinge.insertion!.lidHingeId);
    // Advanced edits can invalidate this authored linkage. Render the ordinary
    // hinge without crashing; validation blocks export of the invalid linkage.
    if (!lid || !validTuckInsertion(hinge, definition.hinges)) continue;
    const preBend = hinge.insertion.preFoldAngle * hingeFoldProgress(definition, hinge, progress);
    // The tongue must be pre-bent before the lid approaches the opposite wall.
    // Keeping the combined rotation at 180 degrees during the final approach
    // inserts it down the inside, instead of sweeping through the back wall.
    degreesById.set(hinge.id, Math.min(preBend, 180 - degreesById.get(lid.id)!));
  }
  for (const hinge of definition.hinges) children.set(hinge.parentPanelId, [...(children.get(hinge.parentPanelId) ?? []), hinge]);
  const visit = (panelId: string, parentTransform: Matrix4, trail: Set<string>) => {
    if (trail.has(panelId)) throw new Error(`Fold graph cycle at ${panelId}`); transforms.set(panelId, parentTransform); const nextTrail = new Set(trail).add(panelId);
    for (const hinge of children.get(panelId) ?? []) { const degrees = degreesById.get(hinge.id)!; angles.set(hinge.id, degrees * (hinge.direction === 'valley' ? 1 : -1)); visit(hinge.childPanelId, multiply(parentTransform, rotationAroundHinge(hinge, degrees)), nextTrail); }
  };
  visit(definition.foldState.rootPanelId, IDENTITY, new Set()); for (const panel of definition.panels) if (!transforms.has(panel.id)) transforms.set(panel.id, IDENTITY);
  const finished = typeof performance === 'undefined' ? Date.now() : performance.now(); return { transforms, angles, elapsedMs: finished - started };
}
export function validMotionTrack(hinge:Hinge){
 if(hinge.motionInterpolation!==undefined&&!['linear','smootherstep'].includes(hinge.motionInterpolation))return false;
 const track=hinge.motionTrack;if(!track)return true;
 return track.length>=2&&track.length<=256&&track[0].progress===0&&track[0].angle===0&&track.at(-1)!.progress===1&&track.at(-1)!.angle===hinge.targetAngle&&track.every((k,i)=>Number.isFinite(k.progress)&&Number.isFinite(k.angle)&&Math.abs(k.angle)<=360&&k.progress>=0&&k.progress<=1&&(i===0||k.progress>track[i-1].progress))&&!hinge.insertion;
}
export function transformPoint(matrix: Matrix4, point: Point3): Point3 { return { x: matrix[0] * point.x + matrix[4] * point.y + matrix[8] * point.z + matrix[12], y: matrix[1] * point.x + matrix[5] * point.y + matrix[9] * point.z + matrix[13], z: matrix[2] * point.x + matrix[6] * point.y + matrix[10] * point.z + matrix[14] }; }
export function panelFoldLayerOffset(definition: Pick<OpenPackDefinition, 'hinges' | 'material'>, panel: Panel): number {
  const thickness = Math.max(.01, definition.material.structural.thickness);
  const hinge = definition.hinges.find((item) => item.childPanelId === panel.id);
  // New slotted revisions encode stock clearance in real score positions and
  // the return seam. Applying the legacy display-only shim would detach them.
  if(hinge?.id.startsWith('hinge:core:')||hinge?.id.startsWith('hinge:slotted:')||hinge?.id.startsWith('hinge:scored-snap:')||hinge?.id.startsWith('hinge:preglued-octagon:'))return 0;
  if (panel.role === 'glue' || /^panel:tuck(?::|$)/.test(panel.id)) return -thickness * 1.15;
  if (panel.role !== 'flap') return 0;
  const family = hinge?.id.match(/^hinge:(top|bottom):/i)?.[1];
  if (!hinge || !family) return 0;
  const siblings = definition.hinges.filter((item) => item.id.startsWith(`hinge:${family}:`));
  const outerSequence = Math.max(...siblings.map((item) => item.sequence));
  return hinge.sequence < outerSequence ? -thickness * (outerSequence - hinge.sequence) : 0;
}
export function panelWorldVertices(panel: Panel, matrix: Matrix4, localZ = 0): Point3[] { return panel.polygon.map((item) => transformPoint(matrix, { x: item.x, y: item.y, z: localZ })); }
export function panelNormal(matrix: Matrix4): Point3 { const origin = transformPoint(matrix, { x: 0, y: 0, z: 0 }); const z = transformPoint(matrix, { x: 0, y: 0, z: 1 }); return { x: z.x - origin.x, y: z.y - origin.y, z: z.z - origin.z }; }
export function panelCentroid(panel: Panel, matrix: Matrix4, localZ = 0): Point3 { const vertices = panelRegions(panel).flatMap(region=>region.polygon.map(p=>transformPoint(matrix,{...p,z:localZ}))); return vertices.reduce((sum, item) => ({ x: sum.x + item.x / vertices.length, y: sum.y + item.y / vertices.length, z: sum.z + item.z / vertices.length }), { x: 0, y: 0, z: 0 }); }

export function normalizeOrbitY(value: number): number { return ((value + 180) % 360 + 360) % 360 - 180; }
export function normalizeCamera(camera: CameraState): CameraState {
  return { orbitX: Math.max(-90, Math.min(90, camera.orbitX)), orbitY: normalizeOrbitY(camera.orbitY), zoom: Math.max(.35, Math.min(3.5, camera.zoom)), panX: Number.isFinite(camera.panX) ? camera.panX : 0, panY: Number.isFinite(camera.panY) ? camera.panY : 0 };
}
export function rotateForCamera(point: Point3, camera: Pick<CameraState, 'orbitX' | 'orbitY'>): Point3 {
  const rx = camera.orbitX * Math.PI / 180; const ry = camera.orbitY * Math.PI / 180;
  const x = Math.cos(ry) * point.x + Math.sin(ry) * point.z; const z = -Math.sin(ry) * point.x + Math.cos(ry) * point.z;
  return { x, y: Math.cos(rx) * point.y - Math.sin(rx) * z, z: Math.sin(rx) * point.y + Math.cos(rx) * z };
}
// Only presentation is reoriented. Canonical fold matrices and cutting coordinates stay in mm.
export function presentationBaseRotation(category: OpenPackDefinition['category'], rootPanelId = 'panel:base'): number {
  if(rootPanelId==='panel:base:positive-z'&&category==='tray')return 90;
  return rootPanelId === 'panel:base' ? -90 : 0;
}
export function rotateForPresentation(point: Point3, category: OpenPackDefinition['category'], camera: Pick<CameraState, 'orbitX' | 'orbitY'>, rootPanelId = 'panel:base'): Point3 {
  const rotation=presentationBaseRotation(category,rootPanelId);
  const oriented = rotation===90?{x:point.x,y:-point.z,z:point.y}:rotation===-90?{x:point.x,y:point.z,z:-point.y}:point;
  return rotateForCamera(oriented,camera);
}
export function foldedSceneMetrics(definition: OpenPackDefinition, fold: FoldEvaluation, camera: Pick<CameraState, 'orbitX' | 'orbitY'>) {
  const vertices = definition.panels.flatMap((panel) => panelRegions(panel).flatMap(region=>region.polygon.map(p=>transformPoint(fold.transforms.get(panel.id)??IDENTITY,{...p,z:0}))));
  const minX = Math.min(...vertices.map((point) => point.x)); const maxX = Math.max(...vertices.map((point) => point.x)); const minY = Math.min(...vertices.map((point) => point.y)); const maxY = Math.max(...vertices.map((point) => point.y)); const minZ = Math.min(...vertices.map((point) => point.z)); const maxZ = Math.max(...vertices.map((point) => point.z));
  const center = { x: (minX + maxX) / 2, y: (minY + maxY) / 2, z: (minZ + maxZ) / 2 }; const projected = vertices.map((point) => rotateForPresentation({ x: point.x - center.x, y: point.y - center.y, z: point.z - center.z }, definition.category, camera,definition.foldState.rootPanelId));
  return { center, projectedWidth: Math.max(1, Math.max(...projected.map((point) => point.x)) - Math.min(...projected.map((point) => point.x))), projectedHeight: Math.max(1, Math.max(...projected.map((point) => point.y)) - Math.min(...projected.map((point) => point.y))), depth: Math.max(1, Math.max(...projected.map((point) => point.z)) - Math.min(...projected.map((point) => point.z))) };
}
