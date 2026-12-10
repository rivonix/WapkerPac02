import { validateRasterImage, type RasterImage } from './index.ts';

/** CORS-readable pixels, with post-decode raster budgets. Caller owns cancellation. */
export async function loadFinishImages(urls: string[], signal: AbortSignal): Promise<Map<string, RasterImage>> {
  const images = new Map<string, RasterImage>(), deadline = Date.now() + 15000; let pixels = 0;
  // Sequential requests avoid a burst. These are retained-raster limits, NOT a
  // browser peak-decode memory bound: natural dimensions are known after load.
  for (const url of new Set(urls)) {
    if (signal.aborted) throw Error('Finish rendering cancelled');
    if (Date.now() >= deadline) throw Error('Finish asset load timed out');
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image(); img.crossOrigin = 'anonymous';
      const cleanup = () => { clearTimeout(timer); signal.removeEventListener('abort', abort); img.onload = null; img.onerror = null; };
      const fail = (message: string) => { cleanup(); img.src = ''; reject(Error(message)); };
      const abort = () => fail('Finish rendering cancelled');
      const timer = setTimeout(() => fail('Finish asset load timed out'), Math.max(1, deadline - Date.now()));
      signal.addEventListener('abort', abort, { once: true });
      img.onload = () => { cleanup(); resolve(img); };
      img.onerror = () => fail('Finish/artwork asset could not be loaded');
      img.src = url;
    });
    let canvas: HTMLCanvasElement | undefined;
    try {
    if (signal.aborted) throw Error('Finish rendering cancelled');
    const count = image.naturalWidth * image.naturalHeight;
    pixels += count;
    if (!count || count > 16 * 1024 * 1024 || pixels > 32 * 1024 * 1024) throw Error('Finish assets exceed the decoded image budget (16 MP/image, 32 MP/scene)');
    canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw Error('Finish surface canvas is unavailable');
    try {
      context.drawImage(image, 0, 0);
      const raster = { width: canvas.width, height: canvas.height, data: context.getImageData(0, 0, canvas.width, canvas.height).data };
      validateRasterImage(raster); images.set(url, raster);
    } catch { throw Error('Finish/artwork pixels are unreadable; check the file and CORS policy'); }
    } finally { if (canvas) canvas.width = canvas.height = 1; image.src = ''; }
  }
  return images;
}
