import type { ArtworkPlacement, OpenPackDefinition, Panel } from '../../packaging-format/src/index.ts';
import { definitionBounds, panelBounds } from '../../dieline/src/rsc.ts';

export const isSheetArtwork = (item: ArtworkPlacement) => item.coordinateSpace === 'sheet-mm';
export const artworkSide = (item: ArtworkPlacement) => item.side ?? 'outside';
export const artworkFaceSign = (item: ArtworkPlacement) => artworkSide(item) === 'inside' ? -1 : 1;

/** One physical image frame in the canonical flat blank. No per-panel re-fitting. */
export function artworkFrame(definition: OpenPackDefinition, item: ArtworkPlacement) {
  const panel = definition.panels.find(p => p.id === item.panelId);
  if (!isSheetArtwork(item) && !panel) throw Error('Artwork anchor panel is missing');
  const box = isSheetArtwork(item) ? definitionBounds(definition) : panelBounds(panel!);
  const width = item.width * item.scale, height = item.height * item.scale;
  const x = box.minX + item.x + (isSheetArtwork(item) ? 0 : (box.width - width) / 2);
  const y = box.minY + item.y + (isSheetArtwork(item) ? 0 : (box.height - height) / 2);
  return { box, x, y, width, height, centerX: x + width / 2, centerY: y + height / 2, angle: item.rotation * Math.PI / 180, mirrorX: artworkSide(item) === 'inside' };
}

export function artworkPanels(definition: OpenPackDefinition, item: ArtworkPlacement): Panel[] {
  return definition.panels.filter(panel => isSheetArtwork(item) ? panel.role !== 'glue' || item.includeGlueFlaps === true : panel.id === item.panelId);
}

export function artworkForPanel(definition: OpenPackDefinition, panel: Panel) {
  return definition.artwork.filter(item => !item.hidden && !!item.previewUrl && (isSheetArtwork(item) ? panel.role !== 'glue' || item.includeGlueFlaps === true : item.panelId === panel.id));
}

/** Source image coordinates: u right, v down. Identical at a shared crease on every panel. */
export function artworkUv(definition: OpenPackDefinition, item: ArtworkPlacement, point: { x: number; y: number }) {
  return artworkUvMapper(definition, item)(point);
}

/** Cache the physical frame for raster work; exactly the same transform as artworkUv. */
export function artworkUvMapper(definition: OpenPackDefinition, item: ArtworkPlacement) {
  const f = artworkFrame(definition, item), cos = Math.cos(f.angle), sin = Math.sin(f.angle);
  return (point: { x: number; y: number }) => {
    const dx = point.x - f.centerX, dy = point.y - f.centerY;
    const u = (dx * cos + dy * sin) / f.width + .5;
    return { u: f.mirrorX ? 1 - u : u, v: (-dx * sin + dy * cos) / f.height + .5 };
  };
}

export function artworkImagePoint(definition: OpenPackDefinition, item: ArtworkPlacement, u: number, v: number) {
  const f = artworkFrame(definition, item), x = ((f.mirrorX ? 1 - u : u) - .5) * f.width, y = (v - .5) * f.height;
  return { x: f.centerX + x * Math.cos(f.angle) - y * Math.sin(f.angle), y: f.centerY + x * Math.sin(f.angle) + y * Math.cos(f.angle) };
}

export function artworkSvgTransform(definition: OpenPackDefinition, item: ArtworkPlacement) {
  const f = artworkFrame(definition, item);
  return `rotate(${item.rotation} ${f.centerX} ${f.centerY})${f.mirrorX ? ` translate(${2 * f.centerX} 0) scale(-1 1)` : ''}`;
}

/** Switch placement models without jumping or changing physical size. */
export function artworkInSpace(definition: OpenPackDefinition, item: ArtworkPlacement, space: 'panel-local' | 'sheet-mm'): ArtworkPlacement {
  const f = artworkFrame(definition, item);
  const panel = definition.panels.find(p => p.id === item.panelId) ?? definition.panels.find(p => p.role === 'body')!;
  const b = space === 'sheet-mm' ? definitionBounds(definition) : panelBounds(panel);
  return { ...item, panelId: panel.id, coordinateSpace: space, resizeBehavior: 'physical-size', x: space === 'sheet-mm' ? f.x - b.minX : f.centerX - b.minX - b.width / 2, y: space === 'sheet-mm' ? f.y - b.minY : f.centerY - b.minY - b.height / 2 };
}

export function fitArtworkToSheet(definition: OpenPackDefinition, item: ArtworkPlacement): ArtworkPlacement {
  const b = definitionBounds(definition), ratio = Math.min(b.width / item.width, b.height / item.height);
  const width = item.width * ratio, height = item.height * ratio;
  return { ...item, coordinateSpace: 'sheet-mm', resizeBehavior: 'physical-size', x: (b.width - width) / 2, y: (b.height - height) / 2, width, height, scale: 1, rotation: 0 };
}

export function artworkScalePatch(item: ArtworkPlacement, scale: number): Partial<ArtworkPlacement> {
  return isSheetArtwork(item) ? { scale, x: item.x + item.width * (item.scale - scale) / 2, y: item.y + item.height * (item.scale - scale) / 2 } : { scale };
}
