// Browser-safe library exports. PackLib data intentionally lives in server/packlib-catalog.ts.
export { READY_LIBRARY_CATEGORIES, STARTER_TEMPLATES, STUDIO_TEMPLATES, ALL_PARAMETRIC_TEMPLATES, generateTemplate, searchReadyTemplates, templateById, templateBySlug } from '../../templates';
export type { LibraryCategory, ParameterDefinition, TemplateRecord, TemplateStatus } from '../../templates/types';
