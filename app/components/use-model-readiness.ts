'use client';
import { useMemo } from 'react';
import type { OpenPackDefinition } from '@/packages/packaging-format/src';
import { assessModelReadiness, modelReadinessFingerprint } from '@/packages/geometry/src/model-readiness';

export function useModelReadiness(definition: OpenPackDefinition) {
  const fingerprint = modelReadinessFingerprint(definition);
  // All assessment inputs are owned by the shared fingerprint, not React object identity.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => assessModelReadiness(definition), [fingerprint]);
}
