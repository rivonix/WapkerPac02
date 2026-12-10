import type { buildZwboxPreview } from '../../import-zwbox/src/geometry.ts';
import { serializeSvg } from './svg.ts';

/** Explicit study/proof, not the cutter export or an original paired reference. */
export function serializeSourceStudySvg(preview: ReturnType<typeof buildZwboxPreview>, basis: 'crease' | 'inside' | 'outside'): string {
  if (preview.findings.length || !preview.definition) throw Error('Resolve source geometry findings before exporting a study');
  const d = preview.definition;
  const svg = serializeSvg({ ...d, geometry: { ...d.geometry, segments: d.geometry.segments.filter(s => s.semantic !== 'construction') } });
  const note = JSON.stringify({ kind: 'UNVALIDATED SOURCE-DERIVED STUDY — NOT A CUTTING APPROVAL',
    sourceCode: preview.document.code, sourceSha256: preview.document.sourceSha256,
    workingUnits: 'mm', sourceUnitsVerified: false, dimensionBasis: basis,
    physicalApproved: false, originalReferenceExport: false, gluePairsVerified: false,
    sourceConstraintFindings: preview.calculation.sourceConstraintFindings,
    materialResolution: preview.calculation.materialResolution,
    schemaVersion: d.schemaVersion, parameters: d.parameters,
  }).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]!);
  return svg.replace(/<metadata>[\s\S]*?<\/metadata>/, `<metadata>${note}</metadata>`);
}
