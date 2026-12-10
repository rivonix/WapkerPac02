import type { PackagingParameters } from '../../packaging-format/src';
import {boardAllowances,flapSizing} from '../../dieline/src/board-allowances.ts';
import { buildTemplateDefinition, paperboardMaterial, rectangle, type HingeSpec, type PanelSpec, type TemplateGenerationOptions } from '../shared.ts';

export function generateTray(parameters: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h } = parameters; const x = h; const y = h; const panels: PanelSpec[] = [rectangle('panel:base', 'Tray base', 'body', x, y, l, w), rectangle('panel:back', 'Back wall', 'flap', x, 0, l, h), rectangle('panel:front', 'Front wall', 'flap', x, y + w, l, h), rectangle('panel:left', 'Left wall', 'flap', 0, y, h, w), rectangle('panel:right', 'Right wall', 'flap', x + l, y, h, w), rectangle('panel:tab:left-back', 'Left rear tab', 'glue', 0, 0, h, h), rectangle('panel:tab:left-front', 'Left front tab', 'glue', 0, y + w, h, h), rectangle('panel:tab:right-back', 'Right rear tab', 'glue', x + l, 0, h, h), rectangle('panel:tab:right-front', 'Right front tab', 'glue', x + l, y + w, h, h)];
  const hinges: HingeSpec[] = [
    { id: 'hinge:back', parentPanelId: 'panel:base', childPanelId: 'panel:back', start: [x, y], end: [x + l, y], direction: 'valley', sequence: 2 }, { id: 'hinge:front', parentPanelId: 'panel:base', childPanelId: 'panel:front', start: [x, y + w], end: [x + l, y + w], direction: 'mountain', sequence: 2 },
    { id: 'hinge:left', parentPanelId: 'panel:base', childPanelId: 'panel:left', start: [x, y], end: [x, y + w], direction: 'mountain', sequence: 0 }, { id: 'hinge:right', parentPanelId: 'panel:base', childPanelId: 'panel:right', start: [x + l, y], end: [x + l, y + w], direction: 'valley', sequence: 0 },
    { id: 'hinge:tab:left-back', parentPanelId: 'panel:left', childPanelId: 'panel:tab:left-back', start: [0, y], end: [h, y], direction: 'valley', sequence: 1 }, { id: 'hinge:tab:left-front', parentPanelId: 'panel:left', childPanelId: 'panel:tab:left-front', start: [0, y + w], end: [h, y + w], direction: 'mountain', sequence: 1 },
    { id: 'hinge:tab:right-back', parentPanelId: 'panel:right', childPanelId: 'panel:tab:right-back', start: [x + l, y], end: [x + l + h, y], direction: 'valley', sequence: 1 }, { id: 'hinge:tab:right-front', parentPanelId: 'panel:right', childPanelId: 'panel:tab:right-front', start: [x + l, y + w], end: [x + l + h, y + w], direction: 'mountain', sequence: 1 },
  ];
  // Pre-fold short, tapered corner tabs before raising the receiving walls.
  const clearance=boardAllowances(parameters).tabInset;
  for(const panel of panels.filter(p=>p.id.includes('panel:tab:'))) {
    const axis=hinges.find(item=>item.childPanelId===panel.id)!;
    const [a,b]=[axis.start,axis.end];const depth=flapSizing(parameters).cornerTabDepth;
    const sign=panel.id.endsWith('back')?-1:1;
    panel.points=[a,b,[b[0]-clearance,b[1]+sign*depth],[a[0]+clearance,a[1]+sign*depth]];
  }
  const definition = buildTemplateDefinition({ id: 'template:tray:v1', name: 'Simple Tray', category: 'tray', generator: 'openpack-tray-v5-board-flaps', parameters, panels, hinges, rootPanelId: 'panel:base', options, material: paperboardMaterial(parameters.boardThickness) });
  // Keep crease axes coincident; board thickness is rendered separately, not as a hinge translation.
  definition.hinges = definition.hinges.map(hinge => ({...hinge, thicknessOffset:0}));
  return definition;
}
