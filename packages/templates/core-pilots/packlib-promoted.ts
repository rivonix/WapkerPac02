import type { OpenPackDefinition, PackagingParameters } from '../../packaging-format/src/index.ts';
import {
  buildTemplateDefinition,
  kraftMaterial,
  paperboardMaterial,
  polygon,
  rectangle,
  type HingeSpec,
  type PanelSpec,
  type TemplateGenerationOptions,
} from '../shared.ts';
import { roundCutCorners } from '../../geometry/src/round-cut-corners.ts';
import { addTuckRelief } from '../mailer/relief.ts';

type XY = [number, number];

/** Split partial crease boundaries before segment deduplication so remaining
 * boundary segments stay CUT reliefs rather than overlapping creases. */
function split(panels: PanelSpec[], hinges: HingeSpec[]) {
  const points = [...panels.flatMap((p) => p.points), ...hinges.flatMap((h) => [h.start, h.end])];
  return panels.map((p) => ({
    ...p,
    points: p.points.flatMap((a, i) => {
      const b = p.points[(i + 1) % p.points.length];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = dx * dx + dy * dy;
      const ts = [
        0,
        ...points
          .filter((q) => Math.abs((q[0] - a[0]) * dy - (q[1] - a[1]) * dx) < 1e-7)
          .map((q) => ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / len)
          .filter((t) => t > 1e-8 && t < 1 - 1e-8),
      ].sort((u, v) => u - v);
      return ts
        .filter((t, idx) => idx === 0 || t - ts[idx - 1] > 1e-8)
        .map((t) => [a[0] + t * dx, a[1] + t * dy] as XY);
    }),
  }));
}

/** Add a validated 4-vertex axis-aligned rectangular cutout to a panel and
 * append its 4 cut segments to the OPD definition. */
function addRectCutout(
  d: OpenPackDefinition,
  panelId: string,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  prefix: string,
) {
  const panel = d.panels.find((item) => item.id === panelId)!;
  const minX = Math.min(x0, x1);
  const maxX = Math.max(x0, x1);
  const minY = Math.min(y0, y1);
  const maxY = Math.max(y0, y1);
  const minSide = Math.max(2.2 * d.parameters.boardThickness, 2);
  if (maxX - minX < minSide || maxY - minY < minSide) return;
  const hole = (
    [
      [minX, minY],
      [maxX, minY],
      [maxX, maxY],
      [minX, maxY],
    ] as XY[]
  ).map(([x, y], i) => ({ id: `${prefix}:${i}`, x, y }));
  panel.holes = [...(panel.holes ?? []), hole];
  const cuts = hole.map((start, i) => ({
    id: `cut:${prefix}:${i}`,
    semantic: 'cut' as const,
    start,
    end: hole[(i + 1) % hole.length],
  }));
  d.geometry.segments.push(...cuts);
  d.lineGroups.cut.push(...cuts.map((s) => s.id));
}

/** 1. SP 01 — Tall Dragée / Favor Gift Box (PackLib TreeNode 16042)
 * Clean-room caliper-aware upright gift box with 4 inside corner glue tabs,
 * flush hinged lid, proportional front tuck tongue, and finger relief. */
export function generateCoreSp01(p: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, boardThickness: t } = p;
  const c = Math.min(t, h / 10, w / 12, l / 12);
  const ht = c / 2;
  const sideH = h - ht;
  const sideInset = c;
  const tabDepth = Math.min(h * 0.38, l * 0.22, Math.max(t * 4, w * 0.4));
  const panels: PanelSpec[] = [
    rectangle('panel:base', 'Base', 'body', 0, 0, l, w),
    rectangle('panel:back', 'Back wall', 'body', 0, -h, l, h),
    rectangle('panel:front', 'Front wall', 'body', 0, w, l, h),
    rectangle('panel:left', 'Left wall', 'flap', -sideH, sideInset, sideH, w - 2 * sideInset),
    rectangle('panel:right', 'Right wall', 'flap', l, sideInset, sideH, w - 2 * sideInset),
  ];
  const hinges: HingeSpec[] = [
    { id: 'hinge:core:back', parentPanelId: 'panel:base', childPanelId: 'panel:back', start: [0, 0], end: [l, 0], direction: 'valley', sequence: 2 },
    { id: 'hinge:core:front', parentPanelId: 'panel:base', childPanelId: 'panel:front', start: [0, w], end: [l, w], direction: 'mountain', sequence: 2 },
    { id: 'hinge:core:left', parentPanelId: 'panel:base', childPanelId: 'panel:left', start: [0, sideInset], end: [0, w - sideInset], direction: 'mountain', sequence: 1 },
    { id: 'hinge:core:right', parentPanelId: 'panel:base', childPanelId: 'panel:right', start: [l, sideInset], end: [l, w - sideInset], direction: 'valley', sequence: 1 },
  ];
  for (const side of ['left', 'right'] as const) {
    for (const end of ['back', 'front'] as const) {
      const right = side === 'right';
      const front = end === 'front';
      const y = front ? w - sideInset : sideInset;
      const s = front ? 1 : -1;
      const x1 = right ? l + c : -sideH + c;
      const x2 = right ? l + sideH - c : -c;
      const bevel = Math.min(ht * 2, Math.abs(x2 - x1) * 0.15, tabDepth * 0.2);
      const id = `panel:tab:${side}-${end}`;
      panels.push(
        polygon(id, `${side} ${end} inside glue tab`, 'glue', [
          [x1, y],
          [x2, y],
          [x2 - bevel, y + s * tabDepth],
          [x1 + bevel, y + s * tabDepth],
        ]),
      );
      hinges.push({
        id: `hinge:core:tab:${side}-${end}`,
        parentPanelId: `panel:${side}`,
        childPanelId: id,
        start: [x1, y],
        end: [x2, y],
        direction: front ? 'mountain' : 'valley',
        sequence: 0,
      });
    }
  }
  const lidDepth = w - c;
  const tuckDepth = Math.min(h - 2 * c, h * 0.34, w * 0.68, Math.max(t * 4, 16));
  const y = -h - lidDepth;
  const inset = Math.min(l * 0.28, tabDepth + c);
  panels.push(rectangle('panel:lid', 'Hinged top lid', 'body', 0, y, l, lidDepth));
  panels.push(
    polygon('panel:tuck', 'Front tuck tongue', 'flap', [
      [inset + c, y - tuckDepth],
      [l - inset - c, y - tuckDepth],
      [l - inset, y],
      [inset, y],
    ]),
  );
  hinges.push(
    { id: 'hinge:core:lid', parentPanelId: 'panel:back', childPanelId: 'panel:lid', start: [0, -h], end: [l, -h], direction: 'valley', sequence: 4 },
    { id: 'hinge:core:tuck', parentPanelId: 'panel:lid', childPanelId: 'panel:tuck', start: [inset, y], end: [l - inset, y], direction: 'valley', sequence: 3, insertion: { lidHingeId: 'hinge:core:lid', preFoldAngle: 125 } },
  );
  const d = buildTemplateDefinition({
    id: 'template:packlib-core:sp01:v2',
    name: 'SP 01 Dragée Gift Box',
    category: 'folding-carton',
    generator: 'openpack-core-sp01-dragee-v2',
    parameters: p,
    panels: split(panels, hinges),
    hinges,
    rootPanelId: 'panel:base',
    options,
    material: paperboardMaterial(t),
  });
  d.hinges = d.hinges.map((hSpec) => ({ ...hSpec, thicknessOffset: 0 }));
  return addTuckRelief(d);
}

