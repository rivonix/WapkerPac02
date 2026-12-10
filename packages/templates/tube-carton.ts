import type { PackagingParameters } from '../packaging-format/src';
import {boardAllowances,flapSizing} from '../dieline/src/board-allowances.ts';
import {roundCutCorners} from '../geometry/src/round-cut-corners.ts';
import { buildTemplateDefinition, paperboardMaterial, polygon, rectangle, type HingeSpec, type PanelSpec, type TemplateGenerationOptions } from './shared.ts';

export type TubeStyle = 'straight-tuck' | 'reverse-tuck' | 'auto-lock' | 'snap-lock';

const chamfered = (id: string, label: string, x: number, y: number, width: number, depth: number, top: boolean, amount: number): PanelSpec => top
  ? polygon(id, label, 'flap', [[x, y + depth], [x + width, y + depth], [x + width - amount, y], [x + amount, y]])
  : polygon(id, label, 'flap', [[x, y], [x + width, y], [x + width - amount, y + depth], [x + amount, y + depth]]);

export function generateTubeCarton(style: TubeStyle, parameters: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, glueFlap: g } = parameters; const widths = [l, w, l, w]; const xPositions = [g, g + l, g + l + w, g + 2 * l + w];
  const lockStudy = style === 'auto-lock' || style === 'snap-lock';
  const t = parameters.boardThickness;
  const allowance=boardAllowances(parameters);
  const lidDepth = Math.max(w * .5, w - allowance.lidClearance);
  const tongueDepth = flapSizing(parameters).tuckDepth;
  const dustDepth = Math.min(w * .58, l * .3, h * .45);
  const bottomDepths = style === 'auto-lock' ? [w * .78, w * .62, w * .78, w * .62] : [w * .76, w * .58, w * .76, w * .58];
  const bodyY = lidDepth + tongueDepth; const bottomY = bodyY + h; const panels: PanelSpec[] = []; const hinges: HingeSpec[] = [];
  const addTuckEnd = (family: 'top' | 'bottom', majorIndex: number) => {
    const top = family === 'top', sign = top ? -1 : 1, y = top ? bodyY : bottomY;
    const sequence = top ? 4 : 1, direction = top ? 'valley' : 'mountain';
    const inset = allowance.tuckInset;
    for (const index of [1, 3]) {
      const x = xPositions[index], n = index + 1;
      const notch = allowance.dustNotch;
      const stub = Math.min(inset * .5, dustDepth * .2), chamfer = allowance.dustChamfer;
      // Relieve the receiving-wall edge so the tongue slides below, not through,
      // the dust flaps. Mirror the relief when the bottom lid moves to wall 3.
      let shape: Array<[number, number]> = [[x, y], [x + w, y], [x + w, y + sign * stub], [x + w - notch, y + sign * stub], [x + w - notch, y + sign * dustDepth], [x + chamfer, y + sign * dustDepth]];
      if ((index === 1) !== (majorIndex === 0)) shape = shape.map(([u, v]) => [2 * x + w - u, v]);
      panels.push(polygon(`panel:${family}:${n}`, `${top ? 'Top' : 'Bottom'} dust flap ${n}`, 'flap', shape));
      hinges.push({ id: `hinge:${family}:${n}`, parentPanelId: `panel:body:${n}`, childPanelId: `panel:${family}:${n}`, start: [x, y], end: [x + widths[index], y], direction, sequence });
    }
    const n = majorIndex + 1, x = xPositions[majorIndex], tongueY = y + sign * lidDepth;
    const lidId = `panel:${family}:${n}`, lidHingeId = `hinge:${family}:${n}`;
    panels.push(polygon(lidId, `${top ? 'Top' : 'Bottom'} tuck lid`, 'flap', [[x, y], [x + l, y], [x + l, tongueY], [x + l - inset, tongueY], [x + inset, tongueY], [x, tongueY]]));
    hinges.push({ id: lidHingeId, parentPanelId: `panel:body:${n}`, childPanelId: lidId, start: [x, y], end: [x + l, y], direction, sequence: sequence + 2 });
    panels.push(chamfered(`panel:tuck:${family}`, `${top ? 'Top' : 'Bottom'} inside tuck tongue`, x + inset, top ? tongueY - tongueDepth : tongueY, l - 2 * inset, tongueDepth, top, Math.min(8, l * .08, tongueDepth * .35)));
    hinges.push({ id: `hinge:tuck:${family}`, parentPanelId: lidId, childPanelId: `panel:tuck:${family}`, start: [x + inset, tongueY], end: [x + l - inset, tongueY], direction, sequence: sequence + 1, insertion: { lidHingeId, preFoldAngle: 125 } });
  };
  panels.push(polygon('panel:glue', 'Glue flap', 'glue', [[0, bodyY + allowance.glueBevel], [g, bodyY], [g, bottomY], [0, bottomY - allowance.glueBevel]]));
  hinges.push({ id: 'hinge:glue', parentPanelId: 'panel:body:1', childPanelId: 'panel:glue', start: [g, bodyY], end: [g, bottomY], direction: 'mountain', sequence: 0 });
  widths.forEach((panelWidth, index) => {
    const number = index + 1; const x = xPositions[index]; panels.push(rectangle(`panel:body:${number}`, `Body ${number}`, 'body', x, bodyY, panelWidth, h));
    if (index > 0) hinges.push({ id: `hinge:body:${number}`, parentPanelId: `panel:body:${index}`, childPanelId: `panel:body:${number}`, start: [x, bodyY], end: [x, bottomY], direction: 'valley', sequence: 0 });
    if (lockStudy) {
      const bottomDepth = bottomDepths[index]; const bottomLabel = `${style === 'auto-lock' ? 'Auto-lock' : 'Snap-lock'} study flap ${number}`;
      const chamfer = Math.min(panelWidth * (style === 'auto-lock' ? .22 : .14), bottomDepth * (style === 'auto-lock' ? .32 : .24));
      panels.push(chamfered(`panel:bottom:${number}`, bottomLabel, x, bottomY, panelWidth, bottomDepth, false, chamfer));
      hinges.push({ id: `hinge:bottom:${number}`, parentPanelId: `panel:body:${number}`, childPanelId: `panel:bottom:${number}`, start: [x, bottomY], end: [x + panelWidth, bottomY], direction: 'mountain', sequence: index % 2 ? 1 : index === 2 ? 2 : 3 });
    }
  });
  addTuckEnd('top', 0);
  if (!lockStudy) addTuckEnd('bottom', style === 'reverse-tuck' ? 2 : 0);
  const name = { 'straight-tuck': 'Straight Tuck End Carton', 'reverse-tuck': 'Reverse Tuck End Carton', 'auto-lock': 'Auto-Lock Bottom Carton', 'snap-lock': 'Snap-Lock Bottom Carton' }[style];
  const id = `template:${style}:v1`; const extraSegments = (style === 'auto-lock' || style === 'snap-lock') ? [0, 2].map((index) => ({ id: `score:${style}:${index + 1}`, semantic: 'score' as const, start: [xPositions[index] + widths[index] * .18, bottomY + bottomDepths[index] * .18] as [number, number], end: [xPositions[index] + widths[index] * .82, bottomY + bottomDepths[index] * .82] as [number, number] })) : [];
  const definition=buildTemplateDefinition({ id, name, category: 'folding-carton', generator: `openpack-${style}-v5-board`, parameters, panels, hinges, rootPanelId: 'panel:body:1', options, extraSegments, material: paperboardMaterial(parameters.boardThickness) });
  for(const family of ['top','bottom'])roundCutCorners(definition,`panel:tuck:${family}`,[2,3],allowance.cornerRadius);
  return definition;
}
