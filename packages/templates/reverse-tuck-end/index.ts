import type { PackagingParameters } from '../../packaging-format/src'; import type { TemplateGenerationOptions } from '../shared.ts'; import { generateTubeCarton } from '../tube-carton.ts';
export const generateReverseTuckEnd = (parameters: PackagingParameters, options: TemplateGenerationOptions = {}) => generateTubeCarton('reverse-tuck', parameters, options);
