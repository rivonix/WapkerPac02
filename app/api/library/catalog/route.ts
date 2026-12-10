import {catalogPage,CATALOG_SCOPES,CATALOG_SOURCES,CATALOG_CATEGORIES} from '@/packages/library/server/catalog-page';
import type {CatalogCategory,CatalogScope,CatalogSource} from '@/packages/library/src/catalog-page';

export async function GET(request:Request){
  const params=new URL(request.url).searchParams,scope=params.get('scope')??'all',source=params.get('source')??'all',category=params.get('category')??'All',q=params.get('q')??'',rawPage=params.get('page')??'1',page=Number(rawPage);
  if(!CATALOG_SCOPES.some(s=>s===scope)||!CATALOG_SOURCES.some(s=>s===source)||!CATALOG_CATEGORIES.some(s=>s===category))return Response.json({error:'Unknown catalog filter'},{status:400});
  if(q.length>160||!/^\d+$/.test(rawPage)||!Number.isSafeInteger(page)||page<1||page>1_000_000)return Response.json({error:'Invalid catalog query or page'},{status:400});
  return Response.json(catalogPage({scope:scope as CatalogScope,source:source as CatalogSource,category:category as CatalogCategory,q,page}),{headers:{'Cache-Control':'public, max-age=60, s-maxage=300'}});
}
