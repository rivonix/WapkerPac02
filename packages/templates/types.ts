import type { OpenPackDefinition, PackagingParameters } from '../packaging-format/src';
import type { RscGenerationOptions } from '../dieline/src/rsc';

export type LibraryCategory = 'Popular' | 'Folding Carton' | 'Corrugated' | 'Mailer' | 'Tray' | 'Sleeve' | 'Display' | 'Imported / Legacy';
export type TemplateStatus = 'READY' | 'PARAMETRIC' | '3D_READY' | 'LEGACY_METADATA' | 'EXPERIMENTAL';
export type ParameterDefinition = { key: keyof PackagingParameters; label: string; min: number; max: number; step: number; unit: 'mm'; advanced?: boolean };

export type TemplateRecord = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: LibraryCategory;
  subcategory?: string;
  standardCode?: string;
  thumbnail2d: 'generated' | 'metadata-placeholder' | string;
  thumbnail3d: 'generated' | 'metadata-placeholder' | string;
  source: 'openpack' | 'packlib';
  status: TemplateStatus;
  parameterDefinitions: ParameterDefinition[];
  defaultParameters: PackagingParameters;
  geometryProvider?: string;
  supports3D: boolean;
  supportsArtwork: boolean;
  tags: string[];
  legacySourceId?: string;
  templateVersionId: string;
  artworkPanelId?: string;
  expectedPanelCount?: number;
  expectedHingeCount?: number;
  generate?: (parameters: PackagingParameters, options?: RscGenerationOptions) => OpenPackDefinition;
  legacyParameters?: Array<{ name: string; semanticLabel?: string; defaultValue?: string | number }>;
  recoveredParameterCount?: number;
};

export const BASIC_PARAMETERS: ParameterDefinition[] = [
  { key: 'length', label: 'Length', min: 40, max: 1200, step: 1, unit: 'mm' },
  { key: 'width', label: 'Width', min: 30, max: 900, step: 1, unit: 'mm' },
  { key: 'height', label: 'Height', min: 20, max: 800, step: 1, unit: 'mm' },
  { key: 'boardThickness', label: 'Thickness', min: 0.2, max: 12, step: 0.1, unit: 'mm' },
];

export const GLUED_PARAMETERS: ParameterDefinition[] = [...BASIC_PARAMETERS, { key: 'glueFlap', label: 'Glue flap', min: 5, max: 120, step: 1, unit: 'mm', advanced: true }];
