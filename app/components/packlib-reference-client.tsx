'use client';

/* eslint-disable @next/next/no-img-element -- archival PackLib thumbnails are local, fixed-dimension catalog assets. */

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LegacyPreview } from '@/app/components/template-preview';
import { STUDIO_TEMPLATES } from '@/packages/library/src';
import {AppHeader} from './app-header';

type ReferenceItem = { id: string; slug: string; name: string; description: string; category: string; subcategory?: string; standardCode?: string; thumbnail2d: string; source: 'packlib'; status: 'LEGACY_METADATA'; legacySourceId?: string; templateVersionId: string; recoveredParameterCount?: number; legacyParameters?: Array<{ name: string; defaultValue?: string | number }> };
type PageResult = { items: ReferenceItem[]; total: number; page: number; pageSize: number; pageCount: number };
const CATEGORIES = ['All', 'Folding Carton', 'Corrugated', 'Mailer', 'Tray', 'Sleeve', 'Display', 'Imported / Legacy'];

export default function PacklibReferenceClient() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(''); const [category, setCategory] = useState('All'); const [page, setPage] = useState(1);
  const [result, setResult] = useState<PageResult>({ items: [], total: 501, page: 1, pageSize: 24, pageCount: 21 });
  const [loading, setLoading] = useState(true); const [detail, setDetail] = useState<ReferenceItem | null>(null);

  const loadDetail = useCallback(async (slug: string, updateUrl = true) => {
    const response = await fetch(`/api/library?slug=${encodeURIComponent(slug)}`); if (!response.ok) return;
    const payload = await response.json() as { item: ReferenceItem }; setDetail(payload.item);
    if (updateUrl) window.history.replaceState(null, '', `/reference/packlib?item=${encodeURIComponent(slug)}`);
  }, []);

  useEffect(() => { const slug = searchParams.get('item'); if (!slug) return; const timer = window.setTimeout(() => void loadDetail(slug, false), 0); return () => window.clearTimeout(timer); }, [loadDetail, searchParams]);
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => { setLoading(true); const params = new URLSearchParams({ q: query, category, page: String(page), pageSize: '24' }); fetch(`/api/library?${params}`, { signal: controller.signal }).then((response) => response.json() as Promise<PageResult>).then((payload) => { setResult(payload); setLoading(false); }).catch((error) => { if (error instanceof DOMException && error.name === 'AbortError') return; setLoading(false); }); }, 180);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [category, page, query]);

  const closeDetail = () => { setDetail(null); window.history.replaceState(null, '', '/reference/packlib'); };

  return <main className="library-screen" data-testid="packlib-reference-library"><AppHeader active="tools"/><section className="library-hero"><Link className="back-link" href="/">← Home</Link><span className="kicker">PACKAGING LIBRARY</span><h1>PackLib Reference Library</h1><p>501 recovered catalog records for discovery and conversion research. These records cannot create projects yet.</p><div className="availability-switch" aria-label="Availability"><Link href="/library"><b>Ready to Create</b><span>{STUDIO_TEMPLATES.length} parametric structures</span></Link><Link className="active reference" href="/reference/packlib"><b>PackLib References</b><span>501 catalog records</span></Link></div><label className="library-search"><span>⌕</span><input aria-label="Search PackLib references" placeholder="Search FEFCO, ECMA, display, tray…" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }}/></label><div className="category-chips" aria-label="Reference categories">{CATEGORIES.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => { setCategory(item); setPage(1); }}>{item}</button>)}</div></section><div className="library-content"><div className="library-count"><b>{loading ? '…' : result.total}</b><span>PackLib reference records</span></div>{result.items.length ? <div className="pack-grid">{result.items.map((item) => <article className="pack-card reference-card" key={item.id}><button className="pack-card-button" onClick={() => void loadDetail(item.slug)}><div className="pack-card-visual">{item.thumbnail2d.startsWith('/') ? <img loading="lazy" src={item.thumbnail2d} alt={`${item.name} PackLib thumbnail`}/> : <LegacyPreview name={item.name} sourceId={item.standardCode}/>}</div><div className="pack-card-copy"><div className="pack-card-source"><span>{item.category}</span><em>Reference only</em></div><h3>{item.name}</h3><p>{item.standardCode}</p><div className="pack-card-meta"><span>{item.recoveredParameterCount ?? 0} recovered parameters</span><b>Not ready to create</b></div></div></button></article>)}</div> : !loading ? <div className="library-empty"><h2>No reference records match</h2><p>Try a shorter search or choose All.</p></div> : null}<nav className="pagination" aria-label="Reference pages"><button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>← Previous</button><span>Page {result.page} of {result.pageCount}</span><button disabled={page >= result.pageCount} onClick={() => setPage((value) => value + 1)}>Next →</button></nav></div>{detail ? <div className="quick-overlay" role="dialog" aria-modal="true" aria-label={`${detail.name} reference details`}><div className="legacy-dialog"><button className="quick-close" aria-label="Close reference details" onClick={closeDetail}>×</button><div className="legacy-detail-preview">{detail.thumbnail2d.startsWith('/') ? <img src={detail.thumbnail2d} alt={`${detail.name} original PackLib thumbnail`}/> : <LegacyPreview name={detail.name} sourceId={detail.standardCode}/>}<span>Original PackLib catalog thumbnail</span></div><div><span className="kicker">PACKLIB REFERENCE</span><h2>{detail.name}</h2><p>{detail.description}</p><dl><div><dt>Category</dt><dd>{detail.category}</dd></div><div><dt>Catalog path</dt><dd>{detail.subcategory || 'PackLib v8'}</dd></div><div><dt>Recovered parameters</dt><dd>{detail.recoveredParameterCount ?? 0}</dd></div><div><dt>Project availability</dt><dd>Reference only</dd></div></dl><div className="conversion-note"><b>Portable geometry not yet reconstructed</b><span>This record is preserved as catalog evidence. It will become creatable only after panels, cuts, hinges, and fold behavior pass validation.</span></div><button className="button-outline" onClick={closeDetail}>Back to references</button></div></div></div> : null}</main>;
}
