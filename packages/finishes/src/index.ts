import type { ArtworkPlacement, OpenPackDefinition, Panel, PrintFinishMask } from '../../packaging-format/src/index.ts';
import { activePrintFinishMasks, assertPrintFinishRenderingSupported, finishMaskPlacement } from '../../packaging-format/src/finishes.ts';
import { artworkForPanel, artworkFrame, artworkSide, artworkUvMapper } from '../../artwork/src/index.ts';
import { panelBounds } from '../../dieline/src/rsc.ts';

export type FinishSide = 'outside' | 'inside';
export type RasterImage = { width: number; height: number; data: Uint8Array | Uint8ClampedArray };
export type FinishSurfacePlan = { panel: Panel; side: FinishSide; masks: PrintFinishMask[]; width: number; height: number };
export type FinishSurface = { width: number; height: number; albedo: Uint8Array; physical: Uint8Array; coating: Uint8Array };
export const FINISH_RASTER_LIMITS = { pixelsPerMm: 4, maxDimension: 1024, maxScenePixels: 4 * 1024 * 1024, maxSurfaceLayers: 64, maxSceneSamples: 32 * 1024 * 1024 } as const;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const srgbToLinear = (x: number) => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
const decode = Float64Array.from({ length: 256 }, (_, i) => srgbToLinear(i / 255));
const encode = Uint8Array.from({ length: 4097 }, (_, i) => Math.round(255 * (i / 4096 <= .0031308 ? 12.92 * i / 4096 : 1.055 * (i / 4096) ** (1 / 2.4) - .055)));
const byte = (x: number) => Math.round(clamp(x) * 255);
const colorByte = (x: number) => encode[Math.round(clamp(x) * 4096)];

export function linearColor(hex: string): [number, number, number] {
  const value = /^#[0-9a-f]{3}$/i.test(hex) ? '#' + [...hex.slice(1)].map(x => x + x).join('') : hex;
  if (!/^#[0-9a-f]{6}$/i.test(value)) throw Error('Finish surface requires an RGB hex substrate color');
  return [decode[parseInt(value.slice(1, 3), 16)], decode[parseInt(value.slice(3, 5), 16)], decode[parseInt(value.slice(5, 7), 16)]];
}

export function validateRasterImage(image: RasterImage) {
  if (!Number.isSafeInteger(image.width) || !Number.isSafeInteger(image.height) || image.width < 1 || image.height < 1 || image.width * image.height > 16 * 1024 * 1024 || image.data.length !== image.width * image.height * 4) throw Error('Invalid or oversized finish image');
}

/** Bilinear premultiplied LINEAR RGB + alpha. v increases down the source image. */
export function sampleImage(image: RasterImage, u: number, v: number): [number, number, number, number] {
  if (!Number.isFinite(u) || !Number.isFinite(v) || u < 0 || u > 1 || v < 0 || v > 1) return [0, 0, 0, 0];
  const x = Math.max(0, Math.min(image.width - 1, u * image.width - .5)), y = Math.max(0, Math.min(image.height - 1, v * image.height - .5));
  const x0 = Math.floor(x), y0 = Math.floor(y), dx = x - x0, dy = y - y0;
  const result: [number, number, number, number] = [0, 0, 0, 0];
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const index = (Math.min(y0 + j, image.height - 1) * image.width + Math.min(x0 + i, image.width - 1)) * 4;
    const weight = (i ? dx : 1 - dx) * (j ? dy : 1 - dy), a = image.data[index + 3] / 255;
    for (let c = 0; c < 3; c++) result[c] += decode[image.data[index + c]] * a * weight;
    result[3] += a * weight;
  }
  return result;
}

export function maskCoverage(mask: PrintFinishMask, image: RasterImage, u: number, v: number) {
  // Inversion never paints outside the finite image frame.
  if (u < 0 || u > 1 || v < 0 || v > 1 || !Number.isFinite(u) || !Number.isFinite(v)) return 0;
  const [r, g, b, a] = sampleImage(image, u, v);
  const value = mask.channel === 'alpha' ? (mask.invert ? 1 - a : a) : (mask.invert ? a - (.2126 * r + .7152 * g + .0722 * b) : .2126 * r + .7152 * g + .0722 * b);
  return clamp(value) * mask.opacity * mask.parameters.strength;
}

export function assertFinishFrames(definition: OpenPackDefinition) {
  for (const mask of activePrintFinishMasks(definition)) {
    const frame = artworkFrame(definition, finishMaskPlacement(mask));
    if (![frame.x, frame.y, frame.width, frame.height, frame.centerX, frame.centerY, frame.angle].every(Number.isFinite) || frame.width <= 0 || frame.height <= 0) throw Error('Invalid physical frame for finish mask ' + mask.name);
  }
}

