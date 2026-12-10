import type { OpenPackDefinition, PrintFinishMask } from '../../packaging-format/src/index.ts';
import { finishMaskPlacement, normalizePrintFinishMasks } from '../../packaging-format/src/finishes.ts';
import { artworkInSpace, fitArtworkToSheet } from '../../artwork/src/index.ts';
import { panelBounds } from '../../dieline/src/rsc.ts';

export type SurfaceFinishKind = 'spot-uv' | 'foil';

/** Authoring shares the render frame, never changes the structural blank. */
export function createSurfaceFinish(definition: OpenPackDefinition, input: {
  id: string; name: string; asset: PrintFinishMask['asset']; kind: SurfaceFinishKind;
  pixelWidth: number; pixelHeight: number; side: PrintFinishMask['side']; panelId?: string;
}): PrintFinishMask {
  if (![input.pixelWidth, input.pixelHeight].every(n => Number.isFinite(n) && n > 0)) throw Error('Invalid mask image dimensions');
  const panel = definition.panels.find(p => p.id === input.panelId) ?? definition.panels.find(p => p.role === 'body') ?? definition.panels[0];
  if (!panel) throw Error('No panel available for this mask');
  const b = panelBounds(panel), ratio = Math.min(b.width * .8 / input.pixelWidth, b.height * .8 / input.pixelHeight);
  const base = { version: 1 as const, id: input.id, name: input.name, asset: input.asset,
    side: input.side, coordinateSpace: 'panel-local' as const, panelId: panel.id,
    transform: { x: 0, y: 0, width: input.pixelWidth * ratio, height: input.pixelHeight * ratio, scale: 1, rotation: 0 },
    resizeBehavior: 'physical-size' as const, includeGlueFlaps: false, channel: 'luminance' as const, invert: false, opacity: 1, hidden: false };
  const mask: PrintFinishMask = input.kind === 'foil'
    ? { ...base, kind: 'foil', parameters: { strength: 1, color: '#d7ab56', roughness: .2, metalness: 1 } }
    : { ...base, kind: 'spot-uv', parameters: { strength: 1, roughness: .1 } };
  return normalizePrintFinishMasks([mask])![0];
}

export function finishInSpace(definition: OpenPackDefinition, mask: PrintFinishMask, space: PrintFinishMask['coordinateSpace']): PrintFinishMask {
  const p = artworkInSpace(definition, finishMaskPlacement(mask), space);
  return { ...mask, coordinateSpace: space, panelId: p.panelId, transform: { ...mask.transform, x: p.x, y: p.y } };
}

export function fitFinishToSheet(definition: OpenPackDefinition, mask: PrintFinishMask): PrintFinishMask {
  const p = fitArtworkToSheet(definition, finishMaskPlacement(mask));
  return { ...mask, coordinateSpace: 'sheet-mm', transform: { x: p.x, y: p.y, width: p.width, height: p.height, scale: p.scale, rotation: p.rotation } };
}

export function reorderFinish(masks: PrintFinishMask[], id: string, direction: -1 | 1): PrintFinishMask[] {
  const from = masks.findIndex(m => m.id === id), to = from + direction;
  if (from < 0 || to < 0 || to >= masks.length) return masks;
  const next = [...masks]; [next[from], next[to]] = [next[to], next[from]]; return next;
}