/** 2. FTB 01 — Flat Corrugated Transport Box (PackLib TreeNode 16050)
 * Low-profile corrugated flat shipper with symmetrical 2-level neutral scores,
 * tapered trapezoidal bracing inner dust flaps, flush meeting outer flaps, and
 * beveled inside return glue lap. */
export function generateCoreFtb01(p: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, boardThickness: t, glueFlap: g } = p;
  const c = Math.min(t, h / 10, w / 12, l / 12);
  const ht = c / 2;
  const widths = [l, w, l, w - t];
  const xs = [0, l, l + w, 2 * l + w];
  const panels: PanelSpec[] = [];
  const hinges: HingeSpec[] = [];
  for (let i = 0; i < 4; i++) {
    const x = xs[i];
    const width = widths[i];
    const n = i + 1;
    const top = i % 2 ? c : 0;
    const bottom = i % 2 ? h - c : h;
    panels.push(rectangle(`panel:body:${n}`, `Wall ${n}`, 'body', x, top, width, bottom - top));
    if (i) {
      hinges.push({
        id: `hinge:core:body:${n}`,
        parentPanelId: `panel:body:${i}`,
        childPanelId: `panel:body:${n}`,
        start: [x, c],
        end: [x, h - c],
        direction: 'valley',
        sequence: 1,
      });
    }
  }
  const gx = xs[3] + widths[3];
  const glueInset = Math.min(h * 0.14, Math.max(2 * c, t * 2));
  const glueBevel = Math.min((h - 2 * glueInset) * 0.18, g * 0.35, 10);
  panels.push(
    polygon('panel:glue', 'Inside return glue lap', 'glue', [
      [gx, glueInset],
      [gx + g, glueInset + glueBevel],
      [gx + g, h - glueInset - glueBevel],
      [gx, h - glueInset],
    ]),
  );
  hinges.push({
    id: 'hinge:core:glue',
    parentPanelId: 'panel:body:4',
    childPanelId: 'panel:glue',
    start: [gx, glueInset],
    end: [gx, h - glueInset],
    direction: 'valley',
    sequence: 0,
  });

  const innerDepth = Math.min(w * 0.48, l * 0.46) - ht;
  const outerDepth = w / 2 - Math.min(0.04, t * 0.02);

  for (const end of ['bottom', 'top'] as const) {
    const top = end === 'top';
    const sgn = top ? -1 : 1;
    const dir = top ? 'valley' : 'mountain';
    const innerSeq = top ? 4 : 2;
    const outerSeq = top ? 5 : 3;
    for (const i of [1, 3]) {
      const x = xs[i] + ht;
      const span = widths[i] - 2 * ht;
      const y = top ? c : h - c;
      const taper = Math.min(span * 0.16, innerDepth * 0.25);
      panels.push(
        polygon(`panel:${end}:${i + 1}`, `${end} bracing dust flap ${i + 1}`, 'flap', [
          [x, y],
          [x + span, y],
          [x + span - taper, y + sgn * innerDepth],
          [x + taper, y + sgn * innerDepth],
        ]),
      );
      hinges.push({
        id: `hinge:core:${end}:${i + 1}`,
        parentPanelId: `panel:body:${i + 1}`,
        childPanelId: `panel:${end}:${i + 1}`,
        start: [x, y],
        end: [x + span, y],
        direction: dir,
        sequence: innerSeq,
      });
    }
    for (const i of [0, 2]) {
      const x = xs[i] + ht;
      const span = widths[i] - 2 * ht;
      const y = top ? 0 : h;
      panels.push(
        polygon(`panel:${end}:${i + 1}`, `${end} outer transport flap ${i + 1}`, 'flap', [
          [x, y],
          [x + span, y],
          [x + span, y + sgn * outerDepth],
          [x, y + sgn * outerDepth],
        ]),
      );
      hinges.push({
        id: `hinge:core:${end}:${i + 1}`,
        parentPanelId: `panel:body:${i + 1}`,
        childPanelId: `panel:${end}:${i + 1}`,
        start: [x, y],
        end: [x + span, y],
        direction: dir,
        sequence: outerSeq,
      });
    }
  }
  const d = buildTemplateDefinition({
    id: 'template:packlib-core:ftb01:v2',
    name: 'FTB 01 Flat Transport Box',
    category: 'corrugated-box',
    generator: 'openpack-core-ftb01-transport-v2',
    parameters: p,
    panels: split(panels, hinges),
    hinges,
    rootPanelId: 'panel:body:1',
    options,
    material: kraftMaterial(t),
  });
  d.hinges = d.hinges.map((hSpec) => ({ ...hSpec, thicknessOffset: 0 }));
  return d;
}

/** 3. Bottle Packaging 01 — Tall Reverse-Tuck Bottle Carton with Internal Die-Cut
 * Bottle-Neck Stabilizer Collar (PackLib TreeNode 16058).
 * Wall 2 carries a full-span caliper-stepped neck stabilizer collar with a
 * validated rectangular neck cutout; Wall 4 provides a counter-support dust flap
 * stepped one caliper below; top & bottom lids close flush in reverse-tuck order. */
