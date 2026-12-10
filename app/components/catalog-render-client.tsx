'use client';
import {useState} from 'react';
import {MeshPreview} from './mesh-preview';
import type {OpenPackDefinition} from '@/packages/packaging-format/src';
import {catalogVisualDefinition,type CatalogPose} from '@/packages/folding/src/catalog-visual';
import {defaultCameraForCategory} from '@/packages/folding/src';

/** Same renderer/OPD as the editor. Used by the reproducible catalog image job. */
export default function CatalogRenderClient({definition,pose}:{definition:OpenPackDefinition;pose:CatalogPose}){
 const [failed,setFailed]=useState(false),visual=catalogVisualDefinition(definition,pose);
 const camera=defaultCameraForCategory(definition.category);
 if(pose==='open'){camera.orbitY+=180;camera.orbitX=definition.category==='tray'?-52:-38;}
 return <main className="catalog-render-stage" data-render-key={definition.id} data-pose={pose}>
  {failed?<p role="alert">WebGL renderer unavailable</p>:<MeshPreview definition={visual} camera={camera} surfaces={false} transparent={false} hideTop={false} markedPanels={[]} onSelect={()=>undefined} onFallback={()=>setFailed(true)}/>}
 </main>;
}
