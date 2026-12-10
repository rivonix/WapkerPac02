import packlibCatalog from '../data/packlib-v8-catalog.json' with { type: 'json' };
import type { LibraryCategory, TemplateRecord } from '../../templates/types.ts';

export const PACKLIB_REFERENCE_CATEGORIES = ['All', 'Folding Carton', 'Corrugated', 'Mailer', 'Tray', 'Sleeve', 'Display', 'Imported / Legacy'] as const;
export type PacklibReferenceCategory = (typeof PACKLIB_REFERENCE_CATEGORIES)[number];

export type PacklibReferenceSummary = Pick<TemplateRecord,
  'id' | 'slug' | 'name' | 'description' | 'category' | 'subcategory' | 'standardCode' | 'thumbnail2d' | 'source' | 'status' | 'legacySourceId' | 'templateVersionId' | 'recoveredParameterCount'
>;

function classifyPacklibReference(record: TemplateRecord): LibraryCategory {
  const evidence = `${record.name} ${record.description} ${record.subcategory ?? ''}`.toLowerCase();
  if (/display|pos_|totem|signage|kiosk|brochure holder|stand|pallet display/.test(evidence)) return 'Display';
  if (/sleeve|slipcase/.test(evidence)) return 'Sleeve';
  if (/\btray\b|plateau/.test(evidence)) return 'Tray';
  if (/mailer|postal/.test(evidence)) return 'Mailer';
  if (/ecma|folding_carton|folding carton/.test(evidence)) return 'Folding Carton';
  if (/fefco|corrugated|transport box|galia/.test(evidence)) return 'Corrugated';
  return 'Imported / Legacy';
}

const references = (packlibCatalog as unknown as TemplateRecord[]).map((record) => ({ ...record, category: classifyPacklibReference(record) }));

function summaryOf(record: TemplateRecord): PacklibReferenceSummary {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    description: record.description,
    category: record.category,
    subcategory: record.subcategory,
    standardCode: record.standardCode,
    thumbnail2d: record.thumbnail2d,
    source: record.source,
    status: record.status,
    legacySourceId: record.legacySourceId,
    templateVersionId: record.templateVersionId,
    recoveredParameterCount: record.recoveredParameterCount,
  };
}

export function packlibReferenceBySlug(slug: string): TemplateRecord | undefined {
  return references.find((record) => record.slug === slug);
}

export function searchPacklibReferences({ query = '', category = 'All', page = 1, pageSize = 24 }: { query?: string; category?: string; page?: number; pageSize?: number } = {}) {
  const needle = query.trim().toLowerCase();
  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.max(1, Math.min(40, Math.floor(pageSize)));
  const filtered = references.filter((record) => {
    const categoryMatch = category === 'All' || record.category === category;
    const searchText = [record.name, record.description, record.category, record.subcategory, record.standardCode, record.legacySourceId, ...record.tags].filter(Boolean).join(' ').toLowerCase();
    return categoryMatch && (!needle || searchText.includes(needle));
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / safePageSize));
  const offset = (safePage - 1) * safePageSize;
  return {
    items: filtered.slice(offset, offset + safePageSize).map(summaryOf),
    total: filtered.length,
    page: safePage,
    pageSize: safePageSize,
    pageCount,
  };
}

export function packlibReferenceCount() { return references.length; }