export function generateCoreBottle01(p: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, boardThickness: t, glueFlap: g } = p;
  const c = Math.min(t, h / 14, w / 12, l / 12);
  const ht = c / 2;
  const widths = [l, w, l, w - t];
  const xs = [0, l, l + w, 2 * l + w];
  const lidDepth = w - t;
  const tongueDepth = Math.min(h * 0.24, (h - 6 * c) * 0.36, lidDepth * 0.48, Math.max(14, w * 0.34));
  const panels: PanelSpec[] = [];
  const hinges: HingeSpec[] = [];

  for (let i = 0; i < 4; i++) {
    const x = xs[i];
    const width = widths[i];
    const n = i + 1;
    // Wall 4 top stepped by 2*c so its support flap sits flush under Wall 2's neck collar (at c)
    const top = i === 1 ? c : i === 3 ? 2 * c : 0;
    const bottom = i % 2 ? h - c : h;
    panels.push(rectangle(`panel:body:${n}`, `Body ${n}`, 'body', x, top, width, bottom - top));
    if (i) {
      const hingeTop = i === 3 ? 2 * c : c;
      hinges.push({
        id: `hinge:core:body:${n}`,
        parentPanelId: `panel:body:${i}`,
        childPanelId: `panel:body:${n}`,
        start: [x, hingeTop],
        end: [x, h - c],
        direction: 'valley',
        sequence: 1,
      });
    }
  }

  const gx = xs[3] + widths[3];
  const glueEnd = Math.max(tongueDepth + c, 3 * c);
  panels.push(
    polygon('panel:glue', 'Inside return glue lap', 'glue', [
      [gx, glueEnd],
      [gx + g, glueEnd + c],
      [gx + g, h - glueEnd - c],
      [gx, h - glueEnd],
    ]),
  );
  hinges.push({
    id: 'hinge:core:glue',
    parentPanelId: 'panel:body:4',
    childPanelId: 'panel:glue',
    start: [gx, glueEnd],
    end: [gx, h - glueEnd],
    direction: 'valley',
    sequence: 0,
  });

  // Exact tongue entry sweep clearance on top and bottom
  const sweep = Math.max(0, w - Math.sqrt(Math.max(0, lidDepth * lidDepth - Math.max(0, tongueDepth - ht) ** 2)));

  // TOP: Wall 4 support dust flap (seq 4, y=2c) -> Wall 2 neck stabilizer collar (seq 5, y=c) -> top tuck (seq 6) -> top lid (seq 7)
  {
    const x4 = xs[3] + ht;
    const span4 = widths[3] - 2 * ht;
    const y4 = 2 * c;
    const supportDepth = Math.min(w * 0.44, l * 0.34);
    const notch4 = Math.max(2 * c, Math.min(span4 * 0.32, sweep + 1.5 * c));
    const bevel4 = Math.min((span4 - notch4) * 0.2, supportDepth * 0.2, 8);
    // Wall 4 is opposite Wall 2; top lid hinges on Wall 1, tucks into Wall 3 (right side of Wall 4 when flat is x4)
    const pts4: XY[] = [
      [x4, y4],
      [x4 + span4, y4],
      [x4 + span4, y4 - supportDepth],
      [x4 + notch4 + bevel4, y4 - supportDepth],
      [x4 + notch4, y4 - c],
      [x4, y4 - c],
    ];
    panels.push(polygon('panel:top:4', 'Top support dust flap', 'flap', pts4));
    hinges.push({
      id: 'hinge:core:top:4',
      parentPanelId: 'panel:body:4',
      childPanelId: 'panel:top:4',
      start: [x4, y4],
      end: [x4 + span4, y4],
      direction: 'valley',
      sequence: 4,
    });
  }

  // Wall 2: Full-span internal bottle-neck stabilizer collar (y = c, seq 5)
  const collarX = xs[1] + ht;
  const collarSpan = widths[1] - 2 * ht;
  const collarY = c;
  const collarDepth = Math.max(l * 0.78, l - 2 * c);
  const collarNotch = Math.max(2 * c, Math.min(collarSpan * 0.26, sweep + 1.5 * c));
  const collarBevel = Math.min((collarSpan - collarNotch) * 0.16, collarDepth * 0.12, 6);
  const collarPts: XY[] = [
    [collarX, collarY],
    [collarX + collarSpan, collarY],
    [collarX + collarSpan, collarY - c],
    [collarX + collarSpan - collarNotch, collarY - c],
    [collarX + collarSpan - collarNotch, collarY - collarDepth],
    [collarX + collarBevel, collarY - collarDepth],
  ];
  panels.push(polygon('panel:top:2', 'Internal bottle-neck collar', 'flap', collarPts));
  hinges.push({
    id: 'hinge:core:top:2',
    parentPanelId: 'panel:body:2',
    childPanelId: 'panel:top:2',
    start: [collarX, collarY],
    end: [collarX + collarSpan, collarY],
    direction: 'valley',
    sequence: 5,
  });

  // Top Lid + Tuck Tongue on Wall 1
  {
    const x = xs[0] + ht;
    const span = l - 2 * ht;
    const y = 0;
    const tongueY = y - lidDepth;
    const inset = c;
    panels.push(
      polygon('panel:top:1', 'Top lid', 'flap', [
        [x, y],
        [x + span, y],
        [x + span, tongueY],
        [x + span - inset, tongueY],
        [x + inset, tongueY],
        [x, tongueY],
      ]),
    );
    panels.push(
      polygon('panel:tuck:top', 'Top inside tuck tongue', 'flap', [
        [x + inset, tongueY],
        [x + span - inset, tongueY],
        [x + span - inset - c, tongueY - tongueDepth],
        [x + inset + c, tongueY - tongueDepth],
      ]),
    );
    hinges.push(
      { id: 'hinge:core:top:1', parentPanelId: 'panel:body:1', childPanelId: 'panel:top:1', start: [x, y], end: [x + span, y], direction: 'valley', sequence: 7 },
      { id: 'hinge:core:tuck:top', parentPanelId: 'panel:top:1', childPanelId: 'panel:tuck:top', start: [x + inset, tongueY], end: [x + span - inset, tongueY], direction: 'valley', sequence: 6, insertion: { lidHingeId: 'hinge:core:top:1', preFoldAngle: 125 } },
    );
  }

  // BOTTOM: Reverse-Tuck bottom dust flaps on Walls 2 & 4 + bottom lid on Wall 3
  for (const i of [1, 3]) {
    const x = xs[i] + ht;
    const span = widths[i] - 2 * ht;
    const y = h - c;
    const depth = Math.min(w * 0.72, l * 0.44);
    const notch = Math.max(2 * c, Math.min(span * 0.35, sweep + 1.5 * c));
    const outerBevel = Math.min((span - notch) * 0.2, depth * 0.18, 8);
    let points: XY[] = [
      [x, y],
      [x + span, y],
      [x + span, y + c],
      [x + span - notch, y + c],
      [x + span - notch, y + depth],
      [x + outerBevel, y + depth],
    ];
    if (i === 1) points = points.map(([u, v]) => [2 * x + span - u, v]);
    panels.push(polygon(`panel:bottom:${i + 1}`, `Bottom dust flap ${i + 1}`, 'flap', points));
    hinges.push({
      id: `hinge:core:bottom:${i + 1}`,
      parentPanelId: `panel:body:${i + 1}`,
      childPanelId: `panel:bottom:${i + 1}`,
      start: [x, y],
      end: [x + span, y],
      direction: 'mountain',
      sequence: 2,
    });
  }
  {
    const x = xs[2] + ht;
    const span = l - 2 * ht;
    const y = h;
    const tongueY = y + lidDepth;
    const inset = c;
    panels.push(
      polygon('panel:bottom:3', 'Bottom reverse lid', 'flap', [
        [x, y],
        [x + span, y],
        [x + span, tongueY],
        [x + span - inset, tongueY],
        [x + inset, tongueY],
        [x, tongueY],
      ]),
    );
    panels.push(
      polygon('panel:tuck:bottom', 'Bottom inside tuck tongue', 'flap', [
        [x + inset, tongueY],
        [x + span - inset, tongueY],
        [x + span - inset - c, tongueY + tongueDepth],
        [x + inset + c, tongueY + tongueDepth],
      ]),
    );
    hinges.push(
      { id: 'hinge:core:bottom:3', parentPanelId: 'panel:body:3', childPanelId: 'panel:bottom:3', start: [x, y], end: [x + span, y], direction: 'mountain', sequence: 3 },
      { id: 'hinge:core:tuck:bottom', parentPanelId: 'panel:bottom:3', childPanelId: 'panel:tuck:bottom', start: [x + inset, tongueY], end: [x + span - inset, tongueY], direction: 'mountain', sequence: 2, insertion: { lidHingeId: 'hinge:core:bottom:3', preFoldAngle: 125 } },
    );
  }

  const d = buildTemplateDefinition({
    id: 'template:packlib-core:bottle-01:v2',
    name: 'Bottle Packaging 01',
    category: 'folding-carton',
    generator: 'openpack-core-bottle-01-v2|rectangular-window-v1',
    parameters: p,
    panels: split(panels, hinges),
    hinges,
    rootPanelId: 'panel:body:1',
    options,
    material: paperboardMaterial(t),
  });
  d.hinges = d.hinges.map((hSpec) => ({ ...hSpec, thicknessOffset: 0 }));
  for (const end of ['top', 'bottom']) roundCutCorners(d, `panel:tuck:${end}`, [2, 3], Math.min(t * 0.8, 1));

  // Cut the validated rectangular bottle-neck stabilizer opening inside panel:top:2
  const usableX0 = collarX + collarBevel;
  const usableX1 = collarX + collarSpan - collarNotch;
  const usableW = usableX1 - usableX0;
  const usableH = collarDepth - c;
  const marginX = Math.max(6, t * 4, usableW * 0.22);
  const marginY = Math.max(8, t * 4, usableH * 0.24);
  if (usableW - 2 * marginX >= Math.max(8, 3 * t) && usableH - 2 * marginY >= Math.max(8, 3 * t)) {
    addRectCutout(
      d,
      'panel:top:2',
      usableX0 + marginX,
      collarY - collarDepth + marginY,
      usableX1 - marginX,
      collarY - c - marginY,
      'collar',
    );
  }
  return d;
}

