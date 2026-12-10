'use client';
import { useEffect,useRef } from 'react';
import * as THREE from 'three';
import {panelShapes} from '@/packages/geometry/src/panel-shape';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {evaluateFold,panelCentroid,panelNormal,presentationBaseRotation} from '@/packages/folding/src';
import {presentationScene,fitPresentationCamera} from '@/packages/folding/src/presentation';
import {rotateForPresentation} from '@/packages/folding/src';
import {isShellPanel} from '@/packages/dieline/src/closure';
import {stockCoreColor} from '@/packages/dieline/src/materials';
import {artworkForPanel,artworkSide} from '@/packages/artwork/src';
import {artworkSurfaceGeometry} from '@/packages/artwork/src/three';
import type {OpenPackDefinition,CameraState} from '@/packages/packaging-format/src';
import type {EditorSelection} from './dieline-view';
import {normalizeStudio,STUDIO_BACKGROUNDS} from '@/packages/packaging-format/src/studio';
import {activePrintFinishMasks,assertPrintFinishRenderingSupported,printFinishRenderingIssue} from '@/packages/packaging-format/src/finishes';
import {bakeFinishSurfaceAsync,finishSurfaceAssetUrls,planFinishSurfaces} from '@/packages/finishes/src';
import {loadFinishImages} from '@/packages/finishes/src/browser';
import {createFinishSurfaceMesh,finishSubstrateDefinition} from '@/packages/finishes/src/three';
import type {FinishPreviewStatus} from './finish-mask-notice';

