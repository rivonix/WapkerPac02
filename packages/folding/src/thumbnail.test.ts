import test from 'node:test';
import assert from 'node:assert/strict';
import { CORE_PORTFOLIO } from '../../templates/portfolio.ts';
import { templateBySlug } from '../../templates/index.ts';
import { foldedThumbnail } from './thumbnail.ts';

test('closed SVG thumbnails occlude enclosed dust flaps, tuck tongues, and glue tabs', () => {
  for (const slug of ['straight-tuck-end', 'reverse-tuck-end', 'regular-slotted-carton', 'mailer-box', 'book-wrap']) {
    const template = templateBySlug(slug);
    assert.ok(template?.generate, `template ${slug} should exist`);
    const def = template.generate(template.defaultParameters);
    const thumb = foldedThumbnail(def, 'closed');
    assert.ok(thumb.surfaces.length > 0, `${slug} should produce surfaces`);
    const leaked = thumb.surfaces.filter((s) => /dust|tuck|glue/i.test(s.label));
    assert.equal(leaked.length, 0, `${slug} closed thumbnail must not leak interior flaps: ${leaked.map((s) => s.label).join(', ')}`);
  }
});

test('RSC closed SVG thumbnail paints outer major top flaps after inner minor top flaps', () => {
  const template = templateBySlug('regular-slotted-carton');
  assert.ok(template?.generate);
  const def = template.generate(template.defaultParameters);
  const thumb = foldedThumbnail(def, 'closed');
  const faceIds = thumb.surfaces.filter((s) => s.kind === 'face').map((s) => s.panelId);
  const minorIndices = faceIds.flatMap((id, idx) => (id === 'panel:top:2' || id === 'panel:top:4' ? [idx] : []));
  const majorIndices = faceIds.flatMap((id, idx) => (id === 'panel:top:1' || id === 'panel:top:3' ? [idx] : []));
  assert.ok(majorIndices.length > 0, 'RSC outer major flaps should be visible');
  if (minorIndices.length > 0) {
    const maxMinor = Math.max(...minorIndices);
    const minMajor = Math.min(...majorIndices);
    assert.ok(minMajor > maxMinor, `RSC outer flaps (${minMajor}) must paint after inner minor flaps (${maxMinor})`);
  }
});

test('all 6 core templates generate valid finite surfaces in both closed and open poses', () => {
  for (const entry of CORE_PORTFOLIO) {
    const template = templateBySlug(entry.slug);
    assert.ok(template?.generate, `core template ${entry.slug} should exist`);
    const def = template.generate(template.defaultParameters);
    for (const pose of ['closed', 'open'] as const) {
      const thumb = foldedThumbnail(def, pose);
      assert.ok(thumb.surfaces.length > 0, `${entry.slug} (${pose}) should have surfaces`);
      assert.ok(Number.isFinite(thumb.productWidth) && thumb.productWidth > 0);
    }
  }
});
