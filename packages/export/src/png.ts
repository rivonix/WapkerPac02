import { artworkForPanel,artworkImagePoint,artworkFaceSign } from '../../artwork/src/index.ts';
import { evaluateFold, foldedSceneMetrics, panelNormal, panelWorldVertices, rotateForPresentation, transformPoint, type FoldEvaluation } from '../../folding/src';
import type { OpenPackDefinition, Point3 } from '../../packaging-format/src';
import {panelContours} from '../../packaging-format/src/index.ts';
import {normalizeStudio,STUDIO_BACKGROUNDS} from '../../packaging-format/src/studio.ts';
import {assertRasterSize} from './raster-size.ts';
import {assertPrintFinishRenderingSupported} from '../../packaging-format/src/finishes.ts';

type Projected = { x: number; y: number; depth: number };
const cameraProjector = (definition: OpenPackDefinition, fold: FoldEvaluation) => {
  const metrics = foldedSceneMetrics(definition, fold, definition.viewState.camera);
  return (point: Point3): Projected => { const projected = rotateForPresentation({ x: point.x - metrics.center.x, y: point.y - metrics.center.y, z: point.z - metrics.center.z }, definition.category, definition.viewState.camera,definition.foldState.rootPanelId); return { x: projected.x, y: projected.y, depth: projected.z }; };
};
const hex = (value: string) => { const clean = value.replace('#',''); const normalized = clean.length === 3 ? clean.split('').map((item) => item + item).join('') : clean.padEnd(6,'0'); return { r: parseInt(normalized.slice(0,2),16), g: parseInt(normalized.slice(2,4),16), b: parseInt(normalized.slice(4,6),16) }; };
const loadImage = (url: string) => new Promise<HTMLImageElement>((resolve, reject) => { const image = new Image(); image.crossOrigin = 'anonymous'; image.onload = () => resolve(image); image.onerror = reject; image.src = url; });

