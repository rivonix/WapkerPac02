import type { ArtworkPlacement, OpenPackDefinition } from './index.ts';

type MaskBase = {
  version: 1;
  id: string;
  name: string;
  asset: { objectKey?: string; previewUrl?: string; mimeType?: string; sha256?: string };
  side: 'outside' | 'inside';
  coordinateSpace: 'panel-local' | 'sheet-mm';
  panelId?: string;
  transform: Pick<ArtworkPlacement, 'x' | 'y' | 'width' | 'height' | 'scale' | 'rotation'>;
  resizeBehavior: 'physical-size';
  includeGlueFlaps: boolean;
  /** White/alpha 1 applies the finish, black/alpha 0 leaves the substrate unchanged. */
  channel: 'luminance' | 'alpha';
  invert: boolean;
  opacity: number;
  hidden: boolean;
};

/** Versioned appearance-only contract; Solid 3D supports Spot UV/Foil surfaces. */
export type PrintFinishMask = MaskBase & (
  | { kind: 'spot-uv'; parameters: { strength: number; roughness: number } }
  | { kind: 'foil'; parameters: { strength: number; color: string; roughness: number; metalness: number } }
  | { kind: 'emboss' | 'deboss'; parameters: { strength: number; reliefMm: number; mode: 'shading-only' } }
);

const record = (value: unknown, label: string): Record<string, unknown> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid finish mask ' + label);
  return value as Record<string, unknown>;
};
const number = (value: unknown, label: string, min = -Infinity, max = Infinity) => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw Error('Invalid finish mask ' + label);
  return value;
};
const text = (value: unknown, label: string) => {
  if (typeof value !== 'string' || !value.trim()) throw Error('Invalid finish mask ' + label);
  return value;
};

export function normalizePrintFinishMasks(value: unknown): PrintFinishMask[] | undefined {
  if (value === undefined) return undefined; // Old OPD files stay unchanged.
  if (!Array.isArray(value)) throw Error('Finish masks must be an array');
  const ids = new Set<string>();
  return value.map((input) => {
    const m = record(input, 'record'), a = record(m.asset, 'asset'), t = record(m.transform, 'transform'), p = record(m.parameters, 'parameters');
    if (m.version !== 1) throw Error('Unsupported finish mask version');
    const id = text(m.id, 'id'); if (ids.has(id)) throw Error('Duplicate finish mask id'); ids.add(id);
    if (m.side !== 'outside' && m.side !== 'inside') throw Error('Invalid finish mask side');
    if (m.coordinateSpace !== 'panel-local' && m.coordinateSpace !== 'sheet-mm') throw Error('Invalid finish mask coordinate space');
    if (m.resizeBehavior !== 'physical-size') throw Error('Unsupported finish mask resize behavior');
    if (m.channel !== 'alpha' && m.channel !== 'luminance') throw Error('Invalid finish mask channel');
    for (const key of ['hidden', 'includeGlueFlaps', 'invert'] as const) if (typeof m[key] !== 'boolean') throw Error('Invalid finish mask ' + key);
    if (m.coordinateSpace === 'panel-local') text(m.panelId, 'anchor panel');
    if (m.panelId !== undefined) text(m.panelId, 'anchor panel');
    if (a.objectKey !== undefined) text(a.objectKey, 'asset key');
    if (a.previewUrl !== undefined) text(a.previewUrl, 'asset URL');
    if (!a.objectKey && !a.previewUrl) throw Error('Finish mask asset is missing');
    if (a.mimeType !== undefined && !['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'].includes(a.mimeType as string)) throw Error('Unsupported finish mask asset type');
    if (a.sha256 !== undefined && (typeof a.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(a.sha256))) throw Error('Invalid finish mask asset hash');
    const transform = { x: number(t.x, 'x'), y: number(t.y, 'y'), width: number(t.width, 'width', Number.MIN_VALUE), height: number(t.height, 'height', Number.MIN_VALUE), scale: number(t.scale, 'scale', Number.MIN_VALUE), rotation: number(t.rotation, 'rotation') };
    for (const size of [transform.width * transform.scale, transform.height * transform.scale]) {
      if (!Number.isFinite(size) || size <= 0) throw Error('Invalid finish mask physical size');
    }
    const base: MaskBase = { version: 1, id, name: text(m.name, 'name'), asset: { ...a } as MaskBase['asset'], side: m.side, coordinateSpace: m.coordinateSpace, ...(m.panelId === undefined ? {} : { panelId: m.panelId as string }), transform, resizeBehavior: 'physical-size', includeGlueFlaps: m.includeGlueFlaps as boolean, channel: m.channel, invert: m.invert as boolean, opacity: number(m.opacity, 'opacity', 0, 1), hidden: m.hidden as boolean };
    const strength = number(p.strength, 'strength', 0, 1);
    if (m.kind === 'spot-uv') return { ...base, kind: m.kind, parameters: { strength, roughness: number(p.roughness, 'roughness', 0, 1) } };
    if (m.kind === 'foil') {
      const color = text(p.color, 'foil color'); if (!/^#[a-f0-9]{6}$/i.test(color)) throw Error('Invalid finish mask foil color');
      return { ...base, kind: m.kind, parameters: { strength, color, roughness: number(p.roughness, 'roughness', 0, 1), metalness: number(p.metalness, 'metalness', 0, 1) } };
    }
    if (m.kind === 'emboss' || m.kind === 'deboss') {
      if (p.mode !== 'shading-only') throw Error('Finish mask geometry displacement is not supported');
      return { ...base, kind: m.kind, parameters: { strength, reliefMm: number(p.reliefMm, 'relief', 0, 5), mode: 'shading-only' } };
    }
    throw Error('Unsupported finish mask kind');
  });
}

/** Same mapping as artwork; deliberately separate from structural material/thickness. */
export function finishMaskPlacement(mask: PrintFinishMask): ArtworkPlacement {
  return { id: mask.id, name: mask.name, ...mask.asset, ...mask.transform, panelId: mask.panelId ?? '', coordinateSpace: mask.coordinateSpace, side: mask.side, resizeBehavior: mask.resizeBehavior, includeGlueFlaps: mask.includeGlueFlaps, opacity: mask.opacity, hidden: mask.hidden, locked: true };
}

export function activePrintFinishMasks(definition: OpenPackDefinition) {
  return (definition.finishMasks ?? []).filter(mask => !mask.hidden && mask.opacity > 0 && mask.parameters.strength > 0);
}

export type PrintFinishRenderTarget = 'solid' | 'basic' | 'glb' | 'svg-proof' | 'unsupported';

/** Target-specific, fail closed. Capability is separate from asset readiness. */
export function printFinishRenderingIssue(definition: OpenPackDefinition, target: PrintFinishRenderTarget = 'unsupported'): string | null {
  const masks = activePrintFinishMasks(definition);
  if (!masks.length) return null;
  if (target === 'solid' && masks.every(m => m.kind === 'spot-uv' || m.kind === 'foil')) return null;
  return `Print-finish rendering is not implemented for ${target === 'solid' ? 'emboss/deboss' : target}. Solid 3D supports Spot UV/Foil only. Hide unsupported masks for a base proof, or save OPD to retain them. No finish separations or relief geometry are produced.`;
}

export function assertPrintFinishRenderingSupported(definition: OpenPackDefinition, target: PrintFinishRenderTarget = 'unsupported') {
  const issue = printFinishRenderingIssue(definition, target);
  if (issue) throw Error(issue);
}