/** 4. Patisserie_box_07 — French Bakery Cake Carry Box (PackLib TreeNode 16080)
 * Rectangular pastry carry carton with symmetrical 2-level slotted bottom,
 * tapered top dust flaps, flush meeting top half-lids, and twin upright
 * center carry handles (back-to-back at exact 1*t separation) with die-cut
 * rectangular finger-grip cutouts. */
export function generateCorePatisserie07(p: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, boardThickness: t, glueFlap: g } = p;
  const c = Math.min(t, h / 12, w / 12, l / 12);
  const ht = c / 2;
  const widths = [l, w, l, w - t];
  const xs = [0, l, l + w, 2 * l + w];
  const panels: PanelSpec[] = [];
  const hinges: HingeSpec[] = [];

  for (let i = 0; i < 4; i++) {
    const x = xs[i];
    const width = widths[i];
    const n = i + 1;
    const top = i % 2 ? c : 0;
    const bottom = i % 2 ? h - c : h;
    panels.push(rectangle(`panel:body:${n}`, `Wall ${n}`, 'body', x, top, width, bottom - top));
    if (i) {
      hinges.push({
        id: `hinge:core:body:${n}`,
        parentPanelId: `panel:body:${i}`,
        childPanelId: `panel:body:${n}`,
        start: [x, c],
        end: [x, h - c],
        direction: 'valley',
        sequence: 1,
      });
    }
  }

  const gx = xs[3] + widths[3];
  const glueInset = Math.max(2 * c, t * 2);
  const glueBevel = Math.min((h - 2 * glueInset) * 0.16, g * 0.35, 6);
  panels.push(
    polygon('panel:glue', 'Inside return glue lap', 'glue', [
      [gx, glueInset],
      [gx + g, glueInset + glueBevel],
      [gx + g, h - glueInset - glueBevel],
      [gx, h - glueInset],
    ]),
  );
  hinges.push({
    id: 'hinge:core:glue',
    parentPanelId: 'panel:body:4',
    childPanelId: 'panel:glue',
    start: [gx, glueInset],
    end: [gx, h - glueInset],
    direction: 'valley',
    sequence: 0,
  });

  const dustDepth = Math.min(w * 0.48, l * 0.42) - ht;
  const bottomMajor = w / 2 - Math.min(0.04, t * 0.02);

  // BOTTOM: Symmetrical 2-level slotted pastry bottom
  for (const i of [1, 3]) {
    const x = xs[i] + ht;
    const span = widths[i] - 2 * ht;
    const y = h - c;
    const taper = Math.min(span * 0.14, dustDepth * 0.22);
    panels.push(
      polygon(`panel:bottom:${i + 1}`, `Bottom inner flap ${i + 1}`, 'flap', [
        [x, y],
        [x + span, y],
        [x + span - taper, y + dustDepth],
        [x + taper, y + dustDepth],
      ]),
    );
    hinges.push({
      id: `hinge:core:bottom:${i + 1}`,
      parentPanelId: `panel:body:${i + 1}`,
      childPanelId: `panel:bottom:${i + 1}`,
      start: [x, y],
      end: [x + span, y],
      direction: 'mountain',
      sequence: 2,
    });
  }
  for (const i of [0, 2]) {
    const x = xs[i] + ht;
    const span = widths[i] - 2 * ht;
    const y = h;
    panels.push(
      polygon(`panel:bottom:${i + 1}`, `Bottom major flap ${i + 1}`, 'flap', [
        [x, y],
        [x + span, y],
        [x + span, y + bottomMajor],
        [x, y + bottomMajor],
      ]),
    );
    hinges.push({
      id: `hinge:core:bottom:${i + 1}`,
      parentPanelId: `panel:body:${i + 1}`,
      childPanelId: `panel:bottom:${i + 1}`,
      start: [x, y],
      end: [x + span, y],
      direction: 'mountain',
      sequence: 3,
    });
  }

  // TOP: Tapered dust flaps (seq 4) + pre-folded outward carry handles (seq 5) + closing half-lids (seq 6)
  for (const i of [1, 3]) {
    const x = xs[i] + ht;
    const span = widths[i] - 2 * ht;
    const y = c;
    const taper = Math.min(span * 0.16, dustDepth * 0.24);
    panels.push(
      polygon(`panel:top:${i + 1}`, `Top dust flap ${i + 1}`, 'flap', [
        [x, y],
        [x + span, y],
        [x + span - taper, y - dustDepth],
        [x + taper, y - dustDepth],
      ]),
    );
    hinges.push({
      id: `hinge:core:top:${i + 1}`,
      parentPanelId: `panel:body:${i + 1}`,
      childPanelId: `panel:top:${i + 1}`,
      start: [x, y],
      end: [x + span, y],
      direction: 'valley',
      sequence: 4,
    });
  }

  const handleH = Math.max(18, Math.min(h * 0.42, w * 0.28, 38));
  const handleMeta: Array<{ id: string; x0: number; x1: number; y0: number; y1: number }> = [];
  for (const i of [0, 2]) {
    const x = xs[i] + ht;
    const span = widths[i] - 2 * ht;
    const y = 0;
    // Wall 1 reaches w/2; Wall 3 reaches w/2 - t so twin handles stand back-to-back at exact 1*t separation
    const lidD = i === 0 ? w / 2 : w / 2 - t;
    const lidId = `panel:top:${i + 1}`;
    const handleId = `panel:handle:${i + 1}`;
    const hy = -lidD;
    const hInset = Math.min(span * 0.14, 18);
    const shoulder = Math.min(handleH * 0.24, (span - 2 * hInset) * 0.12, 8);
    panels.push(
      polygon(lidId, `Top half-lid ${i + 1}`, 'flap', [
        [x, y],
        [x + span, y],
        [x + span, hy],
        [x + span - hInset, hy],
        [x + hInset, hy],
        [x, hy],
      ]),
    );
    panels.push(
      polygon(handleId, `Carry handle ${i + 1}`, 'flap', [
        [x + hInset, hy],
        [x + span - hInset, hy],
        [x + span - hInset - shoulder, hy - handleH],
        [x + hInset + shoulder, hy - handleH],
      ]),
    );
    hinges.push(
      { id: `hinge:core:top:${i + 1}`, parentPanelId: `panel:body:${i + 1}`, childPanelId: lidId, start: [x, y], end: [x + span, y], direction: 'valley', sequence: 6 },
      { id: `hinge:core:handle:${i + 1}`, parentPanelId: lidId, childPanelId: handleId, start: [x + hInset, hy], end: [x + span - hInset, hy], direction: 'mountain', sequence: 5 },
    );
    handleMeta.push({
      id: handleId,
      x0: x + hInset + shoulder,
      x1: x + span - hInset - shoulder,
      y0: hy - handleH,
      y1: hy,
    });
  }

  const d = buildTemplateDefinition({
    id: 'template:packlib-core:patisserie-07:v2',
    name: 'Patisserie Box 07 Carry Carton',
    category: 'folding-carton',
    generator: 'openpack-core-patisserie-07-v2|rectangular-window-v1',
    parameters: p,
    panels: split(panels, hinges),
    hinges,
    rootPanelId: 'panel:body:1',
    options,
    material: paperboardMaterial(t),
  });
  d.hinges = d.hinges.map((hSpec) => ({ ...hSpec, thicknessOffset: 0 }));

  for (const hm of handleMeta) {
    const hw = hm.x1 - hm.x0;
    const hh = hm.y1 - hm.y0;
    const mx = Math.max(hw * 0.24, t * 5, 10);
    const my = Math.max(hh * 0.28, t * 4, 5);
    if (hw - 2 * mx >= Math.max(12, 3 * t) && hh - 2 * my >= Math.max(6, 2.5 * t)) {
      addRectCutout(d, hm.id, hm.x0 + mx, hm.y0 + my, hm.x1 - mx, hm.y1 - my, `grip-${hm.id.slice(-1)}`);
    }
  }
  return d;
}

