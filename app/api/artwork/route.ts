import { env } from '@/app/lib/local-runtime';

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']);

function signatureMatches(bytes: Uint8Array, mime: string) {
  if (mime === 'image/png') return bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (mime === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === 'image/webp') return bytes.length >= 12 && new TextDecoder().decode(bytes.slice(0, 4)) === 'RIFF' && new TextDecoder().decode(bytes.slice(8, 12)) === 'WEBP';
  if (mime === 'image/svg+xml') {
    const text = new TextDecoder().decode(bytes).trim();
    if (!/^<\?xml[^>]*>\s*/i.test(text) && !/^<svg\b/i.test(text)) return false;
    const svg = text.replace(/^<\?xml[^>]*>\s*/i, '');
    return /^<svg\b/i.test(svg) && !/<script\b|<foreignObject\b|\bon\w+\s*=|javascript:|(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/)/i.test(svg);
  }
  return false;
}

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File) || !ALLOWED.has(file.type) || file.size < 1 || file.size > MAX_BYTES) return Response.json({ error: 'Use a PNG, JPEG, WebP, or safe SVG image up to 10 MB' }, { status: 400 });
  const data = new Uint8Array(await file.arrayBuffer());
  if (!signatureMatches(data, file.type)) return Response.json({ error: 'The file signature does not match its image type' }, { status: 400 });
  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : file.type === 'image/svg+xml' ? 'svg' : 'jpg';
  const key = `artwork/${crypto.randomUUID()}.${extension}`;
  await env.FILES.put(key, data, { httpMetadata: { contentType: file.type, cacheControl: 'public, max-age=31536000, immutable' }, customMetadata: { originalName: file.name.slice(0, 180) } });
  return Response.json({ key, url: `/api/artwork?key=${encodeURIComponent(key)}`, name: file.name });
}

export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get('key');
  if (!key || !/^artwork\/[0-9a-f-]+\.(png|jpg|webp|svg)$/.test(key)) return new Response('Invalid key', { status: 400 });
  const object = await env.FILES.get(key);
  if (!object) return new Response('Not found', { status: 404 });
  const headers = new Headers(); object.writeHttpMetadata(headers); headers.set('etag', object.httpEtag); headers.set('x-content-type-options', 'nosniff');
  if (key.endsWith('.svg')) headers.set('content-security-policy', "default-src 'none'; style-src 'unsafe-inline'; img-src data:");
  return new Response(object.body, { headers });
}
