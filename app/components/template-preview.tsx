'use client';

import { useMemo, useState } from 'react';
import { foldCompletionLabel } from '@/packages/dieline/src/closure';
import { stockCoreColor } from '@/packages/dieline/src/materials';
import { segmentPath } from '@/packages/geometry/src/curves';
import { panelPath } from '@/packages/geometry/src/panel-shape';
import { definitionBounds } from '@/packages/dieline/src/rsc';
import { foldedThumbnail, thumbnailShade, thumbnailSurfacePath } from '@/packages/folding/src/thumbnail';
import type { OpenPackDefinition } from '@/packages/packaging-format/src';
import type { CatalogPose } from '@/packages/folding/src/catalog-visual';

const CORE_STUDIO_SLUGS = new Set([
  'regular-slotted-carton',
  'mailer-box',
  'straight-tuck-end',
  'reverse-tuck-end',
  'simple-tray',
  'book-wrap',
  'simple-sleeve',
  'window-tuck-carton',
  'counter-display-tray',
  'double-door-mailer',
  'fefco-0203-full-overlap',
  'sp01-dragee-gift-box',
  'ftb01-flat-transport-box',
  'bottle-packaging-01',
  'patisserie-box-07',
  'patisserie-box-08',
  'patisserie-box-09',
  'pochette-souflets-01',
  'counter-display-06-s2',
]);

function resolveStudioPreviewSrc(definition: OpenPackDefinition, pose: CatalogPose, templateSlug?: string): string | null {
  const candidates = [templateSlug, definition.id].filter((value): value is string => Boolean(value));
  for (const raw of candidates) {
    const normalized = raw.replace(/^template:/, '').toLowerCase();
    if (CORE_STUDIO_SLUGS.has(normalized)) {
      return pose === 'open'
        ? `/previews/studio/${normalized}-open.png`
        : `/previews/studio/${normalized}.jpg`;
    }
  }
  return null;
}

function FoldedThumbnail({ definition, pose = 'closed' }: { definition: OpenPackDefinition; pose?: CatalogPose }) {
  const image = useMemo(() => foldedThumbnail(definition, pose), [definition, pose]);
  return (
    <svg
      className="folded-thumbnail"
      data-fold-progress={pose === 'open' ? 'open' : '1'}
      viewBox="0 0 360 260"
      role="img"
      aria-label={`${definition.name} ${pose === 'open' ? 'open assembly view' : foldCompletionLabel(definition)} 3D fold diagram`}
    >
      <ellipse cx="180" cy="230" rx={Math.max(32, image.productWidth * 0.4)} ry="9" fill="rgba(2, 6, 23, 0.55)" />
      {image.surfaces.map((surface, index) => (
        <path
          key={surface.panelId + ':' + index}
          className={surface.kind === 'edge' ? 'preview-edge' : 'preview-face'}
          data-preview-panel={surface.panelId}
          d={thumbnailSurfacePath(surface)}
          fillRule="evenodd"
          fill={thumbnailShade(
            surface.kind === 'edge' ? stockCoreColor(definition.material) : definition.material.appearance.color,
            surface.tone
          )}
        >
          <title>{surface.label}</title>
        </path>
      ))}
    </svg>
  );
}

function StudioProductPreview({
  definition,
  pose,
  templateSlug,
}: {
  definition: OpenPackDefinition;
  pose: CatalogPose;
  templateSlug?: string;
}) {
  const src = resolveStudioPreviewSrc(definition, pose, templateSlug);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return <FoldedThumbnail definition={definition} pose={pose} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- Static local studio renders with instant pose switching and deterministic SVG fallback.
    <img
      src={src}
      alt={`${definition.name} ${pose === 'open' ? 'มุมมองเปิดดูโครงสร้างด้านใน' : 'ภาพพรีวิวกล่องประกอบเสร็จ'}`}
      className={`studio-preview-photo studio-preview-${pose}`}
      data-preview-pose={pose}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
    />
  );
}

function DielineThumbnail({ definition }: { definition: OpenPackDefinition }) {
  const bounds = definitionBounds(definition);
  const pad = Math.max(8, bounds.width * 0.04);
  return (
    <svg
      className="dieline-thumbnail"
      viewBox={`${bounds.minX - pad} ${bounds.minY - pad} ${bounds.width + pad * 2} ${bounds.height + pad * 2}`}
      role="img"
      aria-label={`${definition.name} dieline preview`}
    >
      <g>
        {definition.panels.map((panel) => (
          <path key={panel.id} d={panelPath(panel)} fillRule="evenodd" />
        ))}
      </g>
      <g className="thumb-cut">
        {definition.geometry.segments
          .filter((segment) => segment.semantic === 'cut')
          .map((segment) => (
            <path key={segment.id} d={segmentPath(segment)} />
          ))}
      </g>
      <g className="thumb-crease">
        {definition.geometry.segments
          .filter((segment) => segment.semantic === 'crease' || segment.semantic === 'score')
          .map((segment) => (
            <path key={segment.id} d={segmentPath(segment)} />
          ))}
      </g>
    </svg>
  );
}

export function TemplatePreview({
  definition,
  mode = 'both',
  pose = 'closed',
  catalog = false,
  templateSlug,
}: {
  definition: OpenPackDefinition;
  mode?: 'both' | '3d' | '2d';
  pose?: CatalogPose;
  catalog?: boolean;
  templateSlug?: string;
}) {
  const stateLabel = foldCompletionLabel(definition);
  if (mode === '3d') {
    return (
      <div className="closed-preview" data-preview-mode={pose}>
        <StudioProductPreview definition={definition} pose={pose} templateSlug={templateSlug} />
        {!catalog ? <span>{stateLabel}</span> : null}
      </div>
    );
  }
  if (mode === '2d') return <DielineThumbnail definition={definition} />;
  return (
    <div className="template-visual">
      <StudioProductPreview definition={definition} pose="closed" templateSlug={templateSlug} />
      <span className="closed-preview-badge">พรีวิวรูปทรง</span>
      <div className="dieline-inset">
        <DielineThumbnail definition={definition} />
        <span>Dieline</span>
      </div>
    </div>
  );
}

export function LegacyPreview({ name, sourceId }: { name: string; sourceId?: string }) {
  return (
    <div className="legacy-preview" role="img" aria-label={`${name} legacy metadata preview`}>
      <div className="legacy-structure-mark">
        <i />
        <i />
        <i />
        <i />
      </div>
      <span>PackLib metadata</span>
      <small>{sourceId ?? 'Conversion in progress'}</small>
    </div>
  );
}
