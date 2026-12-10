import type { OpenPackDefinition } from '../../packaging-format/src/index.ts';
import { artworkSide } from '../../artwork/src/index.ts';
import { serializeSvg } from './svg.ts';
import { assertPrintFinishRenderingSupported } from '../../packaging-format/src/finishes.ts';

/** RGB visual proof with embedded image assets; NOT press-ready separations or a cutting export. */
export async function serializeEmbeddedArtworkProof(definition: OpenPackDefinition, side: 'outside'|'inside' = 'outside') {
  assertPrintFinishRenderingSupported(definition,'svg-proof');
  const cache = new Map<string, Promise<string>>();
  const embed = (url: string) => {
    if (!cache.has(url)) cache.set(url, (async () => {
      const response = await fetch(url); if (!response.ok) throw Error('Artwork asset could not be loaded for the proof');
      const blob = await response.blob();
      return new Promise<string>((resolve,reject) => { const reader = new FileReader(); reader.onload=()=>resolve(String(reader.result)); reader.onerror=()=>reject(Error('Artwork embedding failed')); reader.readAsDataURL(blob); });
    })());
    return cache.get(url)!;
  };
  const artwork = await Promise.all(definition.artwork.filter(item=>!item.hidden&&item.previewUrl&&artworkSide(item)===side).map(async item=>({...item,previewUrl:await embed(item.previewUrl!)})));
  return serializeSvg({...definition,artwork},side).replace('<metadata>', '<metadata>RGB artwork proof only; no color separations or physical qualification. ');
}

export async function exportArtworkProof(definition: OpenPackDefinition, side: 'outside'|'inside') {
  const content = await serializeEmbeddedArtworkProof(definition,side);
  const url = URL.createObjectURL(new Blob([content],{type:'image/svg+xml'})),link=document.createElement('a');
  link.href=url;link.download=`wapkerpac-artwork-${side}-proof.svg`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
