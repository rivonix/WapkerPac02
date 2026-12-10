import type { OpenPackDefinition } from '../../packaging-format/src';
import { assemblyAssessment } from './assembly-assessment.ts';
import { productionAudit } from './production-audit.ts';
export const READINESS_REVISION='assembly-2026-11-09-core-stock' as const;

export type ModelReadinessSummary = {
  assessmentRevision: typeof READINESS_REVISION;
  status: 'blocked' | 'study' | 'prototype';
  geometry: 'blocked' | 'passed';
  assembly: 'incomplete' | 'requires-sample';
  physical: 'not-verified';
  productionCertified: false;
  canExportPrototype: boolean;
  samples: number;
  issueCount: number;
  label: string;
  detail: string;
  cardLabel: string;
};

/** Only inputs owned by the structural/assembly assessment invalidate readiness.
 * View, artwork, appearance and the live animation pose do not change qualification.
 * Provenance matters: imported holes cannot inherit the generated-window exemption.
 */
export function modelReadinessFingerprint(definition: OpenPackDefinition): string {
  return JSON.stringify({
    assessmentRevision: READINESS_REVISION,
    schemaVersion: definition.schemaVersion, id: definition.id, units: definition.units,
    category: definition.category, source: definition.source,
    parameters: definition.parameters, geometry: definition.geometry,
    lineGroups: definition.lineGroups, panels: definition.panels, hinges: definition.hinges, creaseConnections: definition.creaseConnections,
    foldSequence: definition.foldSequence, material: definition.material.structural,
    root: definition.foldState.rootPanelId, staged: definition.foldState.staged,
    generator: definition.metadata.generator, templateId: definition.metadata.templateId,
  });
}

/** Current-size software results; no physical evidence is inferred from a passing mesh. */
export function assessModelReadiness(definition: OpenPackDefinition) {
  const audit = productionAudit(definition);
  const assembly = assemblyAssessment(definition);
  const status = !audit.canPrototype ? 'blocked' : assembly.simplifiedClosure ? 'study' : 'prototype';
  const issueCount = audit.issues.length + audit.findings.length;
  const summary: ModelReadinessSummary = {
    assessmentRevision: READINESS_REVISION,
    status, geometry: audit.canPrototype ? 'passed' : 'blocked',
    assembly: assembly.simplifiedClosure ? 'incomplete' : 'requires-sample',
    physical: 'not-verified', productionCertified: false,
    // Preserve the existing study/prototype export policy, with explicit assembly limits.
    canExportPrototype: audit.canPrototype, samples: audit.samples, issueCount,
    label: status === 'blocked' ? 'ขนาดนี้พบจุดที่ต้องแก้'
      : status === 'study' ? 'รูปทรงผ่าน · กลไกยังไม่ครบ' : 'ขนาดนี้ผ่านการตรวจรูปทรง',
    detail: status === 'blocked' ? `${issueCount} จุด · ยังส่งออกเพื่อตัดไม่ได้`
      : `${audit.samples} จังหวะ · ${status === 'study' ? assembly.label : 'ยังไม่รับรองพร้อมผลิต'}`,
    cardLabel: status === 'blocked' ? 'ต้องแก้รูปทรงก่อนส่งออก'
      : status === 'study' ? 'แบบศึกษากลไก · ยังไม่ครบ' : 'ต้นแบบ · ยังไม่รับรองพร้อมผลิต',
  };
  return { audit, assembly, summary };
}