function touchesPanel(definition: OpenPackDefinition, placement: ArtworkPlacement, panel: Panel) {
  const f = artworkFrame(definition, placement), b = panelBounds(panel);
  const rx = (Math.abs(Math.cos(f.angle)) * f.width + Math.abs(Math.sin(f.angle)) * f.height) / 2;
  const ry = (Math.abs(Math.sin(f.angle)) * f.width + Math.abs(Math.cos(f.angle)) * f.height) / 2;
  return f.centerX + rx > b.minX && f.centerX - rx < b.minX + b.width && f.centerY + ry > b.minY && f.centerY - ry < b.minY + b.height;
}

export function finishMasksForPanel(definition: OpenPackDefinition, panel: Panel, side: FinishSide) {
  return activePrintFinishMasks(definition).filter(mask => mask.side === side && (panel.role !== 'glue' || mask.includeGlueFlaps) && (mask.coordinateSpace === 'sheet-mm' || mask.panelId === panel.id) && touchesPanel(definition, finishMaskPlacement(mask), panel));
}

const surfaceArtwork = (definition: OpenPackDefinition, plan: FinishSurfacePlan) => artworkForPanel(definition, plan.panel).filter(a => artworkSide(a) === plan.side && a.opacity > 0);

/** Bound CPU work too: a small texture with thousands of layers is not cheap. */
export function assertFinishWorkBudget(definition: OpenPackDefinition, plans: FinishSurfacePlan[]) {
  let samples = 0;
  for (const plan of plans) {
    const layers = surfaceArtwork(definition, plan).length + plan.masks.length;
    if (layers > FINISH_RASTER_LIMITS.maxSurfaceLayers) throw Error('Finish surface exceeds the 64-layer compositing budget');
    samples += plan.width * plan.height * (1 + layers);
  }
  if (samples > FINISH_RASTER_LIMITS.maxSceneSamples) throw Error('Finish scene exceeds the 32 M sample compositing budget; reduce layers or mask coverage');
}

/** Bound total GPU allocation as well as each texture. No mm data is rescaled. */
export function planFinishSurfaces(definition: OpenPackDefinition): FinishSurfacePlan[] {
  assertPrintFinishRenderingSupported(definition, 'solid');
  assertFinishFrames(definition);
  const plans: FinishSurfacePlan[] = [];
  for (const panel of definition.panels) for (const side of ['outside', 'inside'] as const) {
    const masks = finishMasksForPanel(definition, panel, side);
    if (!masks.length) continue;
    const b = panelBounds(panel), scale = Math.min(FINISH_RASTER_LIMITS.pixelsPerMm, FINISH_RASTER_LIMITS.maxDimension / Math.max(b.width, b.height));
    plans.push({ panel, side, masks, width: Math.max(1, Math.ceil(b.width * scale)), height: Math.max(1, Math.ceil(b.height * scale)) });
  }
  const total = plans.reduce((sum, p) => sum + p.width * p.height, 0);
  if (total > FINISH_RASTER_LIMITS.maxScenePixels) {
    const scale = Math.sqrt(FINISH_RASTER_LIMITS.maxScenePixels / total);
    for (const p of plans) { p.width = Math.max(1, Math.floor(p.width * scale)); p.height = Math.max(1, Math.floor(p.height * scale)); }
  }
  assertFinishWorkBudget(definition, plans);
  return plans;
}

/** All assets used by the composite must be readable; missing artwork also fails closed. */
export function finishSurfaceAssetUrls(definition: OpenPackDefinition, plans: FinishSurfacePlan[]) {
  const urls = new Set<string>();
  for (const mask of activePrintFinishMasks(definition)) {
    if (!mask.asset.previewUrl) throw Error('Finish mask asset URL is missing: ' + mask.name);
    urls.add(mask.asset.previewUrl);
  }
  for (const plan of plans) for (const art of definition.artwork) {
    if (art.hidden || art.opacity <= 0 || artworkSide(art) !== plan.side || !(art.coordinateSpace === 'sheet-mm' ? plan.panel.role !== 'glue' || art.includeGlueFlaps : art.panelId === plan.panel.id)) continue;
    if (!art.previewUrl) throw Error('Artwork asset URL is missing: ' + art.name);
    urls.add(art.previewUrl);
  }
  return [...urls];
}

