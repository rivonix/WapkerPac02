// Server-only catalog assembly: do not import this module from a client component.
import packmageCatalog from '../data/packmage-catalog.json' with {type:'json'};
import packmagePilots from '../data/packmage-pilots.json' with {type:'json'};
import lockStudies from '../data/packmage-lock-studies.json' with {type:'json'};
import {STUDIO_TEMPLATES} from '../../templates/index.ts';
import {assessModelReadiness} from '../../geometry/src/model-readiness.ts';
import {portfolioFor} from '../../templates/portfolio.ts';
import {searchPacklibReferences} from './packlib-catalog.ts';
import {CATALOG_SCOPES,CATALOG_SOURCES,CATALOG_CATEGORIES,type CatalogCategory,type CatalogCounts,type CatalogPage,type CatalogReferenceItem,type CatalogScope,type CatalogSource,type CatalogTemplateItem} from '../src/catalog-page.ts';

export {CATALOG_SCOPES,CATALOG_SOURCES,CATALOG_CATEGORIES};
type CatalogOptions={scope?:CatalogScope;q?:string;category?:CatalogCategory;source?:CatalogSource;page?:number};
type IndexedTemplate={item:CatalogTemplateItem;search:string;popular:boolean};
type IndexedReference={item:CatalogReferenceItem;search:string};
let templateInventory:IndexedTemplate[]|undefined;
let referenceInventory:IndexedReference[]|undefined;

function templates(){
  if(templateInventory)return templateInventory;
  const primaryIds=new Set(STUDIO_TEMPLATES.map(t=>t.id));
  const records=[...STUDIO_TEMPLATES];
  templateInventory=records.map(t=>{
    const definition=t.generate!(t.defaultParameters),readiness=assessModelReadiness(definition).summary;
    const template={id:t.id,slug:t.slug,name:t.name,description:t.description,category:t.category,standardCode:t.standardCode};
    return {item:{kind:'parametric',template,definition,readiness,inPrimaryLibrary:primaryIds.has(t.id),href:'/library/'+encodeURIComponent(t.slug)},
      search:[t.name,t.description,t.category,t.subcategory,t.standardCode,t.legacySourceId,...Object.values(portfolioFor(t.slug)),...t.tags].filter(Boolean).join(' ').toLowerCase(),popular:t.tags.includes('popular')};
  });
  return templateInventory;
}

function references(){
  if(referenceInventory)return referenceInventory;
  // Reuse the existing conservative category classifier, without raw source parsing.
  const first=searchPacklibReferences({pageSize:40}),packlib=[...first.items];
  for(let page=2;page<=first.pageCount;page++)packlib.push(...searchPacklibReferences({page,pageSize:40}).items);
  const availableStudies=new Set([...packmagePilots,...lockStudies].map(p=>p.code.toUpperCase()));
  referenceInventory=[
    ...packlib.map(t=>({item:{kind:'reference' as const,id:t.id,name:t.name,category:t.category,source:'packlib' as const,sourceId:t.legacySourceId??t.id,
      description:t.description,thumbnail2d:t.thumbnail2d,standardCode:t.standardCode,parameterCount:t.recoveredParameterCount??0,
      qualification:'reference-only' as const,canCreate:false as const,studyAvailable:false,href:'/reference/packlib?item='+encodeURIComponent(t.slug)},
      search:[t.name,t.description,t.category,t.subcategory,t.standardCode,t.legacySourceId,t.id].filter(Boolean).join(' ').toLowerCase()})),
    ...packmageCatalog.map(t=>({item:{kind:'reference' as const,id:'reference:packmage:'+t.code,name:'Packmage '+t.code,category:'Imported / Legacy',source:'packmage' as const,sourceId:t.code,
      description:`${t.surfaces} surfaces; ${t.primitives} source primitives. Source metadata is not a validated cutting file.`,
      parameterNames:t.parameters,parameterCount:t.parameters.length,qualification:'reference-only' as const,canCreate:false as const,
      studyAvailable:availableStudies.has(t.code.toUpperCase()),hasPilot:t.hasPilot,href:'/engineering'},
      search:[t.code,t.file,...t.parameters,'packmage'].join(' ').toLowerCase()})),
  ];
  return referenceInventory;
}

/** Default-size software classification only; never a production/physical approval. */
export function catalogCounts():CatalogCounts{
  const all=templates(),refs=references();
  return {all:all.filter(t=>t.item.inPrimaryLibrary).length,
    prototype:all.filter(t=>t.item.inPrimaryLibrary&&t.item.readiness.status==='prototype').length,
    development:all.filter(t=>!t.item.inPrimaryLibrary||t.item.readiness.status!=='prototype').length,
    references:refs.length,packlib:refs.filter(t=>t.item.source==='packlib').length,packmage:refs.filter(t=>t.item.source==='packmage').length};
}

/** Metadata stays server-side; return only eight entries and the selected models. */
export function catalogPage({scope='all',q='',category='All',source='all',page=1}:CatalogOptions={}):CatalogPage{
  if(!CATALOG_SCOPES.includes(scope)||!CATALOG_SOURCES.includes(source)||!CATALOG_CATEGORIES.includes(category))throw Error('Unknown catalog filter');
  const current=Number.isSafeInteger(page)&&page>0&&page<=1_000_000?page:1,query=q.slice(0,160).trim(),needle=query.toLowerCase();
  let items:Array<CatalogTemplateItem|CatalogReferenceItem>;
  if(scope==='references')items=references().filter(t=>(source==='all'||t.item.source===source)&&(category==='All'||t.item.category===category)&&(!needle||t.search.includes(needle))).map(t=>t.item);
  else items=templates().filter(t=>{
    const scopeMatch=scope==='all'?t.item.inPrimaryLibrary:scope==='prototype'?t.item.inPrimaryLibrary&&t.item.readiness.status==='prototype':!t.item.inPrimaryLibrary||t.item.readiness.status!=='prototype';
    return scopeMatch&&(category==='All'||category==='Popular'&&t.popular||t.item.template.category===category)&&(!needle||t.search.includes(needle));
  }).map(t=>t.item);
  const offset=(current-1)*8;
  // Protect the cached assessment from accidental consumer mutation in server code/tests.
  return {items:structuredClone(items.slice(offset,offset+8)),total:items.length,page:current,pageSize:8,nextPage:offset+8<items.length?current+1:null,counts:catalogCounts(),scope,query,category,source};
}
