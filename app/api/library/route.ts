import { packlibReferenceBySlug, searchPacklibReferences } from '@/packages/library/server/packlib-catalog';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get('slug');
  if (slug) {
    const record = packlibReferenceBySlug(slug);
    return record ? Response.json({ item: record }) : Response.json({ error: 'PackLib reference not found' }, { status: 404 });
  }
  const page = Number(url.searchParams.get('page') ?? '1');
  const pageSize = Number(url.searchParams.get('pageSize') ?? '24');
  return Response.json(searchPacklibReferences({
    query: url.searchParams.get('q') ?? '',
    category: url.searchParams.get('category') ?? 'All',
    page: Number.isFinite(page) ? page : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : 24,
  }));
}
