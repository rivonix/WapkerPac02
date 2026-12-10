import type { PackagingParameters } from '../../packaging-format/src'; import type { TemplateGenerationOptions } from '../shared.ts'; import { generateTubeCarton } from '../tube-carton.ts';
export const generateStraightTuckEnd = (parameters: PackagingParameters, options: TemplateGenerationOptions = {}) => generateTubeCarton('straight-tuck', parameters, options);
