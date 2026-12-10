import type { OpenPackDefinition } from '../../packaging-format/src';
import { panelBounds } from './rsc.ts';

export type DimensionKey = 'length' | 'width' | 'height';
export const dimensionLabels = {
  length: { short: 'L', label: 'Length', thai: 'ยาว' },
  width: { short: 'W', label: 'Width', thai: 'กว้าง' },
  height: { short: 'H', label: 'Height', thai: 'สูง' },
} as const;

export function dimensionMeaning(definition:OpenPackDefinition,key:DimensionKey) {
  if(definition.id.startsWith('template:faceted:')&&definition.foldState.rootPanelId!=='panel:base')
    return key==='height'?'ความยาวปลอก':key==='length'?'กรอบหน้าตัด · ยาว':'กรอบหน้าตัด · กว้าง';
  return {length:'ความยาว',width:'ความกว้าง',height:'ความสูง'}[key];
}

/** Semantic panel anchors, independent of equal dimensions and polygon winding. */
export function packageDimensions(definition: OpenPackDefinition) {
  const byId = new Map(definition.panels.map(panel => [panel.id, panel]));
  const base = byId.get('panel:base')??byId.get('panel:base:positive-z');
  const specifications: Array<{ key: DimensionKey; panelId: string; orientation: 'horizontal' | 'vertical' }> = base
    ? [{ key: 'length', panelId: base.id, orientation: 'horizontal' }, { key: 'width', panelId: base.id, orientation: 'vertical' }, { key: 'height', panelId: 'panel:front', orientation: 'vertical' }]
    : [{ key: 'length', panelId: 'panel:body:1', orientation: 'horizontal' }, { key: 'width', panelId: 'panel:body:2', orientation: 'horizontal' }, { key: 'height', panelId: 'panel:body:4', orientation: 'vertical' }];
  if(definition.id.startsWith('template:faceted:') && !base) specifications.splice(0,specifications.length,{key:'height',panelId:'panel:body:1',orientation:'vertical'});
  if(definition.metadata.generator.startsWith('studio-prism-'))specifications.splice(0,specifications.length,{key:'length',panelId:'panel:top:1',orientation:'horizontal'},{key:'width',panelId:'panel:top:1',orientation:'vertical'},{key:'height',panelId:'panel:body:1',orientation:'vertical'});
  if(definition.metadata.generator.startsWith('openpack-slotted-neutral-')){const height=specifications.find(s=>s.key==='height');if(height)height.panelId='panel:body:3';}
  if(/^openpack-core-(straight|reverse|window)-tuck|^openpack-core-(ftb01|bottle-01|patisserie-07)/.test(definition.metadata.generator)){const height=specifications.find(s=>s.key==='height');if(height)height.panelId='panel:body:1';}
  if(/^openpack-core-patisserie-08/.test(definition.metadata.generator)){const height=specifications.find(s=>s.key==='height');if(height)height.panelId='panel:body:3';}
  if(definition.id==='template:octagon-preglued:v1'||definition.id==='template:snap-lock:v2'){const height=specifications.find(s=>s.key==='height');if(height)height.panelId='panel:body:1';}
  if(definition.metadata.generator.includes('display-tray')||definition.metadata.generator.includes('display-06')||definition.id==='template:studio:triangle-tray:v1'){const height=specifications.find(s=>s.key==='height');if(height)height.panelId=definition.metadata.generator.includes('display-')?'panel:back':'panel:body:1';}
  return specifications.flatMap(spec => {
    const panel = byId.get(spec.panelId);
    if (!panel) return [];
    const box = panelBounds(panel);
    const horizontal = spec.orientation === 'horizontal';
    const measured = horizontal ? box.width : box.height;
    const value = definition.parameters[spec.key];
    // Imported/edited geometry without a matching semantic edge must not get a fictitious ruler.
    if (Math.abs(measured - value) > 0.001) return [];
    return [{
      ...spec, ...dimensionLabels[spec.key], value,
      min: horizontal ? box.minX : box.minY,
      max: horizontal ? box.maxX : box.maxY,
      source: horizontal ? (spec.key === 'length' ? box.minY : box.maxY) : (spec.key === 'width' ? box.minX : box.maxX),
    }];
  });
}