export function MeshPreview({definition,camera,perspective=true,explode=0,surfaces,transparent,hideTop,markedPanels,onSelect,onFallback,onCapture,onFinishStatus}:
 {definition:OpenPackDefinition;camera:CameraState;perspective?:boolean;explode?:number;surfaces:boolean;transparent:boolean;hideTop:boolean;markedPanels:string[];onSelect:(s:EditorSelection)=>void;onFallback:()=>void;onCapture?:(capture:()=>void)=>void;onFinishStatus?:(status:FinishPreviewStatus)=>void}){
 const host=useRef<HTMLDivElement>(null);
 const live=useRef({definition,camera,perspective,explode,onSelect,onFallback,onCapture,onFinishStatus});const redraw=useRef<()=>void>(()=>{});
 const buildKey=JSON.stringify({geometry:definition.geometry,panels:definition.panels,hinges:definition.hinges,root:definition.foldState.rootPanelId,staged:definition.foldState.staged,material:definition.material,artwork:definition.artwork,finishMasks:definition.finishMasks,surfaces,transparent,hideTop,markedPanels});
 useEffect(()=>{live.current={definition,camera,perspective,explode,onSelect,onFallback,onCapture,onFinishStatus};redraw.current();},[definition,camera,perspective,explode,onSelect,onFallback,onCapture,onFinishStatus]);
 useEffect(()=>{
  const container=host.current;if(!container)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});}
  catch{const timer=setTimeout(()=>live.current.onFallback(),0);return()=>clearTimeout(timer);}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
  renderer.domElement.dataset.testid='mesh-canvas';container.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),ortho=new THREE.OrthographicCamera(-1,1,1,-1,.01,100000),lens=new THREE.PerspectiveCamera(32,1,.01,100000),model=new THREE.Group();scene.add(model);
  let view:THREE.Camera=lens;
  let recordingSurface:{width:number;height:number;orbitOffset:number}|null=null;
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
  const environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;scene.environmentIntensity=.35;room.dispose();pmrem.dispose();
  const ambient=new THREE.HemisphereLight(0xeef6ff,0x6e6052,1.05);scene.add(ambient);
  const studioLights:THREE.DirectionalLight[]=[];
  for(const [x,y,z,power] of [[-2.2,4.2,5.2,2.4],[3.2,1.4,-2.4,1.05],[0,2.8,-5.0,0.95]]){const light=new THREE.DirectionalLight(0xffffff,power);light.position.set(x,y,z);scene.add(light);studioLights.push(light);}
  const closed=evaluateFold(definition,1);
  const centers=definition.panels.filter(isShellPanel).map(p=>panelCentroid(p,closed.transforms.get(p.id)!));
  const center=centers.reduce((s,p)=>({x:s.x+p.x/centers.length,y:s.y+p.y/centers.length,z:s.z+p.z/centers.length}),{x:0,y:0,z:0});
  const textures:THREE.Texture[]=[];const textureLoader=new THREE.TextureLoader();let alive=true;
  const textureAssets=new Map<string,THREE.Texture>(),textureLoads:Promise<void>[]=[];
  let pendingTextures=0,textureFailed=false;
  renderer.domElement.dataset.artworkReady='true';
  const loadArtworkTexture=(url:string)=>{
   const cached=textureAssets.get(url);if(cached)return cached;
   pendingTextures++;renderer.domElement.dataset.artworkReady='false';
   let resolveLoad:()=>void=()=>{},rejectLoad:(error:Error)=>void=()=>{};
   const ready=new Promise<void>((resolve,reject)=>{resolveLoad=resolve;rejectLoad=reject;});void ready.catch(()=>{});textureLoads.push(ready);
   const texture=textureLoader.load(url,()=>{pendingTextures--;renderer.domElement.dataset.artworkReady=textureFailed?'error':pendingTextures?'false':'true';resolveLoad();if(alive)draw();},undefined,()=>{pendingTextures--;textureFailed=true;renderer.domElement.dataset.artworkReady='error';rejectLoad(Error('โหลดลายพิมพ์ไม่สำเร็จ กรุณาตรวจไฟล์ก่อนส่งออก'));});
   texture.colorSpace=THREE.SRGBColorSpace;texture.flipY=true;textureAssets.set(url,texture);textures.push(texture);return texture;
  };
  const fragments:Array<{artworkId:string;panelId:string;side:string}>=[];
  const decals:Array<{mesh:THREE.Mesh;panelId:string;side:string}>=[];
  const finishAbort=new AbortController();
  const finishStatus=(state:FinishPreviewStatus['state'],message?:string)=>{
   if(!alive)return;
   renderer.domElement.dataset.finishReady=state;renderer.domElement.dataset.finishError=message??'';
   live.current.onFinishStatus?.({state,message});
  };
  const resources:Array<{dispose:()=>void}>=[environment];
  // Small, deterministic paper micro-relief, authored here; no legacy textures.
  const fibers=new Uint8Array(64*64*4);
  for(let i=0;i<64*64;i++){const value=Math.round(126+Math.sin(Math.floor(i/64)*.7)*7+((i*73+(i%64)*31)%13)/3);fibers.set([value,value,value,255],i*4);}
  const paperTexture=new THREE.DataTexture(fibers,64,64);paperTexture.wrapS=paperTexture.wrapT=THREE.RepeatWrapping;paperTexture.repeat.set(.05,.05);paperTexture.rotation=(definition.material.structural.grainAngle??0)*Math.PI/180;paperTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());paperTexture.needsUpdate=true;textures.push(paperTexture);
  // A soft screen-space grounding shadow follows projected bounds, never changes board geometry.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=256;shadowCanvas.height=128;
  const context=shadowCanvas.getContext('2d')!;context.scale(2,1);const gradient=context.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'rgba(26,44,68,.22)');gradient.addColorStop(.35,'rgba(26,44,68,.12)');gradient.addColorStop(1,'rgba(26,44,68,0)');context.fillStyle=gradient;context.fillRect(0,0,128,128);
  const shadowTexture=new THREE.CanvasTexture(shadowCanvas);textures.push(shadowTexture);
  const shadowGeometry=new THREE.PlaneGeometry(1,1),shadowMaterial=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,depthTest:false,toneMapped:false});resources.push(shadowGeometry,shadowMaterial);
  const shadow=new THREE.Mesh(shadowGeometry,shadowMaterial);shadow.renderOrder=-1;scene.add(shadow);
  for(const panel of definition.panels){
   if(hideTop&&/^(panel:top:|panel:lid$|panel:tuck(?::top)?$)/.test(panel.id))continue;
   const shape=panelShapes(panel);
   const t=definition.material.structural.thickness;
   const geometry=new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,steps:1});geometry.translate(0,0,-t/2);resources.push(geometry);
   const appearance=definition.material.appearance,frontNormal=panelNormal(closed.transforms.get(panel.id)!),centroid=panelCentroid(panel,closed.transforms.get(panel.id)!);
   const inside=(center.x-centroid.x)*frontNormal.x+(center.y-centroid.y)*frontNormal.y+(center.z-centroid.z)*frontNormal.z>0;
   const board=new THREE.MeshStandardMaterial({color:surfaces?(inside?0x4ea6d5:0xe9a05a):appearance.color,roughness:appearance.roughness,metalness:appearance.metalness,bumpMap:surfaces?null:paperTexture,bumpScale:appearance.metalness>.5?.015:.035,transparent,opacity:transparent?.28:1,side:THREE.DoubleSide,depthWrite:!transparent});
   // Push filled fragments a depth-buffer unit behind their edge overlay. This
   // avoids dashed/flickering seams without changing manufacturing coordinates.
   board.polygonOffset=true;board.polygonOffsetFactor=1;board.polygonOffsetUnits=1;
   const back=board.clone();if(surfaces)back.color.set(inside?0xe9a05a:0x4ea6d5);
   const edge=new THREE.MeshStandardMaterial({color:markedPanels.includes(panel.id)?0xe53935:stockCoreColor(definition.material),roughness:.95,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});resources.push(board,back,edge);
   // Extrude caps receive different face materials for inside/outside inspection.
   const positions=geometry.getAttribute('position'),normals=geometry.getAttribute('normal');geometry.clearGroups();
   for(let i=0;i<positions.count;i+=3)geometry.addGroup(i,3,Math.abs(normals.getZ(i))>.9?(normals.getZ(i)>0?0:1):2);
   const mesh=new THREE.Mesh(geometry,[board,back,edge]);mesh.matrixAutoUpdate=false;mesh.userData.panelId=panel.id;mesh.userData.transformPanel=panel.id;model.add(mesh);
   const lineGeometry=new THREE.EdgesGeometry(geometry,25),lineMat=new THREE.LineBasicMaterial({color:markedPanels.includes(panel.id)?0xef233c:0x695c4a,transparent:true,opacity:surfaces?.6:.3});resources.push(lineGeometry,lineMat);
   const lines=new THREE.LineSegments(lineGeometry,lineMat);lines.matrixAutoUpdate=false;lines.userData.transformPanel=panel.id;model.add(lines);
   for(const [layer,art] of artworkForPanel(definition,panel).entries()){
    const decalGeometry=artworkSurfaceGeometry(definition,art,panel,false,layer);
    const texture=loadArtworkTexture(art.previewUrl!);
    const decalMat=new THREE.MeshStandardMaterial({map:texture,roughness:appearance.roughness,metalness:appearance.metalness,transparent:true,opacity:(surfaces||transparent)? .15:art.opacity,side:THREE.FrontSide,depthWrite:false});
    // UVs beyond the artwork bounds must be transparent, not repeated/clamped edge pixels.
    decalMat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n#ifdef USE_MAP\nif(vMapUv.x<0.0||vMapUv.x>1.0||vMapUv.y<0.0||vMapUv.y>1.0)discard;\n#endif');};
    resources.push(decalGeometry,decalMat);const decal=new THREE.Mesh(decalGeometry,decalMat);decal.matrixAutoUpdate=false;decal.userData.transformPanel=panel.id;decal.userData.artworkId=art.id;model.add(decal);
    decals.push({mesh:decal,panelId:panel.id,side:artworkSide(art)});
    fragments.push({artworkId:art.id,panelId:panel.id,side:artworkSide(art)});
   }
  }
  renderer.domElement.dataset.artworkFragments=JSON.stringify(fragments);

  function draw(size?:number|{width:number;height:number},orbitOffset?:number){
   if(!alive)return;
   // ResizeObserver and React redraws also run during capture. A mid-recording
   // canvas resize can reconfigure H.264 without a matching MP4 sample entry.
   if(recordingSurface){if(orbitOffset!==undefined)recordingSurface.orbitOffset=orbitOffset;size=recordingSurface;}
   const offset=recordingSurface?.orbitOffset??orbitOffset??0;
   const {definition:current,perspective}=live.current,camera={...live.current.camera,orbitY:live.current.camera.orbitY+offset},fold=evaluateFold(current),display=presentationScene(current,fold,recordingSurface?0:live.current.explode),studio=normalizeStudio(current.viewState.studio);
   const projected=display.points.map(p=>rotateForPresentation({x:p.x-display.center.x,y:p.y-display.center.y,z:p.z-display.center.z},current.category,camera,current.foldState.rootPanelId));
   scene.background=new THREE.Color(STUDIO_BACKGROUNDS[studio.background]);renderer.toneMappingExposure=studio.exposure;ambient.intensity=studio.lighting==='dramatic'?.35:studio.lighting==='bright'?1.2:.9;studioLights[0].intensity=studio.lighting==='dramatic'?3.2:studio.lighting==='bright'?2.8:2.3;studioLights[1].intensity=studio.lighting==='dramatic'?.25:.8;scene.environmentIntensity=studio.lighting==='dramatic'?.15:.35;
   const width=Math.max(1,...projected.map(p=>p.x))-Math.min(0,...projected.map(p=>p.x)),height=Math.max(1,...projected.map(p=>p.y))-Math.min(0,...projected.map(p=>p.y));
   for(const object of model.children){const id=object.userData.transformPanel,panel=current.panels.find(p=>p.id===id);if(panel){object.matrix.fromArray([...display.transforms.get(id)!]);object.matrixWorldNeedsUpdate=true;}}
   const w=typeof size==='number'?size:size?.width??container!.clientWidth,h=typeof size==='number'?size:size?.height??container!.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);
   const frame=fitPresentationCamera(projected,w,h,studio.fieldOfView??32,camera.zoom);
   const scale=perspective?frame.perspectiveScale:frame.orthographicScale;
   if(perspective){
    lens.fov=studio.fieldOfView??32;lens.aspect=w/h;lens.near=frame.near;lens.far=frame.far;
    lens.position.set(-camera.panX/scale,camera.panY/scale,frame.distance);lens.lookAt(-camera.panX/scale,camera.panY/scale,0);lens.updateProjectionMatrix();view=lens;
   }else{
    const minZ=Math.min(...projected.map(p=>p.z)),maxZ=Math.max(...projected.map(p=>p.z)),distance=Math.max(1,maxZ+1);
    ortho.near=.01;ortho.far=Math.max(2,distance-minZ+1);
    ortho.left=-frame.halfHeight*w/h;ortho.right=frame.halfHeight*w/h;ortho.top=frame.halfHeight;ortho.bottom=-frame.halfHeight;ortho.position.set(-camera.panX/scale,camera.panY/scale,distance);ortho.lookAt(-camera.panX/scale,camera.panY/scale,0);ortho.updateProjectionMatrix();view=ortho;
   }
   renderer.domElement.dataset.explode=String(live.current.explode);
   renderer.domElement.dataset.fieldOfView=String(studio.fieldOfView??32);
   renderer.domElement.dataset.presentationTransforms=JSON.stringify([...display.transforms]);
   renderer.domElement.dataset.stockThickness=String(current.material.structural.thickness);
   renderer.domElement.dataset.stockColor=current.material.appearance.color;
   renderer.domElement.dataset.grainAngle=String(current.material.structural.grainAngle??0);
   renderer.domElement.dataset.projection=perspective?'perspective':'orthographic';
   const rot=new THREE.Matrix4().makeRotationX(camera.orbitX*Math.PI/180).multiply(new THREE.Matrix4().makeRotationY(camera.orbitY*Math.PI/180)).multiply(new THREE.Matrix4().makeRotationX(presentationBaseRotation(current.category,current.foldState.rootPanelId)*Math.PI/180));
   model.matrixAutoUpdate=false;model.matrix=new THREE.Matrix4().makeScale(1,-1,1).multiply(rot).multiply(new THREE.Matrix4().makeTranslation(-display.center.x,-display.center.y,-display.center.z));model.matrixWorldNeedsUpdate=true;
   model.updateMatrixWorld(true);const projectedBounds=new THREE.Box3().setFromObject(model);
   shadow.visible=studio.shadows&&!transparent&&!projectedBounds.isEmpty();shadow.scale.set(width*1.05,Math.max(height*.16,width*.07),1);shadow.position.set((projectedBounds.min.x+projectedBounds.max.x)/2,projectedBounds.min.y-height*.04,projectedBounds.min.z-width);
   renderer.domElement.dataset.studioBackground=studio.background;renderer.domElement.dataset.studioLighting=studio.lighting;
   renderer.render(scene,view);
  }
  redraw.current=draw;
  const observer=new ResizeObserver(()=>draw());observer.observe(container);draw();
  const hasFinishes=activePrintFinishMasks(definition).length>0;
  const finishReady=(async()=>{
   if(!hasFinishes){finishStatus('ready');return;}
   const issue=printFinishRenderingIssue(definition,'solid');
   if(issue){finishStatus('unsupported',issue);return;}
   if(surfaces||transparent){finishStatus('inspection','ปิด Inside / outside และ Transparent เพื่อดูหรือส่งออก Print Finish');return;}
   finishStatus('loading');
   const plans=planFinishSurfaces(definition).filter(p=>!hideTop||!/^(panel:top:|panel:lid$|panel:tuck(?::top)?$)/.test(p.panel.id));
   const images=await loadFinishImages(finishSurfaceAssetUrls(definition,plans),finishAbort.signal);
   const substrate=finishSubstrateDefinition(definition);
   const finished:Array<{panelId:string;side:string;maskIds:string[];width:number;height:number}>=[];
   for(const plan of plans){
    if(!alive||finishAbort.signal.aborted)throw Error('Finish rendering cancelled');
    const surface=await bakeFinishSurfaceAsync(substrate,plan,images,finishAbort.signal);
    if(!alive||finishAbort.signal.aborted)throw Error('Finish rendering cancelled');
    const result=createFinishSurfaceMesh(definition,plan,surface,paperTexture);
    textures.push(...result.textures);resources.push(...result.resources);
    for(const decal of decals)if(decal.panelId===plan.panel.id&&decal.side===plan.side)decal.mesh.visible=false;
    model.add(result.mesh);finished.push({panelId:plan.panel.id,side:plan.side,maskIds:plan.masks.map(m=>m.id),width:surface.width,height:surface.height});
   }
   if(!alive)throw Error('Finish rendering cancelled');
   renderer.domElement.dataset.finishFragments=JSON.stringify(finished);finishStatus('ready');draw();
  })();
  void finishReady.catch(error=>{finishStatus('error',error instanceof Error?error.message:'Finish rendering failed');});
  textureLoads.push(finishReady);
  const assertFinishCapture=()=>{
   if(live.current.explode>0)throw Error('กลับระยะแยกชิ้นเป็น 0 mm ก่อนส่งออกภาพหรือวิดีโอ');
   assertPrintFinishRenderingSupported(live.current.definition,'solid');
   if(activePrintFinishMasks(live.current.definition).length&&(surfaces||transparent))throw Error('ปิด Inside / outside และ Transparent ก่อนส่งออก Print Finish');
  };
  const contextLost=(e:Event)=>{e.preventDefault();live.current.onFallback();};renderer.domElement.addEventListener('webglcontextlost',contextLost);
  const select=(event:MouseEvent)=>{if(event.defaultPrevented)return;const rect=renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),view);const hit=ray.intersectObjects(model.children).find(h=>h.object.userData.panelId||h.object.userData.artworkId);if(hit)live.current.onSelect(hit.object.userData.artworkId?{type:'artwork',id:hit.object.userData.artworkId}:{type:'panel',id:hit.object.userData.panelId});};
  renderer.domElement.addEventListener('click',select);
  const capture=async(event:Event)=>{const e=event as CustomEvent<{size:number;mimeType?:string;resolve:(blob:Blob)=>void;reject:(error:Error)=>void}>,ratio=renderer.getPixelRatio();
    try{assertFinishCapture();await Promise.all(textureLoads);assertFinishCapture();if(!alive)throw Error('พรีวิวถูกปิดก่อนส่งออก');if(recordingSurface)throw Error('รอให้บันทึกวิดีโอเสร็จก่อนส่งออกภาพ');const limit=Math.min(8192,renderer.capabilities.maxTextureSize,renderer.getContext().getParameter(renderer.getContext().MAX_RENDERBUFFER_SIZE));if(!Number.isFinite(e.detail.size)||e.detail.size>limit)throw Error('อุปกรณ์นี้รองรับภาพไม่เกิน '+limit+' px กรุณาลดความละเอียด');renderer.setPixelRatio(1);draw(Math.max(128,e.detail.size));renderer.domElement.toBlob(blob=>{if(blob)e.detail.resolve(blob);else e.detail.reject(Error('Image encoding failed'));},e.detail.mimeType==='image/jpeg'?'image/jpeg':'image/png',.95);}
    catch(error){e.detail.reject(error instanceof Error?error:Error('Render capture failed'));}
    finally{if(alive){renderer.setPixelRatio(ratio);draw();}}
  };
  renderer.domElement.addEventListener('openpack:capture',capture);
  let cancelRecording:(()=>void)|null=null;
  const turntable=async(event:Event)=>{
   const e=event as CustomEvent<{resolve:(blob:Blob)=>void;reject:(error:Error)=>void}>;
   try{assertFinishCapture();await Promise.all(textureLoads);assertFinishCapture();if(!alive)throw Error('พรีวิวถูกปิดก่อนบันทึก');}catch(error){e.detail.reject(error instanceof Error?error:Error('Artwork load failed'));return;}
   if(cancelRecording){e.detail.reject(Error('กำลังบันทึกวิดีโออยู่'));return;}
   if(typeof MediaRecorder==='undefined'||!renderer.domElement.captureStream){e.detail.reject(Error('เบราว์เซอร์นี้ไม่รองรับการบันทึกวิดีโอ'));return;}
   const mime=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm'].find(type=>MediaRecorder.isTypeSupported(type));
   if(!mime){e.detail.reject(Error('ไม่พบ video codec ที่รองรับ'));return;}
   const ratio=renderer.getPixelRatio(),chunks:Blob[]=[];let stream:MediaStream|undefined,recorder:MediaRecorder|undefined,frame=0,done=false,start:number|undefined,deadline:ReturnType<typeof setTimeout>|undefined;
   const cleanup=()=>{cancelAnimationFrame(frame);clearTimeout(deadline);if(recorder&&recorder.state!=='inactive')recorder.stop();stream?.getTracks().forEach(t=>t.stop());cancelRecording=null;recordingSurface=null;renderer.setPixelRatio(ratio);if(alive)draw();};
   const fail=(error:Error)=>{if(done)return;done=true;cleanup();e.detail.reject(error);};
   const stop=()=>{if(recorder&&recorder.state!=='inactive')recorder.stop();};
   try{
    recordingSurface={width:1280,height:720,orbitOffset:0};renderer.setPixelRatio(1);draw(recordingSurface);stream=renderer.domElement.captureStream(30);recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6_000_000});
    cancelRecording=()=>fail(Error('การบันทึกถูกยกเลิกเมื่อออกจากพรีวิว'));
    recorder.ondataavailable=ev=>{if(ev.data.size)chunks.push(ev.data);};recorder.onerror=()=>fail(Error('บันทึกวิดีโอไม่สำเร็จ ลองลดภาระของอุปกรณ์'));
    recorder.onstop=()=>{if(done)return;done=true;const blob=new Blob(chunks,{type:recorder?.mimeType||mime});cleanup();if(blob.size)e.detail.resolve(blob);else e.detail.reject(Error('ไม่มีเฟรมวิดีโอที่บันทึกได้'));};
    recorder.start(250);deadline=setTimeout(stop,6500);const step=(now:number)=>{if(done||!alive)return;try{start??=now;const t=Math.min(1,(now-start)/6000);draw({width:1280,height:720},t*360);if(t<1)frame=requestAnimationFrame(step);else stop();}catch{fail(Error('เรนเดอร์วิดีโอไม่สำเร็จ'));}};frame=requestAnimationFrame(step);
   }catch{fail(Error('ไม่สามารถเริ่มบันทึกวิดีโอบนอุปกรณ์นี้ได้'));}
  };
  renderer.domElement.addEventListener('openpack:turntable',turntable);
  live.current.onCapture?.(()=>{void (async()=>{try{assertFinishCapture();await Promise.all(textureLoads);assertFinishCapture();if(!alive)return;draw();const a=document.createElement('a');a.href=renderer.domElement.toDataURL('image/png');a.download='wapkerpac-3d-preview.png';a.click();}catch(error){if(hasFinishes)finishStatus('error',error instanceof Error?error.message:'Finish capture failed');else renderer.domElement.dataset.artworkReady='error';}})();});
  return()=>{alive=false;finishAbort.abort();cancelRecording?.();redraw.current=()=>{};observer.disconnect();renderer.domElement.removeEventListener('webglcontextlost',contextLost);renderer.domElement.removeEventListener('click',select);renderer.domElement.removeEventListener('openpack:capture',capture);renderer.domElement.removeEventListener('openpack:turntable',turntable);textures.forEach(t=>t.dispose());resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
 // Resources depend on structure; camera and fold progress only update transforms.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[buildKey]);
 return <div className="mesh-preview" ref={host} data-renderer="webgl" aria-label="Solid board 3D renderer"/>;
}