/** 5. Patisserie_box_08_v1 — Seal-End Bakery Box with Twin Carry Tabs (PackLib TreeNode 16085)
 * Features a heavy-duty 3-layer staggered seal-end bottom (minor dust flaps ->
 * inner seal flap -> full-width outer seal flap) and twin tapered upright
 * pastry carry tabs with rectangular grip cutouts on top. */
export function generateCorePatisserie08(p: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, boardThickness: t, glueFlap: g } = p;
  const c = Math.min(t, h / 14, w / 12, l / 12);
  const ht = c / 2;
  const widths = [l, w, l, w - t];
  const xs = [0, l, l + w, 2 * l + w];
  const panels: PanelSpec[] = [];
  const hinges: HingeSpec[] = [];

  for (let i = 0; i < 4; i++) {
    const x = xs[i];
    const width = widths[i];
    const n = i + 1;
    const top = i % 2 ? c : 0;
    // Seal-end bottom: minor walls (2,4) at h-2c, inner seal wall (1) at h-c, outer seal wall (3) at h
    const bottom = i % 2 ? h - 2 * c : i === 0 ? h - c : h;
    panels.push(rectangle(`panel:body:${n}`, `Wall ${n}`, 'body', x, top, width, bottom - top));
    if (i) {
      const hingeBottom = Math.min(
        i - 1 === 0 ? h - c : (i - 1) % 2 ? h - 2 * c : h,
        bottom,
      );
      hinges.push({
        id: `hinge:core:body:${n}`,
        parentPanelId: `panel:body:${i}`,
        childPanelId: `panel:body:${n}`,
        start: [x, c],
        end: [x, hingeBottom],
        direction: 'valley',
        sequence: 1,
      });
    }
  }

  const gx = xs[3] + widths[3];
  const glueInset = Math.max(3 * c, t * 2.5);
  const glueBevel = Math.min((h - 2 * glueInset) * 0.16, g * 0.35, 6);
  panels.push(
    polygon('panel:glue', 'Inside return glue lap', 'glue', [
      [gx, glueInset],
      [gx + g, glueInset + glueBevel],
      [gx + g, h - glueInset - glueBevel],
      [gx, h - glueInset],
    ]),
  );
  hinges.push({
    id: 'hinge:core:glue',
    parentPanelId: 'panel:body:4',
    childPanelId: 'panel:glue',
    start: [gx, glueInset],
    end: [gx, h - glueInset],
    direction: 'valley',
    sequence: 0,
  });

  // BOTTOM: 3-Layer Staggered Heavy-Duty Seal-End Bottom
  const botDustDepth = Math.min(w * 0.45, l * 0.40) - ht;
  for (const i of [1, 3]) {
    const x = xs[i] + ht;
    const span = widths[i] - 2 * ht;
    const y = h - 2 * c;
    panels.push(
      polygon(`panel:bottom:${i + 1}`, `Seal-end minor flap ${i + 1}`, 'flap', [
        [x, y],
        [x + span, y],
        [x + span - c, y + botDustDepth],
        [x + c, y + botDustDepth],
      ]),
    );
    hinges.push({
      id: `hinge:core:bottom:${i + 1}`,
      parentPanelId: `panel:body:${i + 1}`,
      childPanelId: `panel:bottom:${i + 1}`,
      start: [x, y],
      end: [x + span, y],
      direction: 'mountain',
      sequence: 2,
    });
  }
  // Inner seal flap on Wall 1 (y = h - c, seq 3)
  {
    const x = xs[0] + ht;
    const span = l - 2 * ht;
    const y = h - c;
    const innerSeal = Math.max(w * 0.68, w - 2 * c - Math.max(12, w * 0.18));
    panels.push(
      polygon('panel:bottom:1', 'Inner bottom seal flap', 'flap', [
        [x, y],
        [x + span, y],
        [x + span - c, y + innerSeal],
        [x + c, y + innerSeal],
      ]),
    );
    hinges.push({
      id: 'hinge:core:bottom:1',
      parentPanelId: 'panel:body:1',
      childPanelId: 'panel:bottom:1',
      start: [x, y],
      end: [x + span, y],
      direction: 'mountain',
      sequence: 3,
    });
  }
  // Outer full-width seal flap on Wall 3 (y = h, seq 4)
  {
    const x = xs[2] + ht;
    const span = l - 2 * ht;
    const y = h;
    const outerSeal = w - t;
    panels.push(
      polygon('panel:bottom:3', 'Outer full-overlap seal bottom', 'flap', [
        [x, y],
        [x + span, y],
        [x + span, y + outerSeal],
        [x, y + outerSeal],
      ]),
    );
    hinges.push({
      id: 'hinge:core:bottom:3',
      parentPanelId: 'panel:body:3',
      childPanelId: 'panel:bottom:3',
      start: [x, y],
      end: [x + span, y],
      direction: 'mountain',
      sequence: 4,
    });
  }

  // TOP: Tapered dust flaps (seq 5) + narrow-profile twin upright carry tabs (seq 6) + top half-lids (seq 7)
  const topDustDepth = Math.min(w * 0.48, l * 0.42) - ht;
  for (const i of [1, 3]) {
    const x = xs[i] + ht;
    const span = widths[i] - 2 * ht;
    const y = c;
    const taper = Math.min(span * 0.16, topDustDepth * 0.24);
    panels.push(
      polygon(`panel:top:${i + 1}`, `Top dust flap ${i + 1}`, 'flap', [
        [x, y],
        [x + span, y],
        [x + span - taper, y - topDustDepth],
        [x + taper, y - topDustDepth],
      ]),
    );
    hinges.push({
      id: `hinge:core:top:${i + 1}`,
      parentPanelId: `panel:body:${i + 1}`,
      childPanelId: `panel:top:${i + 1}`,
      start: [x, y],
      end: [x + span, y],
      direction: 'valley',
      sequence: 5,
    });
  }

  const handleH = Math.max(18, Math.min(h * 0.36, w * 0.28, 36));
  const handleMeta: Array<{ id: string; x0: number; x1: number; y0: number; y1: number }> = [];
  for (const i of [0, 2]) {
    const x = xs[i] + ht;
    const span = widths[i] - 2 * ht;
    const y = 0;
    const lidD = i === 0 ? w / 2 : w / 2 - t;
    const lidId = `panel:top:${i + 1}`;
    const handleId = `panel:handle:${i + 1}`;
    const hy = -lidD;
    const hInset = Math.min(span * 0.20, 28);
    const shoulder = Math.min(handleH * 0.32, (span - 2 * hInset) * 0.16, 10);
    panels.push(
      polygon(lidId, `Top half-lid ${i + 1}`, 'flap', [
        [x, y],
        [x + span, y],
        [x + span, hy],
        [x + span - hInset, hy],
        [x + hInset, hy],
        [x, hy],
      ]),
    );
    panels.push(
      polygon(handleId, `Top carry tab ${i + 1}`, 'flap', [
        [x + hInset, hy],
        [x + span - hInset, hy],
        [x + span - hInset - shoulder, hy - handleH],
        [x + hInset + shoulder, hy - handleH],
      ]),
    );
    hinges.push(
      { id: `hinge:core:top:${i + 1}`, parentPanelId: `panel:body:${i + 1}`, childPanelId: lidId, start: [x, y], end: [x + span, y], direction: 'valley', sequence: 7 },
      { id: `hinge:core:handle:${i + 1}`, parentPanelId: lidId, childPanelId: handleId, start: [x + hInset, hy], end: [x + span - hInset, hy], direction: 'mountain', sequence: 6 },
    );
    handleMeta.push({
      id: handleId,
      x0: x + hInset + shoulder,
      x1: x + span - hInset - shoulder,
      y0: hy - handleH,
      y1: hy,
    });
  }

  const d = buildTemplateDefinition({
    id: 'template:packlib-core:patisserie-08:v2',
    name: 'Patisserie Box 08 Seal-End',
    category: 'folding-carton',
    generator: 'openpack-core-patisserie-08-v2|rectangular-window-v1',
    parameters: p,
    panels: split(panels, hinges),
    hinges,
    rootPanelId: 'panel:body:1',
    options,
    material: paperboardMaterial(t),
  });
  d.hinges = d.hinges.map((hSpec) => ({ ...hSpec, thicknessOffset: 0 }));

  for (const hm of handleMeta) {
    const hw = hm.x1 - hm.x0;
    const hh = hm.y1 - hm.y0;
    const mx = Math.max(hw * 0.22, t * 5, 9);
    const my = Math.max(hh * 0.28, t * 4, 5);
    if (hw - 2 * mx >= Math.max(10, 3 * t) && hh - 2 * my >= Math.max(6, 2.5 * t)) {
      addRectCutout(d, hm.id, hm.x0 + mx, hm.y0 + my, hm.x1 - mx, hm.y1 - my, `grip-${hm.id.slice(-1)}`);
    }
  }
  return d;
}