function* finishSurfaceRows(definition: OpenPackDefinition, plan: FinishSurfacePlan, images: ReadonlyMap<string, RasterImage>): Generator<number, FinishSurface> {
  const getImage = (url: string | undefined) => { const image = url ? images.get(url) : undefined; if (!image) throw Error('Finish surface image is unavailable'); validateRasterImage(image); return image; };
  if (!Number.isSafeInteger(plan.width) || !Number.isSafeInteger(plan.height) || plan.width < 1 || plan.height < 1 || plan.width > 1024 || plan.height > 1024) throw Error('Invalid finish surface size');
  assertFinishWorkBudget(definition, [plan]);
  const artwork = surfaceArtwork(definition, plan).map(a => ({ item: a, uv: artworkUvMapper(definition, a), image: getImage(a.previewUrl) }));
  const masks = plan.masks.map(mask => {
    if (mask.kind !== 'foil' && mask.kind !== 'spot-uv') throw Error('Finish surface kind is not implemented');
    return { mask, uv: artworkUvMapper(definition, finishMaskPlacement(mask)), image: getImage(mask.asset.previewUrl), color: mask.kind === 'foil' ? linearColor(mask.parameters.color) : null };
  });
  const { width, height } = plan, length = width * height * 4;
  const albedo = new Uint8Array(length), physical = new Uint8Array(length), coating = new Uint8Array(length);
  const b = panelBounds(plan.panel), appearance = definition.material.appearance, base = linearColor(appearance.color);
  for (let y = 0; y < height; y++) {
   for (let x = 0; x < width; x++) {
    const point = { x: b.minX + (x + .5) / width * b.width, y: b.minY + (y + .5) / height * b.height };
    const rgb = [...base]; let roughness = appearance.roughness, metalness = appearance.metalness, coat = 0, coatRoughness = 0;
    for (const a of artwork) {
      const uv = a.uv(point), pixel = sampleImage(a.image, uv.u, uv.v), opacity = clamp(a.item.opacity);
      for (let c = 0; c < 3; c++) rgb[c] = pixel[c] * opacity + rgb[c] * (1 - pixel[3] * opacity);
    }
    // OPD array order is bottom to top. Foil covers prior ink/coating; later UV coats foil.
    for (const layer of masks) {
      const { mask } = layer, uv = layer.uv(point), coverage = maskCoverage(mask, layer.image, uv.u, uv.v);
      if (mask.kind === 'foil') {
        for (let c = 0; c < 3; c++) rgb[c] += (layer.color![c] - rgb[c]) * coverage;
        roughness += (mask.parameters.roughness - roughness) * coverage;
        metalness += (mask.parameters.metalness - metalness) * coverage;
        coat *= 1 - coverage;
      } else {
        const next = coat * (1 - coverage) + coverage;
        coatRoughness = next ? (coat * coatRoughness * (1 - coverage) + mask.parameters.roughness * coverage) / next : 0;
        coat = next;
      }
    }
    // DataTexture row zero is the bottom. Shape geometry UVs use v = 1 - sheetY.
    const index = ((height - 1 - y) * width + x) * 4;
    albedo.set([colorByte(rgb[0]), colorByte(rgb[1]), colorByte(rgb[2]), 255], index);
    physical.set([255, byte(roughness), byte(metalness), 255], index);
    coating.set([byte(coat), byte(coatRoughness), 0, 255], index);
   }
   yield width * (1 + artwork.length + masks.length);
  }
  return { width, height, albedo, physical, coating };
}

/** Synchronous reference path for deterministic CPU tests and offline callers. */
export function bakeFinishSurface(definition: OpenPackDefinition, plan: FinishSurfacePlan, images: ReadonlyMap<string, RasterImage>): FinishSurface {
  const rows = finishSurfaceRows(definition, plan, images);
  let row = rows.next();
  while (!row.done) row = rows.next();
  return row.value;
}

/** Identical compositor, but yields within a panel so input and abort can run. */
export async function bakeFinishSurfaceAsync(definition: OpenPackDefinition, plan: FinishSurfacePlan, images: ReadonlyMap<string, RasterImage>, signal: AbortSignal): Promise<FinishSurface> {
  const rows = finishSurfaceRows(definition, plan, images);
  let samples = 0, started = performance.now();
  try {
    for (;;) {
      if (signal.aborted) throw Error('Finish rendering cancelled');
      const row = rows.next();
      if (row.done) return row.value;
      samples += row.value;
      if (samples >= 32768 || performance.now() - started >= 8) {
        await new Promise<void>(resolve => setTimeout(resolve, 0));
        samples = 0; started = performance.now();
      }
    }
  } finally { rows.return(undefined as never); }
}
