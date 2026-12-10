import * as THREE from 'three';
import {panelShapes} from '../../geometry/src/panel-shape.ts';
import {evaluateFold,panelFoldLayerOffset} from '../../folding/src/index.ts';
import {panelBounds} from '../../dieline/src/rsc.ts';
import type {OpenPackDefinition} from '../../packaging-format/src';
import {artworkForPanel,artworkFrame,artworkSide} from '../../artwork/src/index.ts';
import {artworkSurfaceGeometry} from '../../artwork/src/three.ts';
import {assertPrintFinishRenderingSupported} from '../../packaging-format/src/finishes.ts';
export async function buildExportScene(definition:OpenPackDefinition,includeArtwork=true){
 if(includeArtwork)assertPrintFinishRenderingSupported(definition,'glb');
 const scene=new THREE.Scene(),root=new THREE.Group();root.name='WapkerPac_mm_to_m';root.scale.set(.001,-.001,-.001);root.userData={units:'mm',glTFUnits:'meters',templateId:definition.metadata.templateId,parameters:definition.parameters,foldState:definition.foldState};scene.add(root);
 if(definition.panels.some(p=>p.id==='panel:base'))root.rotation.x=-Math.PI/2;
 const fold=evaluateFold(definition),textures:THREE.Texture[]=[];
 for(const panel of definition.panels){
  const shape=panelShapes(panel);
  const t=definition.material.structural.thickness,offset=panelFoldLayerOffset(definition,panel)*definition.foldState.progress;
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,steps:1});geometry.translate(0,0,-t/2);
  const mat=new THREE.MeshStandardMaterial({color:definition.material.appearance.color,roughness:definition.material.appearance.roughness,metalness:definition.material.appearance.metalness,side:THREE.DoubleSide});
  const group=new THREE.Group();group.name=panel.label;group.userData={panelId:panel.id,role:panel.role,hinge:definition.hinges.find(h=>h.childPanelId===panel.id)??null};
  new THREE.Matrix4().fromArray([...fold.transforms.get(panel.id)!]).multiply(new THREE.Matrix4().makeTranslation(0,0,offset)).decompose(group.position,group.quaternion,group.scale);
  group.add(new THREE.Mesh(geometry,mat));root.add(group);
  for(const [layer,art] of (includeArtwork?artworkForPanel(definition,panel):[]).entries()){
   const bounds=panelBounds(panel),frame=artworkFrame(definition,art),w=frame.width,h=frame.height,cx=frame.centerX,cy=frame.centerY,angle=frame.angle;
   // Bake a clipped artwork surface into a transparent texture; preserves panel clipping in glTF.
   const canvas=document.createElement('canvas');canvas.width=Math.min(2048,Math.max(128,Math.ceil(bounds.width*4)));canvas.height=Math.min(2048,Math.max(128,Math.ceil(bounds.height*4)));
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('Artwork texture canvas unavailable');
   const image=await new Promise<HTMLImageElement>((resolve,reject)=>{const img=new Image();img.crossOrigin='anonymous';img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Artwork could not be loaded for GLB'));img.src=art.previewUrl!;});
   ctx.scale(canvas.width/bounds.width,canvas.height/bounds.height);ctx.translate(cx-bounds.minX,cy-bounds.minY);ctx.rotate(angle);if(frame.mirrorX)ctx.scale(-1,1);ctx.globalAlpha=art.opacity;ctx.drawImage(image,-w/2,-h/2,w,h);
   const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;textures.push(texture);
   const g=artworkSurfaceGeometry(definition,art,panel,true,layer);
   const m=new THREE.MeshStandardMaterial({map:texture,transparent:true,roughness:definition.material.appearance.roughness,metalness:definition.material.appearance.metalness,side:THREE.FrontSide,depthWrite:false});const mesh=new THREE.Mesh(g,m);mesh.name=art.name;mesh.userData={artworkId:art.id,coordinateSpace:art.coordinateSpace??'panel-local',side:artworkSide(art)};group.add(mesh);
  }
 }
 return {scene,dispose:()=>{scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());}});textures.forEach(t=>t.dispose());}};
}
export async function exportGlb(definition:OpenPackDefinition){
 const {GLTFExporter}=await import('three/examples/jsm/exporters/GLTFExporter.js');const model=await buildExportScene(definition);
 try{
  const data=await new GLTFExporter().parseAsync(model.scene,{binary:true,onlyVisible:true});
  if(!(data instanceof ArrayBuffer))throw Error('Binary glTF encoding failed');
  const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));const a=document.createElement('a');a.href=url;a.download='wapkerpac-folded.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }finally{model.dispose();}
}
export async function exportObj(definition:OpenPackDefinition){
 const {OBJExporter}=await import('three/examples/jsm/exporters/OBJExporter.js');const model=await buildExportScene(definition,false);
 try {
  const root=model.scene.children[0];root.scale.set(1,-1,-1);model.scene.updateMatrixWorld(true);
  const text='# WapkerPac structure mesh · units millimeters · folded pose\n'+new OBJExporter().parse(model.scene);
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain'})),a=document.createElement('a');a.href=url;a.download='wapkerpac-reference-mm.obj';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }finally{model.dispose();}
}
