import * as THREE from 'three';
import type { ArtworkPlacement, OpenPackDefinition, Panel } from '../../packaging-format/src/index.ts';
import { panelShapes } from '../../geometry/src/panel-shape.ts';
import { panelBounds } from '../../dieline/src/rsc.ts';
import { artworkFaceSign, artworkUv } from './index.ts';

/** Same clipped surface and face winding in GPU preview and glTF; holes remain real holes. */
export function artworkSurfaceGeometry(definition: OpenPackDefinition, item: ArtworkPlacement, panel: Panel, bakedPanelUv = false, layer = 0) {
  const geometry = new THREE.ShapeGeometry(panelShapes(panel));
  const position = geometry.getAttribute('position'), uv = geometry.getAttribute('uv'), bounds = panelBounds(panel);
  for (let i = 0; i < uv.count; i++) {
    const p = { x: position.getX(i), y: position.getY(i) };
    const sample = bakedPanelUv ? { u: (p.x - bounds.minX) / bounds.width, v: (p.y - bounds.minY) / bounds.height } : artworkUv(definition, item, p);
    uv.setXY(i, sample.u, 1 - sample.v);
  }
  if (artworkFaceSign(item) < 0 && geometry.index) {
    const index = geometry.index;
    for (let i = 0; i < index.count; i += 3) { const b = index.getX(i + 1); index.setX(i + 1, index.getX(i + 2)); index.setX(i + 2, b); }
    index.needsUpdate = true; geometry.computeVertexNormals();
  }
  geometry.translate(0, 0, artworkFaceSign(item) * (definition.material.structural.thickness / 2 + .02 + layer * .005));
  return geometry;
}
