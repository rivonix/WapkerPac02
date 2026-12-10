import type { PackagingParameters } from '../../packaging-format/src'; import type { TemplateGenerationOptions } from '../shared.ts'; import { generateTubeCarton } from '../tube-carton.ts';
export const generateAutoLockBottom = (parameters: PackagingParameters, options: TemplateGenerationOptions = {}) => generateTubeCarton('auto-lock', parameters, options);
