import type { OpenPackDefinition, SegmentSemantic } from '../../packaging-format/src';
import { assessModelReadiness, modelReadinessFingerprint } from '../../geometry/src/model-readiness.ts';

export type ProductionFormat = 'pdf' | 'dxf' | 'svg';

/** The acknowledgement belongs to the exact board, fold setup, provenance and output. */
export function productionPreflightFingerprint(definition: OpenPackDefinition, format: ProductionFormat, layers: readonly SegmentSemantic[]): string {
  return JSON.stringify({
    model: modelReadinessFingerprint(definition), format,
    layers: format === 'svg' ? 'all' : [...new Set(layers)].sort(),
  });
}

export function assertPrototypeExportable(definition: OpenPackDefinition): void {
  if (!assessModelReadiness(definition).summary.canExportPrototype) {
    throw Error('Resolve cutting-sheet and folding findings before exporting');
  }
}
