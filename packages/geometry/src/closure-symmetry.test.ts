import test from 'node:test';
import assert from 'node:assert/strict';
import { STUDIO_TEMPLATES, generateTemplate } from '../../templates/index.ts';
import { coreSampleCases } from '../../templates/core-pilots/cases.ts';
import { generateSlotted } from '../../templates/slotted/index.ts';
import { slottedLayout, type SlottedStyle } from '../../dieline/src/slotted-layout.ts';
import { packageDimensions } from '../../dieline/src/dimensions.ts';
import { evaluateFold, transformPoint } from '../../folding/src/index.ts';
import { assessModelReadiness } from './model-readiness.ts';
import type { OpenPackDefinition, Panel } from '../../packaging-format/src/index.ts';

function solidBounds(def: OpenPackDefinition, panelId: string) {
  const fold = evaluateFold(def, 1);
  const panel = def.panels.find((p: Panel) => p.id === panelId);
  assert.ok(panel, `Missing panel ${panelId}`);
  const m = fold.transforms.get(panelId)!;
  const t = def.material.structural.thickness;
  const pts = [-t / 2, t / 2].flatMap((z) => panel.polygon.map((v) => transformPoint(m, { x: v.x, y: v.y, z })));
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const zs = pts.map((p) => p.z);
  return {
    minX: Math.min(...xs), maxX: Math.max(...xs),
    minY: Math.min(...ys), maxY: Math.max(...ys),
    minZ: Math.min(...zs), maxZ: Math.max(...zs),
  };
}

test('FEFCO 0201 (RSC) has symmetrical 2-level scores and closes completely flush on top and bottom', () => {
  const def = generateTemplate('template:rsc:v3');
  const plan = slottedLayout('0201', def.parameters);
  const t = def.parameters.boardThickness;

  // Opposite walls must have identical top/bottom score coordinates
  assert.equal(plan.top[0], plan.top[2], 'Major walls 1 and 3 must share the exact same top score');
  assert.equal(plan.top[1], plan.top[3], 'Minor walls 2 and 4 must share the exact same top score');
  assert.equal(plan.bottom[0], plan.bottom[2], 'Major walls 1 and 3 must share the exact same bottom score');
  assert.equal(plan.bottom[1], plan.bottom[3], 'Minor walls 2 and 4 must share the exact same bottom score');
  assert.equal(plan.top[1] - plan.top[0], t, 'Inner flap score must step by exactly one board thickness');

  // Outer meeting flaps must be flush and level with zero vertical step
  const top1 = solidBounds(def, 'panel:top:1');
  const top3 = solidBounds(def, 'panel:top:3');
  const top2 = solidBounds(def, 'panel:top:2');
  const top4 = solidBounds(def, 'panel:top:4');
  assert.ok(Math.abs(top1.minY - top3.minY) < 1e-6, 'Top outer flaps must be level on the outside');
  assert.ok(Math.abs(top1.maxY - top3.maxY) < 1e-6, 'Top outer flaps must be level on the inside');
  assert.ok(Math.abs(top2.minY - top1.maxY) < 1e-6, 'Inner flap 2 must sit flush under outer flaps');
  assert.ok(Math.abs(top4.minY - top3.maxY) < 1e-6, 'Inner flap 4 must sit flush under outer flaps');
  assert.ok(Math.abs(top1.minZ - top3.maxZ) < 0.05, `Top outer meeting seam gap too large: ${Math.abs(top1.minZ - top3.maxZ)} mm`);

  // Side edges of outer flaps must meet inner wall faces with zero gap
  const body2 = solidBounds(def, 'panel:body:2');
  const body4 = solidBounds(def, 'panel:body:4');
  assert.ok(Math.abs(top1.minX - body4.maxX) < 1e-6, 'Top flap left edge must meet inner face of wall 4');
  assert.ok(Math.abs(top1.maxX - body2.minX) < 1e-6, 'Top flap right edge must meet inner face of wall 2');

  const readiness = assessModelReadiness(def);
  assert.equal(readiness.summary.status, 'prototype', `RSC readiness failed: ${JSON.stringify(readiness.audit)}`);
  assert.equal(readiness.summary.issueCount, 0);

  // Also test square RSC (L === W) where minor flaps also meet at center
  const squareRsc = generateTemplate('template:rsc:v3', { length: 300, width: 300, height: 220, boardThickness: 3, glueFlap: 35 });
  const squareReadiness = assessModelReadiness(squareRsc);
  assert.equal(squareReadiness.summary.status, 'prototype', `Square RSC failed: ${JSON.stringify(squareReadiness.audit)}`);
});