/** 6. Patisserie_box_09 — One-Piece Seamless-Base Cake Carrier (PackLib TreeNode 16088)
 * Continuous leak-free 1-piece square/rectangular cake base with 4 inside corner
 * glue tabs, caliper-stepped side dust wings, flush meeting front/back top lids,
 * and twin upright die-cut carry handles. */
export function generateCorePatisserie09(p: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, boardThickness: t } = p;
  const c = Math.min(t, h / 10, w / 12, l / 12);
  const ht = c / 2;
  const sideH = h - c;
  const sideInset = c;
  const tabDepth = Math.min(h * 0.45, l * 0.18, Math.max(t * 4, 16));
  const panels: PanelSpec[] = [
    rectangle('panel:base', 'Seamless cake base', 'body', 0, 0, l, w),
    rectangle('panel:back', 'Back wall', 'body', 0, -h, l, h),
    rectangle('panel:front', 'Front wall', 'body', 0, w, l, h),
    rectangle('panel:left', 'Left wall', 'flap', -sideH, sideInset, sideH, w - 2 * sideInset),
    rectangle('panel:right', 'Right wall', 'flap', l, sideInset, sideH, w - 2 * sideInset),
  ];
  const hinges: HingeSpec[] = [
    { id: 'hinge:core:back', parentPanelId: 'panel:base', childPanelId: 'panel:back', start: [0, 0], end: [l, 0], direction: 'valley', sequence: 2 },
    { id: 'hinge:core:front', parentPanelId: 'panel:base', childPanelId: 'panel:front', start: [0, w], end: [l, w], direction: 'mountain', sequence: 2 },
    { id: 'hinge:core:left', parentPanelId: 'panel:base', childPanelId: 'panel:left', start: [0, sideInset], end: [0, w - sideInset], direction: 'mountain', sequence: 1 },
    { id: 'hinge:core:right', parentPanelId: 'panel:base', childPanelId: 'panel:right', start: [l, sideInset], end: [l, w - sideInset], direction: 'valley', sequence: 1 },
  ];

  // 4 inside corner glue tabs
  for (const side of ['left', 'right'] as const) {
    for (const end of ['back', 'front'] as const) {
      const right = side === 'right';
      const front = end === 'front';
      const y = front ? w - sideInset : sideInset;
      const s = front ? 1 : -1;
      const x1 = right ? l + c : -sideH + c;
      const x2 = right ? l + sideH - c : -c;
      const bevel = Math.min(ht * 2, Math.abs(x2 - x1) * 0.15, tabDepth * 0.2);
      const id = `panel:tab:${side}-${end}`;
      panels.push(
        polygon(id, `${side} ${end} inside glue tab`, 'glue', [
          [x1, y],
          [x2, y],
          [x2 - bevel, y + s * tabDepth],
          [x1 + bevel, y + s * tabDepth],
        ]),
      );
      hinges.push({
        id: `hinge:core:tab:${side}-${end}`,
        parentPanelId: `panel:${side}`,
        childPanelId: id,
        start: [x1, y],
        end: [x2, y],
        direction: front ? 'mountain' : 'valley',
        sequence: 0,
      });
    }
  }

  // Side top dust wings hinged on left & right walls at z = h - c (seq 3)
  const wingDepth = Math.min(l * 0.34, w * 0.42) - ht;
  const wingTaper = Math.min((w - 2 * sideInset) * 0.18, wingDepth * 0.25);
  panels.push(
    polygon('panel:top:left', 'Left top dust wing', 'flap', [
      [-sideH, sideInset],
      [-sideH, w - sideInset],
      [-sideH - wingDepth, w - sideInset - wingTaper],
      [-sideH - wingDepth, sideInset + wingTaper],
    ]),
    polygon('panel:top:right', 'Right top dust wing', 'flap', [
      [l + sideH, sideInset],
      [l + sideH + wingDepth, sideInset + wingTaper],
      [l + sideH + wingDepth, w - sideInset - wingTaper],
      [l + sideH, w - sideInset],
    ]),
  );
  hinges.push(
    { id: 'hinge:core:top:left', parentPanelId: 'panel:left', childPanelId: 'panel:top:left', start: [-sideH, sideInset], end: [-sideH, w - sideInset], direction: 'mountain', sequence: 3 },
    { id: 'hinge:core:top:right', parentPanelId: 'panel:right', childPanelId: 'panel:top:right', start: [l + sideH, sideInset], end: [l + sideH, w - sideInset], direction: 'valley', sequence: 3 },
  );

  // Front & back top half-lids (seq 5) + pre-folded twin upright carry handles (seq 4)
  const handleH = Math.max(18, Math.min(h * 0.40, w * 0.24, 38));
  const hInset = Math.min(l * 0.16, 24);
  const shoulder = Math.min(handleH * 0.25, (l - 2 * hInset) * 0.12, 8);
  const backLidD = w / 2;
  const frontLidD = w / 2 - t;
  const backEdgeY = -h - backLidD;
  const frontEdgeY = w + h + frontLidD;

  panels.push(
    polygon('panel:top:back', 'Back top half-lid', 'flap', [
      [0, -h],
      [l, -h],
      [l, backEdgeY],
      [l - hInset, backEdgeY],
      [hInset, backEdgeY],
      [0, backEdgeY],
    ]),
    polygon('panel:handle:back', 'Back carry handle', 'flap', [
      [hInset, backEdgeY],
      [l - hInset, backEdgeY],
      [l - hInset - shoulder, backEdgeY - handleH],
      [hInset + shoulder, backEdgeY - handleH],
    ]),
    polygon('panel:top:front', 'Front top half-lid', 'flap', [
      [0, w + h],
      [l, w + h],
      [l, frontEdgeY],
      [l - hInset, frontEdgeY],
      [hInset, frontEdgeY],
      [0, frontEdgeY],
    ]),
    polygon('panel:handle:front', 'Front carry handle', 'flap', [
      [hInset, frontEdgeY],
      [l - hInset, frontEdgeY],
      [l - hInset - shoulder, frontEdgeY + handleH],
      [hInset + shoulder, frontEdgeY + handleH],
    ]),
  );
  hinges.push(
    { id: 'hinge:core:top:back', parentPanelId: 'panel:back', childPanelId: 'panel:top:back', start: [0, -h], end: [l, -h], direction: 'valley', sequence: 5 },
    { id: 'hinge:core:handle:back', parentPanelId: 'panel:top:back', childPanelId: 'panel:handle:back', start: [hInset, backEdgeY], end: [l - hInset, backEdgeY], direction: 'mountain', sequence: 4 },
    { id: 'hinge:core:top:front', parentPanelId: 'panel:front', childPanelId: 'panel:top:front', start: [0, w + h], end: [l, w + h], direction: 'mountain', sequence: 5 },
    { id: 'hinge:core:handle:front', parentPanelId: 'panel:top:front', childPanelId: 'panel:handle:front', start: [hInset, frontEdgeY], end: [l - hInset, frontEdgeY], direction: 'valley', sequence: 4 },
  );

  const d = buildTemplateDefinition({
    id: 'template:packlib-core:patisserie-09:v2',
    name: 'Patisserie Box 09 Seamless Carrier',
    category: 'folding-carton',
    generator: 'openpack-core-patisserie-09-v2|rectangular-window-v1',
    parameters: p,
    panels: split(panels, hinges),
    hinges,
    rootPanelId: 'panel:base',
    options,
    material: paperboardMaterial(t),
  });
  d.hinges = d.hinges.map((hSpec) => ({ ...hSpec, thicknessOffset: 0 }));

  const gripX0 = hInset + shoulder;
  const gripX1 = l - hInset - shoulder;
  const hw = gripX1 - gripX0;
  const mx = Math.max(hw * 0.24, t * 5, 10);
  const my = Math.max(handleH * 0.28, t * 4, 5);
  if (hw - 2 * mx >= Math.max(12, 3 * t) && handleH - 2 * my >= Math.max(6, 2.5 * t)) {
    addRectCutout(d, 'panel:handle:back', gripX0 + mx, backEdgeY - handleH + my, gripX1 - mx, backEdgeY - my, 'grip-back');
    addRectCutout(d, 'panel:handle:front', gripX0 + mx, frontEdgeY + my, gripX1 - mx, frontEdgeY + handleH - my, 'grip-front');
  }
  return d;
}

