import { addTuckRelief } from './relief.ts';
import {boardAllowances,flapSizing} from '../../dieline/src/board-allowances.ts';
import type { PackagingParameters } from '../../packaging-format/src';
import { buildTemplateDefinition, kraftMaterial, polygon, rectangle, type HingeSpec, type PanelSpec, type TemplateGenerationOptions } from '../shared.ts';

export function mailerTuckPanel(p:PackagingParameters):PanelSpec {
  const {mailerTuckDepth:depth,mailerTuckInset:inset,mailerLidDepth}=flapSizing(p),x=p.height,y=p.height-mailerLidDepth;
  return polygon('panel:tuck','Front tuck','flap',[[x+inset,y-depth],[x+p.length-inset,y-depth],[x+p.length,y],[x,y]]);
}

export function generateMailer(parameters: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h } = parameters; const x = h, lidDepth=flapSizing(parameters).mailerLidDepth; const baseY = h * 2; const panels: PanelSpec[] = [
    rectangle('panel:base', 'Base', 'body', x, baseY, l, w), rectangle('panel:back', 'Back wall', 'body', x, h, l, h), rectangle('panel:front', 'Front wall', 'body', x, baseY + w, l, h),
    rectangle('panel:left', 'Left wall', 'flap', 0, baseY, h, w), rectangle('panel:right', 'Right wall', 'flap', x + l, baseY, h, w), rectangle('panel:lid', 'Hinged lid', 'body', x, h - lidDepth, l, lidDepth), mailerTuckPanel(parameters),
    rectangle('panel:tab:left-back', 'Left rear tab', 'glue', 0, h, h, h), rectangle('panel:tab:left-front', 'Left front tab', 'glue', 0, baseY + w, h, h), rectangle('panel:tab:right-back', 'Right rear tab', 'glue', x + l, h, h, h), rectangle('panel:tab:right-front', 'Right front tab', 'glue', x + l, baseY + w, h, h),
  ];
  const hinges: HingeSpec[] = [
    { id: 'hinge:back', parentPanelId: 'panel:base', childPanelId: 'panel:back', start: [x, baseY], end: [x + l, baseY], direction: 'valley', sequence: 2 },
    { id: 'hinge:front', parentPanelId: 'panel:base', childPanelId: 'panel:front', start: [x, baseY + w], end: [x + l, baseY + w], direction: 'mountain', sequence: 2 },
    { id: 'hinge:left', parentPanelId: 'panel:base', childPanelId: 'panel:left', start: [x, baseY], end: [x, baseY + w], direction: 'mountain', sequence: 0 },
    { id: 'hinge:right', parentPanelId: 'panel:base', childPanelId: 'panel:right', start: [x + l, baseY], end: [x + l, baseY + w], direction: 'valley', sequence: 0 },
    { id: 'hinge:lid', parentPanelId: 'panel:back', childPanelId: 'panel:lid', start: [x, h], end: [x + l, h], direction: 'valley', sequence: 4 },
    { id: 'hinge:tuck', parentPanelId: 'panel:lid', childPanelId: 'panel:tuck', start: [x, h - lidDepth], end: [x + l, h - lidDepth], direction: 'valley', sequence: 3, insertion:{lidHingeId:'hinge:lid',preFoldAngle:125} },
    { id: 'hinge:tab:left-back', parentPanelId: 'panel:left', childPanelId: 'panel:tab:left-back', start: [0, baseY], end: [h, baseY], direction: 'valley', sequence: 1 },
    { id: 'hinge:tab:left-front', parentPanelId: 'panel:left', childPanelId: 'panel:tab:left-front', start: [0, baseY + w], end: [h, baseY + w], direction: 'mountain', sequence: 1 },
    { id: 'hinge:tab:right-back', parentPanelId: 'panel:right', childPanelId: 'panel:tab:right-back', start: [x + l, baseY], end: [x + l + h, baseY], direction: 'valley', sequence: 1 },
    { id: 'hinge:tab:right-front', parentPanelId: 'panel:right', childPanelId: 'panel:tab:right-front', start: [x + l, baseY + w], end: [x + l + h, baseY + w], direction: 'mountain', sequence: 1 },
  ];
  // Pre-fold short, tapered corner tabs before raising the receiving walls.
  const clearance=boardAllowances(parameters).tabInset;
  for(const panel of panels.filter(p=>p.id.includes('panel:tab:'))) {
    const axis=hinges.find(item=>item.childPanelId===panel.id)!;
    const [a,b]=[axis.start,axis.end];const depth=flapSizing(parameters).cornerTabDepth;
    const sign=panel.id.endsWith('back')?-1:1;
    panel.points=[a,b,[b[0]-clearance,b[1]+sign*depth],[a[0]+clearance,a[1]+sign*depth]];
  }
  const definition = buildTemplateDefinition({ id: 'template:mailer:v1', name: 'Mailer Box', category: 'mailer', generator: 'openpack-mailer-v5-board-flaps', parameters, panels, hinges, rootPanelId: 'panel:base', options, material: kraftMaterial(parameters.boardThickness) });
  // Keep crease axes coincident; board thickness is rendered separately, not as a hinge translation.
  definition.hinges = definition.hinges.map(hinge => ({...hinge, thicknessOffset:0}));
  return addTuckRelief(definition);
}
