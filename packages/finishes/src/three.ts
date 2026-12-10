import * as THREE from 'three';
import type { OpenPackDefinition } from '../../packaging-format/src/index.ts';
import { artworkSurfaceGeometry } from '../../artwork/src/three.ts';
import { finishMaskPlacement } from '../../packaging-format/src/finishes.ts';
import { panelBounds } from '../../dieline/src/rsc.ts';
import type { FinishSurface, FinishSurfacePlan } from './index.ts';

/** Match the existing Three board's CSS color support without rewriting OPD. */
export function finishSubstrateDefinition(definition: OpenPackDefinition): OpenPackDefinition {
  const color = '#' + new THREE.Color(definition.material.appearance.color).getHexString();
  return { ...definition, material: { ...definition.material, appearance: { ...definition.material.appearance, color } } };
}

/** Standard Three physical material. RGB=sRGB; all parameter maps stay linear. */
export function createFinishSurfaceMesh(definition: OpenPackDefinition, plan: FinishSurfacePlan, surface: FinishSurface, paperTexture?: THREE.Texture) {
  const texture = (data: Uint8Array, colorSpace: THREE.ColorSpace) => {
    const map = new THREE.DataTexture(data, surface.width, surface.height);
    map.colorSpace = colorSpace; map.flipY = false; map.magFilter = THREE.LinearFilter;
    map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true; map.needsUpdate = true;
    return map;
  };
  const albedo = texture(surface.albedo, THREE.SRGBColorSpace), physical = texture(surface.physical, THREE.NoColorSpace), coating = texture(surface.coating, THREE.NoColorSpace);
  const material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: albedo, roughness: 1, metalness: 1, roughnessMap: physical, metalnessMap: physical, clearcoat: 1, clearcoatRoughness: 1, clearcoatMap: coating, clearcoatRoughnessMap: coating, side: THREE.FrontSide });
  const textures: THREE.Texture[] = [albedo, physical, coating];
  if (paperTexture) {
    // Match the original board's mm UVs even though the baked surface uses 0..1.
    const b = panelBounds(plan.panel), bump = paperTexture.clone();
    bump.repeat.set(b.width * .05, -b.height * .05); bump.offset.set(b.minX * .05, (b.minY + b.height) * .05); bump.needsUpdate = true;
    material.bumpMap = bump; material.bumpScale = definition.material.appearance.metalness > .5 ? .015 : .035;
    textures.push(bump);
  }
  const geometry = artworkSurfaceGeometry(definition, finishMaskPlacement(plan.masks[0]), plan.panel, true);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.matrixAutoUpdate = false; mesh.userData.transformPanel = plan.panel.id; mesh.userData.panelId = plan.panel.id;
  mesh.userData.finishSide = plan.side; mesh.userData.finishMaskIds = plan.masks.map(m => m.id);
  return { mesh, textures, resources: [material, geometry] };
}