/** 7. Pochette à Souflets 01 — Slim Gusseted Document Pocket Folder (PackLib TreeNode 16409)
 * Portrait heavy-cardstock presentation pocket with slim gusseted walls,
 * 4 inside gusset corner glue tabs, full cover, and tapered tuck tongue. */
export function generateCorePochette01(p: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, boardThickness: t } = p;
  const c = Math.min(t, h / 8, w / 12, l / 12);
  const ht = c / 2;
  const sideH = h - ht;
  const sideInset = c;
  const tabDepth = Math.min(h * 0.72, l * 0.14, Math.max(t * 4, 14));
  const panels: PanelSpec[] = [
    rectangle('panel:base', 'Back cover', 'body', 0, 0, l, w),
    rectangle('panel:back', 'Top gusset spine', 'body', 0, -h, l, h),
    rectangle('panel:front', 'Bottom gusset wall', 'body', 0, w, l, h),
    rectangle('panel:left', 'Left gusset wall', 'flap', -sideH, sideInset, sideH, w - 2 * sideInset),
    rectangle('panel:right', 'Right gusset wall', 'flap', l, sideInset, sideH, w - 2 * sideInset),
  ];
  const hinges: HingeSpec[] = [
    { id: 'hinge:core:back', parentPanelId: 'panel:base', childPanelId: 'panel:back', start: [0, 0], end: [l, 0], direction: 'valley', sequence: 2 },
    { id: 'hinge:core:front', parentPanelId: 'panel:base', childPanelId: 'panel:front', start: [0, w], end: [l, w], direction: 'mountain', sequence: 2 },
    { id: 'hinge:core:left', parentPanelId: 'panel:base', childPanelId: 'panel:left', start: [0, sideInset], end: [0, w - sideInset], direction: 'mountain', sequence: 1 },
    { id: 'hinge:core:right', parentPanelId: 'panel:base', childPanelId: 'panel:right', start: [l, sideInset], end: [l, w - sideInset], direction: 'valley', sequence: 1 },
  ];
  for (const side of ['left', 'right'] as const) {
    for (const end of ['back', 'front'] as const) {
      const right = side === 'right';
      const front = end === 'front';
      const y = front ? w - sideInset : sideInset;
      const s = front ? 1 : -1;
      const x1 = right ? l + c : -sideH + c;
      const x2 = right ? l + sideH - c : -c;
      const bevel = Math.min(ht * 2, Math.abs(x2 - x1) * 0.15, tabDepth * 0.2);
      const id = `panel:tab:${side}-${end}`;
      panels.push(
        polygon(id, `${side} ${end} gusset glue tab`, 'glue', [
          [x1, y],
          [x2, y],
          [x2 - bevel, y + s * tabDepth],
          [x1 + bevel, y + s * tabDepth],
        ]),
      );
      hinges.push({
        id: `hinge:core:tab:${side}-${end}`,
        parentPanelId: `panel:${side}`,
        childPanelId: id,
        start: [x1, y],
        end: [x2, y],
        direction: front ? 'mountain' : 'valley',
        sequence: 0,
      });
    }
  }
  const lidDepth = w - c;
  const tuckDepth = Math.min(h - 2 * c, w * 0.5, Math.max(t * 4, h * 0.86));
  const y = -h - lidDepth;
  const inset = Math.min(l * 0.24, tabDepth + c);
  const tuckTaper = Math.min((l - 2 * inset) * 0.08, tuckDepth * 0.22, 6);
  panels.push(rectangle('panel:lid', 'Front pocket cover', 'body', 0, y, l, lidDepth));
  panels.push(
    polygon('panel:tuck', 'Gusset tuck tongue', 'flap', [
      [inset + tuckTaper, y - tuckDepth],
      [l - inset - tuckTaper, y - tuckDepth],
      [l - inset, y],
      [inset, y],
    ]),
  );
  hinges.push(
    { id: 'hinge:core:lid', parentPanelId: 'panel:back', childPanelId: 'panel:lid', start: [0, -h], end: [l, -h], direction: 'valley', sequence: 4 },
    { id: 'hinge:core:tuck', parentPanelId: 'panel:lid', childPanelId: 'panel:tuck', start: [inset, y], end: [l - inset, y], direction: 'valley', sequence: 3, insertion: { lidHingeId: 'hinge:core:lid', preFoldAngle: 125 } },
  );
  const d = buildTemplateDefinition({
    id: 'template:packlib-core:pochette-01:v2',
    name: 'Pochette à Souflets 01',
    category: 'mailer',
    generator: 'openpack-core-pochette-01-v2',
    parameters: p,
    panels: split(panels, hinges),
    hinges,
    rootPanelId: 'panel:base',
    options,
    material: paperboardMaterial(t),
  });
  d.hinges = d.hinges.map((hSpec) => ({ ...hSpec, thicknessOffset: 0 }));
  return addTuckRelief(d);
}

