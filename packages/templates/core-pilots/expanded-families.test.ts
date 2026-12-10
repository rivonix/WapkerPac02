import test from 'node:test';
import assert from 'node:assert/strict';
import { STUDIO_TEMPLATES, ALL_PARAMETRIC_TEMPLATES, templateById, searchReadyTemplates } from '../index.ts';
import { CORE_PORTFOLIO } from '../portfolio.ts';
import { assessModelReadiness } from '../../geometry/src/model-readiness.ts';
import { SAMPLE_FAMILIES, SAMPLE_CASES, buildSampleKit, sampleKitZip } from '../../export/src/sample-kit.ts';
import { readyLibraryPage } from '../../library/server/ready-page.ts';
import { catalogCounts, catalogPage } from '../../library/server/catalog-page.ts';
import { packageDimensions } from '../../dieline/src/dimensions.ts';
import { evaluateFold, panelCentroid } from '../../folding/src/index.ts';

const NEW_PACKLIB_SLUGS = [
  'sp01-dragee-gift-box',
  'ftb01-flat-transport-box',
  'bottle-packaging-01',
  'patisserie-box-07',
  'patisserie-box-08',
  'patisserie-box-09',
  'pochette-souflets-01',
  'counter-display-06-s2',
] as const;

test('all 19 core portfolio templates are wired, match sample kits, and development tab is empty', () => {
  assert.equal(CORE_PORTFOLIO.length, 19);
  assert.equal(STUDIO_TEMPLATES.length, 19);
  assert.equal(ALL_PARAMETRIC_TEMPLATES.length, 19);
  assert.equal(SAMPLE_FAMILIES.length, 19);

  const slugs = new Set(STUDIO_TEMPLATES.map((t) => t.slug));
  assert.equal(slugs.size, 19);
  for (const slug of NEW_PACKLIB_SLUGS) {
    assert.ok(slugs.has(slug), `Missing promoted PackLib template slug: ${slug}`);
  }

  for (const family of SAMPLE_FAMILIES) {
    const rec = templateById(family.templateId);
    assert.ok(rec, `Missing template for sample family ${family.templateId}`);
    assert.ok(STUDIO_TEMPLATES.some((t) => t.id === family.templateId), `Sample family ${family.templateId} not in STUDIO_TEMPLATES`);
  }

  const counts = catalogCounts();
  assert.equal(counts.all, 19);
  assert.equal(counts.prototype, 19);
  assert.equal(counts.development, 0);

  const pageAll = catalogPage({ scope: 'all', page: 1 });
  assert.equal(pageAll.total, 19);
  assert.equal(pageAll.items.length, 8);
});

test('all 19 core templates pass strict model readiness across compact, nominal, and large scales', () => {
  for (const template of STUDIO_TEMPLATES) {
    const base = template.defaultParameters;
    for (const sampleCase of SAMPLE_CASES) {
      const params = {
        ...base,
        length: Math.round(base.length * sampleCase.scale),
        width: Math.round(base.width * sampleCase.scale),
        height: Math.round(base.height * sampleCase.scale),
      };
      const def = template.generate!(params);
      const readiness = assessModelReadiness(def);
      const errorCodes = [...readiness.audit.issues, ...readiness.audit.findings]
        .filter((i) => i.severity === 'error')
        .map((i) => `${i.code}: ${i.message}`);
      assert.equal(
        readiness.summary.canExportPrototype,
        true,
        `${template.slug} (${sampleCase.id}) failed readiness: ${errorCodes.join('; ')}`,
      );
      assert.equal(
        readiness.assembly.simplifiedClosure,
        false,
        `${template.slug} (${sampleCase.id}) has simplifiedClosure=true`,
      );
      assert.equal(readiness.summary.status, 'prototype');
    }
  }
});

