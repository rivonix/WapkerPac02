import type {OpenPackDefinition} from '../../packaging-format/src/index.ts';
import type {ModelReadinessSummary} from '../../geometry/src/model-readiness.ts';
import type {TemplateRecord} from '../../templates/types.ts';

export const CATALOG_SCOPES=['all','prototype','development','references'] as const;
export const CATALOG_SOURCES=['all','packlib','packmage'] as const;
export const CATALOG_CATEGORIES=['All','Popular','Folding Carton','Corrugated','Mailer','Tray','Sleeve','Display','Imported / Legacy'] as const;
export type CatalogScope=(typeof CATALOG_SCOPES)[number];
export type CatalogSource=(typeof CATALOG_SOURCES)[number];
export type CatalogCategory=(typeof CATALOG_CATEGORIES)[number];
export type CatalogTemplateSummary=Pick<TemplateRecord,'id'|'slug'|'name'|'category'|'standardCode'|'description'>;
export type CatalogTemplateItem={
  kind:'parametric';template:CatalogTemplateSummary;definition:OpenPackDefinition;
  readiness:ModelReadinessSummary;inPrimaryLibrary:boolean;href:string;
};
export type CatalogReferenceItem={
  kind:'reference';id:string;name:string;category:string;source:'packlib'|'packmage';
  sourceId:string;description:string;thumbnail2d?:string;standardCode?:string;
  parameterNames?:string[];parameterCount:number;qualification:'reference-only';
  canCreate:false;studyAvailable:boolean;hasPilot?:boolean;href:string;
};
export type CatalogCounts={all:number;prototype:number;development:number;references:number;packlib:number;packmage:number};
export type CatalogPage={
  items:Array<CatalogTemplateItem|CatalogReferenceItem>;total:number;page:number;pageSize:8;
  nextPage:number|null;counts:CatalogCounts;scope:CatalogScope;query:string;
  category:CatalogCategory;source:CatalogSource;
};
