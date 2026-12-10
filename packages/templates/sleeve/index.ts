import type { PackagingParameters } from '../../packaging-format/src';
import {boardAllowances} from '../../dieline/src/board-allowances.ts';
import { buildTemplateDefinition, paperboardMaterial, polygon, rectangle, type HingeSpec, type PanelSpec, type TemplateGenerationOptions } from '../shared.ts';

export function generateSleeve(parameters: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, glueFlap: g } = parameters; const bevel=boardAllowances(parameters).glueBevel; const widths = [l, w, l, w]; const panels: PanelSpec[] = [polygon('panel:glue', 'Glue flap', 'glue', [[0, bevel], [g, 0], [g, h], [0, h - bevel]])]; const hinges: HingeSpec[] = [{ id: 'hinge:glue', parentPanelId: 'panel:body:1', childPanelId: 'panel:glue', start: [g, 0], end: [g, h], direction: 'mountain', sequence: 0 }]; let x = g;
  widths.forEach((panelWidth, index) => { const number = index + 1; panels.push(rectangle(`panel:body:${number}`, index % 2 ? `Side ${index / 2 + .5}` : `Face ${index / 2 + 1}`, 'body', x, 0, panelWidth, h)); if (index > 0) hinges.push({ id: `hinge:body:${number}`, parentPanelId: `panel:body:${index}`, childPanelId: `panel:body:${number}`, start: [x, 0], end: [x, h], direction: 'valley', sequence: 0 }); x += panelWidth; });
  return buildTemplateDefinition({ id: 'template:sleeve:v1', name: 'Simple Sleeve', category: 'sleeve', generator: 'openpack-sleeve-v3-board', parameters, panels, hinges, rootPanelId: 'panel:body:1', options, material: paperboardMaterial(parameters.boardThickness) });
}