test('All FEFCO slotted styles (0201-0206) pass readiness with zero interference', () => {
  const styles: SlottedStyle[] = ['0201', '0202', '0203', '0204', '0205', '0206'];
  for (const code of styles) {
    const def = generateSlotted(code, { length: 400, width: 280, height: 240, boardThickness: 2, glueFlap: 30 });
    const readiness = assessModelReadiness(def);
    assert.equal(readiness.summary.status, 'prototype', `FEFCO ${code} failed: ${JSON.stringify(readiness.audit)}`);
    assert.equal(readiness.summary.issueCount, 0);
  }
});

test('Corner-glued Mailer & Book Wrap close flush on lid, tuck, and side walls', () => {
  for (const slug of ['mailer-box', 'book-wrap'] as const) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.slug === slug)!;
    const def = generateTemplate(tpl.id, tpl.defaultParameters);
    const front = solidBounds(def, 'panel:front');
    const lid = solidBounds(def, 'panel:lid');
    const tuck = solidBounds(def, 'panel:tuck');
    const left = solidBounds(def, 'panel:left');
    const right = solidBounds(def, 'panel:right');

    // Side walls touch underside of lid flush
    assert.ok(Math.abs(left.minZ - lid.maxZ) < 1e-6, `${slug}: left wall must touch underside of lid flush`);
    assert.ok(Math.abs(right.minZ - lid.maxZ) < 1e-6, `${slug}: right wall must touch underside of lid flush`);
    // Front tuck touches inner face of front wall flush (0 mm gap)
    assert.ok(Math.abs(tuck.maxY - front.minY) < 1e-6, `${slug}: front tuck must touch inner face of front wall flush`);

    const readiness = assessModelReadiness(def);
    assert.equal(readiness.summary.status, 'prototype', `${slug} readiness failed: ${JSON.stringify(readiness.audit)}`);
    assert.equal(readiness.summary.issueCount, 0);
  }
});

test('Corner-glued Tray has equal full-height walls on all 4 sides', () => {
  const tpl = STUDIO_TEMPLATES.find((t) => t.slug === 'simple-tray')!;
  const def = generateTemplate(tpl.id, tpl.defaultParameters);
  const back = solidBounds(def, 'panel:back');
  const front = solidBounds(def, 'panel:front');
  const left = solidBounds(def, 'panel:left');
  const right = solidBounds(def, 'panel:right');

  assert.ok(Math.abs(left.minZ - back.minZ) < 1e-6, 'Tray left wall must match back wall height');
  assert.ok(Math.abs(right.minZ - front.minZ) < 1e-6, 'Tray right wall must match front wall height');

  const readiness = assessModelReadiness(def);
  assert.equal(readiness.summary.status, 'prototype', `Tray readiness failed: ${JSON.stringify(readiness.audit)}`);
  assert.equal(readiness.summary.issueCount, 0);
});

