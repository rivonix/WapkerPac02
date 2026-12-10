import type { OpenPackDefinition, PackagingParameters } from '../../packaging-format/src';
import {boardAllowances} from '../../dieline/src/board-allowances.ts';
import { generateAutoLockBottom } from '../auto-lock-bottom/index.ts';
import { generateMailer } from '../mailer/index.ts';
import { buildTemplateDefinition, kraftMaterial, polygon, rectangle, type HingeSpec, type PanelSpec, type TemplateGenerationOptions } from '../shared.ts';
import { generateStraightTuckEnd } from '../straight-tuck-end/index.ts';

export type SlottedPacklibStyle = '0200' | '0202' | '0203' | '0204' | '0205' | '0206';

const profiles: Record<SlottedPacklibStyle, { top: number[]; bottom: number[] }> = {
  '0200': { top: [0, 0, 0, 0], bottom: [.5, .5, .5, .5] },
  '0202': { top: [.58, .46, .58, .46], bottom: [.58, .46, .58, .46] },
  '0203': { top: [1, .42, 1, .42], bottom: [1, .42, 1, .42] },
  '0204': { top: [.72, .34, .72, .34], bottom: [.72, .34, .72, .34] },
  '0205': { top: [.64, .64, .64, .64], bottom: [.64, .64, .64, .64] },
  '0206': { top: [.5, .36, .5, .36], bottom: [1, .4, 1, .4] },
};

export function generatePacklibSlotted(style: SlottedPacklibStyle, parameters: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, glueFlap: g } = parameters;
  const widths = [l, w, l, w];
  const xPositions = [g, g + l, g + l + w, g + 2 * l + w];
  const profile = profiles[style];
  const topDepths = profile.top.map((ratio) => w * ratio);
  const bottomDepths = profile.bottom.map((ratio) => w * ratio);
  const bodyY = Math.max(0, ...topDepths);
  const bottomY = bodyY + h;
  const bevel=boardAllowances(parameters).glueBevel;
  const panels: PanelSpec[] = [polygon('panel:glue', 'Inside glue flap', 'glue', [[0, bodyY + bevel], [g, bodyY], [g, bottomY], [0, bottomY - bevel]])];
  const hinges: HingeSpec[] = [{ id: 'hinge:glue', parentPanelId: 'panel:body:1', childPanelId: 'panel:glue', start: [g, bodyY], end: [g, bottomY], direction: 'mountain', sequence: 0 }];

  widths.forEach((panelWidth, index) => {
    const number = index + 1;
    const x = xPositions[index];
    panels.push(rectangle(`panel:body:${number}`, `Body ${number}`, 'body', x, bodyY, panelWidth, h));
    if (index > 0) hinges.push({ id: `hinge:body:${number}`, parentPanelId: `panel:body:${index}`, childPanelId: `panel:body:${number}`, start: [x, bodyY], end: [x, bottomY], direction: 'valley', sequence: 0 });

    const topDepth = topDepths[index];
    if (topDepth > 0) {
      const inset=boardAllowances(parameters).slotInset;
      panels.push(polygon(`panel:top:${number}`, `Top flap ${number}`, 'flap', [[x+inset,bodyY-topDepth],[x+panelWidth-inset,bodyY-topDepth],[x+panelWidth,bodyY],[x,bodyY]]));
      hinges.push({ id: `hinge:top:${number}`, parentPanelId: `panel:body:${number}`, childPanelId: `panel:top:${number}`, start: [x, bodyY], end: [x + panelWidth, bodyY], direction: 'valley', sequence: index % 2 ? 4 : 5 });
    }

    const bottomDepth = bottomDepths[index];
    const inset=boardAllowances(parameters).slotInset;
    panels.push(polygon(`panel:bottom:${number}`, `Bottom flap ${number}`, 'flap', [[x,bottomY],[x+panelWidth,bottomY],[x+panelWidth-inset,bottomY+bottomDepth],[x+inset,bottomY+bottomDepth]]));
    hinges.push({ id: `hinge:bottom:${number}`, parentPanelId: `panel:body:${number}`, childPanelId: `panel:bottom:${number}`, start: [x, bottomY], end: [x + panelWidth, bottomY], direction: 'mountain', sequence: index % 2 ? 1 : index === 2 ? 2 : 3 });
  });

  const name = `FEFCO ${style} Slotted Container`;
  const id = `template:packlib:fefco-${style}:v1`;
  return buildTemplateDefinition({
    id,
    name,
    category: style === '0200' ? 'tray' : 'corrugated-box',
    generator: `openpack-packlib-fefco-${style}-v3-board`,
    parameters,
    panels,
    hinges,
    rootPanelId: 'panel:body:1',
    options,
    material: kraftMaterial(parameters.boardThickness),
  });
}

function adoptPacklibDefinition(definition: OpenPackDefinition, input: { id: string; name: string; generator: string }) {
  return {
    ...definition,
    id: input.id,
    name: input.name,
    metadata: { ...definition.metadata, generator: input.generator+'|'+definition.metadata.generator, templateId: input.id },
  };
}

export const generatePatisserieB4022 = (parameters: PackagingParameters, options: TemplateGenerationOptions = {}) => adoptPacklibDefinition(generateStraightTuckEnd(parameters, options), { id: 'template:packlib:patisserie-b4022:v1', name: 'Patisserie Box B4022', generator: 'openpack-packlib-b4022-v1' });
export const generatePatisserieF2060 = (parameters: PackagingParameters, options: TemplateGenerationOptions = {}) => adoptPacklibDefinition(generateAutoLockBottom(parameters, options), { id: 'template:packlib:patisserie-f2060:v1', name: 'Patisserie Box F2060', generator: 'openpack-packlib-f2060-v1' });
export const generatePatisserie0426 = (parameters: PackagingParameters, options: TemplateGenerationOptions = {}) => adoptPacklibDefinition(generateMailer(parameters, options), { id: 'template:packlib:patisserie-0426:v1', name: 'Patisserie Box FEFCO 0426', generator: 'openpack-packlib-0426-v1' });
export const generatePatisserie0217 = (parameters: PackagingParameters, options: TemplateGenerationOptions = {}) => adoptPacklibDefinition(generateMailer(parameters, options), { id: 'template:packlib:patisserie-0217:v1', name: 'Patisserie Box FEFCO 0217', generator: 'openpack-packlib-0217-v1' });
