import type { PackagingParameters } from '../../packaging-format/src'; import type { TemplateGenerationOptions } from '../shared.ts'; import { generateTubeCarton } from '../tube-carton.ts';
export const generateSnapLockBottom = (parameters: PackagingParameters, options: TemplateGenerationOptions = {}) => generateTubeCarton('snap-lock', parameters, options);