/** 8. Counter_Display_06_S2 — Curved-Wall POS Counter Display with Tilted Header
 * Billboard (PackLib TreeNode 16502).
 * E-flute kraft corrugated POS display featuring smoothly curved swooping side
 * walls, low front lip, 4 inside corner glue tabs, and a slightly tilted back
 * promotional header board. */
export function generateCoreDisplay06(p: PackagingParameters, options: TemplateGenerationOptions = {}) {
  const { length: l, width: w, height: h, boardThickness: t } = p;
  const c = Math.min(t, h / 8, w / 12, l / 12);
  const ht = c / 2;
  const frontH = Math.max(Math.min(20, h * 0.42), Math.min(h * 0.52, Math.round(h * 0.36)));
  const backSideH = h - ht;
  const frontSideH = frontH - ht;
  const sideInset = c;
  const headerH = Math.max(24, Math.min(h * 0.72, Math.round(h * 0.58)));
  const headerBevel = Math.min(10, l * 0.04, headerH * 0.16);

  // Build smooth quarter-ellipse swooping side profile (flat back plateau -> curved drop to front lip)
  const yStart = sideInset;
  const yEnd = w - sideInset;
  const usableW = yEnd - yStart;
  const flatEndY = yStart + usableW * 0.42;
  const curveSpanY = yEnd - flatEndY;
  const arcSteps = 7;

  const leftPts: XY[] = [
    [0, yStart],
    [0, yEnd],
    [-frontSideH, yEnd],
  ];
  for (let k = arcSteps - 1; k >= 1; k--) {
    const theta = (k / arcSteps) * (Math.PI / 2);
    const y = flatEndY + Math.sin(theta) * curveSpanY;
    const heightAtY = frontSideH + Math.cos(theta) * (backSideH - frontSideH);
    leftPts.push([-heightAtY, y]);
  }
  leftPts.push([-backSideH, flatEndY], [-backSideH, yStart]);

  const rightPts: XY[] = [
    [l, yStart],
    [l + backSideH, yStart],
    [l + backSideH, flatEndY],
  ];
  for (let k = 1; k <= arcSteps - 1; k++) {
    const theta = (k / arcSteps) * (Math.PI / 2);
    const y = flatEndY + Math.sin(theta) * curveSpanY;
    const heightAtY = frontSideH + Math.cos(theta) * (backSideH - frontSideH);
    rightPts.push([l + heightAtY, y]);
  }
  rightPts.push([l + frontSideH, yEnd], [l, yEnd]);

  const panels: PanelSpec[] = [
    rectangle('panel:base', 'POS display base', 'body', 0, 0, l, w),
    rectangle('panel:back', 'Full-height back wall', 'body', 0, -h, l, h),
    polygon('panel:header', 'Tilted POS header board', 'flap', [
      [0, -h],
      [l, -h],
      [l - headerBevel, -h - headerH],
      [headerBevel, -h - headerH],
    ]),
    rectangle('panel:front', 'Low presentation lip', 'body', 0, w, l, frontH),
    polygon('panel:left', 'Curved left wall', 'flap', leftPts),
    polygon('panel:right', 'Curved right wall', 'flap', rightPts),
  ];
  const hinges: HingeSpec[] = [
    { id: 'hinge:core:back', parentPanelId: 'panel:base', childPanelId: 'panel:back', start: [0, 0], end: [l, 0], direction: 'valley', sequence: 2 },
    { id: 'hinge:core:header', parentPanelId: 'panel:back', childPanelId: 'panel:header', start: [0, -h], end: [l, -h], direction: 'mountain', targetAngle: 12, sequence: 3 },
    { id: 'hinge:core:front', parentPanelId: 'panel:base', childPanelId: 'panel:front', start: [0, w], end: [l, w], direction: 'mountain', sequence: 2 },
    { id: 'hinge:core:left', parentPanelId: 'panel:base', childPanelId: 'panel:left', start: [0, sideInset], end: [0, w - sideInset], direction: 'mountain', sequence: 1 },
    { id: 'hinge:core:right', parentPanelId: 'panel:base', childPanelId: 'panel:right', start: [l, sideInset], end: [l, w - sideInset], direction: 'valley', sequence: 1 },
  ];

  for (const side of ['left', 'right'] as const) {
    for (const end of ['back', 'front'] as const) {
      const right = side === 'right';
      const front = end === 'front';
      const y = front ? w - sideInset : sideInset;
      const s = front ? 1 : -1;
      const wallH = front ? frontSideH : backSideH;
      const x1 = right ? l + c : -wallH + ht;
      const x2 = right ? l + wallH - ht : -c;
      const span = Math.abs(x2 - x1);
      const tabDepth = Math.min(Math.max(wallH * 0.58, t * 4, 14), l * 0.20);
      const bevel = Math.min(span * 0.16, tabDepth * 0.24, Math.max(ht, 2.5));
      const id = `panel:tab:${side}-${end}`;
      panels.push(
        polygon(id, `${side} ${end} inside glue tab`, 'glue', [
          [x1, y],
          [x2, y],
          [x2 - bevel, y + s * tabDepth],
          [x1 + bevel, y + s * tabDepth],
        ]),
      );
      hinges.push({
        id: `hinge:core:tab:${side}-${end}`,
        parentPanelId: `panel:${side}`,
        childPanelId: id,
        start: [x1, y],
        end: [x2, y],
        direction: front ? 'mountain' : 'valley',
        sequence: 0,
      });
    }
  }

  const d = buildTemplateDefinition({
    id: 'template:packlib-core:display-06-s2:v2',
    name: 'Counter Display 06 S2',
    category: 'tray',
    generator: 'openpack-core-display-06-v2',
    parameters: p,
    panels: split(panels, hinges),
    hinges,
    rootPanelId: 'panel:base',
    options,
    material: kraftMaterial(t),
  });
  d.hinges = d.hinges.map((hSpec) => ({ ...hSpec, thicknessOffset: 0 }));
  return d;
}