export async function exportPngMockup(definition: OpenPackDefinition, size = 2048,format:'png'|'jpg'='png') {
  if(document.querySelector('.folding-viewport[data-explode]:not([data-explode="0"])'))throw Error('กลับระยะแยกชิ้นเป็น 0 mm ก่อนส่งออกภาพหรือวิดีโอ');
  if(![2048,4096,8192].includes(size))throw Error('Choose 2K, 4K or 8K');const mimeType=format==='jpg'?'image/jpeg':'image/png';
  const solidCanvas=document.querySelector<HTMLCanvasElement>('[data-testid="mesh-canvas"]');
  assertPrintFinishRenderingSupported(definition,solidCanvas?'solid':'basic');
  if(solidCanvas){
    const blob=await new Promise<Blob>((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Image renderer timed out')),30000);solidCanvas.dispatchEvent(new CustomEvent('openpack:capture',{detail:{size,mimeType,resolve:(b:Blob)=>{clearTimeout(timer);resolve(b);},reject:(e:Error)=>{clearTimeout(timer);reject(e);}}}));});
    await assertRasterSize(blob,size);const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='wapkerpac-solid-'+size+'.'+format;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
  }
  const fold = evaluateFold(definition); const project = cameraProjector(definition, fold); const polygons = definition.panels.map((panel) => ({ panel, matrix: fold.transforms.get(panel.id)!, projected: panelWorldVertices(panel, fold.transforms.get(panel.id)!).map(project) }));
  const all = polygons.flatMap((item) => item.projected); const minX = Math.min(...all.map((item) => item.x)); const maxX = Math.max(...all.map((item) => item.x)); const minY = Math.min(...all.map((item) => item.y)); const maxY = Math.max(...all.map((item) => item.y)); const scale = Math.min(size * 0.78 / Math.max(maxX - minX, 1), size * 0.78 / Math.max(maxY - minY, 1)); const screen = (point: Projected) => ({ x: size / 2 + (point.x - (minX + maxX) / 2) * scale, y: size / 2 + (point.y - (minY + maxY) / 2) * scale });
  const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size; const context = canvas.getContext('2d'); if (!context) throw new Error('Canvas export is unavailable');
  const studio=normalizeStudio(definition.viewState.studio);context.fillStyle=STUDIO_BACKGROUNDS[studio.background];context.fillRect(0,0,size,size);if(studio.shadows){context.save();context.translate(size/2,size*.72);context.scale(1,.24);context.fillStyle='#1a2c441b';context.beginPath();context.ellipse(0,0,size*.28,size*.28,0,0,Math.PI*2);context.fill();context.restore();}
  const base = hex(definition.material.appearance.color); const ordered = [...polygons].sort((a,b) => a.projected.reduce((sum,item)=>sum+item.depth,0)/a.projected.length - b.projected.reduce((sum,item)=>sum+item.depth,0)/b.projected.length);
  for (const item of ordered) {
    const path = new Path2D();for(const contour of panelContours(item.panel)){contour.map(p=>screen(project(transformPoint(item.matrix,{...p,z:0})))).forEach((point,index) => index ? path.lineTo(point.x,point.y) : path.moveTo(point.x,point.y));path.closePath();}const normal = rotateForPresentation(panelNormal(item.matrix),definition.category,definition.viewState.camera,definition.foldState.rootPanelId); const shade = Math.max(.55,Math.min(1.16,.84 + Math.abs(normal.z)*.18 - normal.x*.05)); context.fillStyle = `rgb(${Math.round(base.r*shade)} ${Math.round(base.g*shade)} ${Math.round(base.b*shade)})`; context.fill(path,'evenodd'); context.strokeStyle = '#695c4a'; context.lineWidth = Math.max(1.5,size/900); context.stroke(path);
    for (const artwork of artworkForPanel(definition,item.panel)) {
      if(normal.z*artworkFaceSign(artwork)<=0)continue;
      try { const image = await loadImage(artwork.previewUrl!); const local = [[0,0],[1,0],[0,1]].map(([u,v])=>({...artworkImagePoint(definition,artwork,u,v),z:0})); const corners = local.map((point) => screen(project(transformPoint(item.matrix,point)))); context.save(); context.clip(path,'evenodd'); context.globalAlpha = artwork.opacity; context.transform((corners[1].x-corners[0].x)/image.naturalWidth,(corners[1].y-corners[0].y)/image.naturalWidth,(corners[2].x-corners[0].x)/image.naturalHeight,(corners[2].y-corners[0].y)/image.naturalHeight,corners[0].x,corners[0].y); context.drawImage(image,0,0); context.restore(); } catch { throw Error('Artwork could not be loaded for the presentation export'); }
    }
  }
  const blob = await new Promise<Blob>((resolve,reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Image encoding failed')),mimeType,.95)); await assertRasterSize(blob,size); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `wapkerpac-${size}.${format}`; link.click(); window.setTimeout(() => URL.revokeObjectURL(url),1000);
}
export async function exportTurntable(definition: OpenPackDefinition){
  if(document.querySelector('.folding-viewport[data-explode]:not([data-explode="0"])'))throw Error('กลับระยะแยกชิ้นเป็น 0 mm ก่อนส่งออกภาพหรือวิดีโอ');
 assertPrintFinishRenderingSupported(definition,'solid');
 const canvas=document.querySelector<HTMLCanvasElement>('[data-testid="mesh-canvas"]');if(!canvas)throw Error('เปิด Solid 3D ก่อนบันทึกวิดีโอ');
 const blob=await new Promise<Blob>((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Video renderer timed out')),45000);canvas.dispatchEvent(new CustomEvent('openpack:turntable',{detail:{resolve:(b:Blob)=>{clearTimeout(timer);resolve(b);},reject:(e:Error)=>{clearTimeout(timer);reject(e);}}}));});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='wapkerpac-turntable.'+(blob.type.startsWith('video/mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