test('8 promoted PackLib templates expose complete L/W/H dieline rulers and verified structural features', () => {
  for (const slug of NEW_PACKLIB_SLUGS) {
    const template = STUDIO_TEMPLATES.find((t) => t.slug === slug)!;
    assert.ok(template, `Template ${slug} missing`);
    const def = template.generate!(template.defaultParameters);
    const dims = packageDimensions(def);
    assert.equal(dims.length, 3, `${slug} should expose 3 L/W/H dieline dimension rulers, got ${dims.length}`);
    assert.deepEqual(
      dims.map((d) => d.key),
      ['length', 'width', 'height'],
      `${slug} dieline rulers must be [length, width, height]`,
    );
    assert.equal(Math.round(dims[0].value), template.defaultParameters.length, `${slug} L ruler mismatch`);
    assert.equal(Math.round(dims[1].value), template.defaultParameters.width, `${slug} W ruler mismatch`);
    assert.equal(Math.round(dims[2].value), template.defaultParameters.height, `${slug} H ruler mismatch`);
  }

  // Bottle Packaging 01: internal bottle-neck stabilizer collar with validated rectangular cutout
  const bottle = STUDIO_TEMPLATES.find((t) => t.slug === 'bottle-packaging-01')!;
  const bottleDef = bottle.generate!(bottle.defaultParameters);
  const collar = bottleDef.panels.find((p) => p.id === 'panel:top:2');
  assert.ok(collar && collar.holes && collar.holes.length === 1, 'Bottle 01 must include an internal neck stabilizer cutout');
  assert.equal(collar.holes[0].length, 4, 'Bottle 01 neck collar cutout must be a 4-vertex validated rectangle');

  // Patisserie 07, 08, 09: twin upright carry handles with rectangular finger-grip cutouts and exact 1*t separation
  for (const slug of ['patisserie-box-07', 'patisserie-box-08', 'patisserie-box-09'] as const) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.slug === slug)!;
    const def = tpl.generate!(tpl.defaultParameters);
    const handles = def.panels.filter((p) => p.id.startsWith('panel:handle:'));
    assert.equal(handles.length, 2, `${slug} must have twin upright carry handles`);
    for (const h of handles) {
      assert.ok(h.holes && h.holes.length === 1 && h.holes[0].length === 4, `${slug} handle ${h.id} must have a 4-vertex finger-grip cutout`);
    }
    const fold = evaluateFold(def, 1);
    const meanA = panelCentroid(handles[0], fold.transforms.get(handles[0].id)!);
    const meanB = panelCentroid(handles[1], fold.transforms.get(handles[1].id)!);
    const dist = Math.hypot(meanA.x - meanB.x, meanA.y - meanB.y, meanA.z - meanB.z);
    const t = tpl.defaultParameters.boardThickness;
    assert.ok(
      Math.abs(dist - t) < 0.15,
      `${slug} twin upright handles should sit flush back-to-back at 1*t (${t}mm), got ${dist.toFixed(3)}mm`,
    );
  }

  // Counter Display 06 S2: curved swooping side walls (> 4 vertices) + tilted promotional header board
  const display = STUDIO_TEMPLATES.find((t) => t.slug === 'counter-display-06-s2')!;
  const displayDef = display.generate!(display.defaultParameters);
  const leftWall = displayDef.panels.find((p) => p.id === 'panel:left');
  const rightWall = displayDef.panels.find((p) => p.id === 'panel:right');
  const header = displayDef.panels.find((p) => p.id === 'panel:header');
  assert.ok(leftWall && leftWall.polygon.length > 6, 'Display 06 S2 left wall must have curved multi-segment profile');
  assert.ok(rightWall && rightWall.polygon.length > 6, 'Display 06 S2 right wall must have curved multi-segment profile');
  assert.ok(header, 'Display 06 S2 must have an integrated top promotional header board');
});

test('legacy v1 templates remain resolvable via templateById for saved projects', () => {
  const legacyIds = [
    'template:sleeve:v1',
    'template:studio:book-wrap:v1',
    'template:studio:window-tuck-carton:v1',
    'template:studio:counter-display-tray:v1',
    'template:studio:double-door-mailer:v1',
    'template:packlib:fefco-0203:v1',
  ];
  for (const id of legacyIds) {
    const rec = templateById(id);
    assert.ok(rec, `Legacy template ${id} must remain resolvable`);
    assert.equal(typeof rec.generate, 'function');
  }
});

test('category search and pagination cover all 19 core families across 3 pages', () => {
  const page1 = readyLibraryPage('', 'All', 1);
  assert.equal(page1.total, 19);
  assert.equal(page1.items.length, 8);
  assert.equal(page1.nextPage, 2);

  const page2 = readyLibraryPage('', 'All', 2);
  assert.equal(page2.items.length, 8);
  assert.equal(page2.nextPage, 3);

  const page3 = readyLibraryPage('', 'All', 3);
  assert.equal(page3.items.length, 3);
  assert.equal(page3.nextPage, null);

  const sleeves = searchReadyTemplates('', 'Sleeve');
  assert.equal(sleeves.length, 1);
  assert.equal(sleeves[0].slug, 'simple-sleeve');

  const displays = searchReadyTemplates('', 'Display');
  assert.equal(displays.length, 2);
  assert.ok(displays.some((d) => d.slug === 'counter-display-tray'));
  assert.ok(displays.some((d) => d.slug === 'counter-display-06-s2'));
});

test('buildSampleKit and sampleKitZip succeed for all 19 sample kit families', async () => {
  for (const family of SAMPLE_FAMILIES) {
    const t = templateById(family.templateId)!;
    const files = await buildSampleKit(family.templateId, 'nominal', t.defaultParameters.boardThickness);
    assert.equal(files.length, 9, `${family.templateId} should generate 9 sample kit files`);
    assert.ok(files.some((f) => f.name.endsWith('.svg') && !f.name.includes('gauge')));
    assert.ok(files.some((f) => f.name.endsWith('.dxf')));
    assert.ok(files.some((f) => f.name.endsWith('.pdf')));
    assert.ok(files.some((f) => f.name === 'sample-record.json'));
    const zip = sampleKitZip(files);
    assert.ok(zip.byteLength > 2000, `${family.templateId} ZIP unexpectedly small (${zip.byteLength} bytes)`);
  }
});