test('Straight Tuck End and Reverse Tuck End close flush on lids, dust flaps, and side walls', () => {
  for (const slug of ['straight-tuck-end', 'reverse-tuck-end'] as const) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.slug === slug)!;
    const def = generateTemplate(tpl.id, tpl.defaultParameters);
    const body2 = solidBounds(def, 'panel:body:2');
    const body4 = solidBounds(def, 'panel:body:4');
    const top1 = solidBounds(def, 'panel:top:1');
    const top2 = solidBounds(def, 'panel:top:2');
    const top4 = solidBounds(def, 'panel:top:4');

    // Dust flaps touch inner face of top lid flush
    assert.ok(Math.abs(top2.minY - top1.maxY) < 1e-6, `${slug}: top dust flap 2 must sit flush under top lid`);
    assert.ok(Math.abs(top4.minY - top1.maxY) < 1e-6, `${slug}: top dust flap 4 must sit flush under top lid`);
    // Top lid side edges meet side walls flush
    assert.ok(Math.abs(top1.minX - body4.maxX) < 1e-6, `${slug}: top lid left edge must meet wall 4 inner face`);
    assert.ok(Math.abs(top1.maxX - body2.minX) < 1e-6, `${slug}: top lid right edge must meet wall 2 inner face`);

    const readiness = assessModelReadiness(def);
    assert.equal(readiness.summary.status, 'prototype', `${slug} readiness failed: ${JSON.stringify(readiness.audit)}`);
    assert.equal(readiness.summary.issueCount, 0);
  }
});

test('All 6 studio templates pass all size/caliper sample cases and expose L/W/H dieline rulers', () => {
  for (const tpl of STUDIO_TEMPLATES) {
    const cases = coreSampleCases(tpl);
    for (const params of cases) {
      const def = generateTemplate(tpl.id, params);
      const dims = packageDimensions(def);
      assert.equal(dims.length, 3, `${tpl.slug} missing L/W/H dieline dimensions at ${JSON.stringify(params)}`);
      const readiness = assessModelReadiness(def);
      assert.equal(
        readiness.summary.status,
        'prototype',
        `${tpl.slug} failed at ${JSON.stringify(params)}: ${JSON.stringify({ issues: readiness.audit.issues, findings: readiness.audit.findings })}`
      );
      assert.equal(readiness.summary.issueCount, 0);
    }
  }
});

test('Dust flaps, tuck tongues, and corner glue tabs scale proportionally without stubby caps', () => {
  // Straight & Reverse Tuck End: dust flaps >= 65% of W, tuck tongues >= 30% of W (not capped at 19 mm)
  for (const slug of ['straight-tuck-end', 'reverse-tuck-end'] as const) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.slug === slug)!;
    const def = generateTemplate(tpl.id, tpl.defaultParameters);
    const { width: W } = def.parameters;
    const dust2 = solidBounds(def, 'panel:top:2');
    const dustReach = dust2.maxX - dust2.minX;
    assert.ok(dustReach >= W * 0.68, `${slug} dust flap reach ${dustReach} too short for W=${W}`);
    const tuckTop = solidBounds(def, 'panel:tuck:top');
    const tuckReach = tuckTop.maxY - tuckTop.minY;
    assert.ok(tuckReach >= W * 0.30, `${slug} tuck tongue reach ${tuckReach} too short for W=${W}`);

    // Larger carton must scale tuck tongue beyond the old 19 mm hard cap
    const largeDef = generateTemplate(tpl.id, { ...tpl.defaultParameters, length: 280, width: 120, height: 200 });
    const largeTuck = solidBounds(largeDef, 'panel:tuck:top');
    assert.ok(largeTuck.maxY - largeTuck.minY >= 35, `${slug} large box tuck tongue did not scale proportionally`);
  }

  // Mailer & Book Wrap: front tuck extends deeply (~85%+ of H) behind front wall
  for (const slug of ['mailer-box', 'book-wrap'] as const) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.slug === slug)!;
    const def = generateTemplate(tpl.id, tpl.defaultParameters);
    const { height: H } = def.parameters;
    const tuck = solidBounds(def, 'panel:tuck');
    const tuckDepth = tuck.maxZ - tuck.minZ;
    assert.ok(tuckDepth >= H * 0.84, `${slug} front tuck depth ${tuckDepth} too short for H=${H}`);
  }

  // Simple Tray: corner glue tabs >= 60% of H for strong corner bonding
  const trayTpl = STUDIO_TEMPLATES.find((t) => t.slug === 'simple-tray')!;
  const trayDef = generateTemplate(trayTpl.id, trayTpl.defaultParameters);
  const tab = solidBounds(trayDef, 'panel:tab:left-front');
  const tabReach = tab.maxX - tab.minX;
  assert.ok(tabReach >= trayDef.parameters.height * 0.62, `Tray corner tab reach ${tabReach} too short`);
});

