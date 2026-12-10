import type {OpenPackDefinition} from '../../packaging-format/src';
import type {TemplateRecord} from '../../templates/types';
import type {ModelReadinessSummary} from '../../geometry/src/model-readiness';
export type ReadyTemplateSummary=Pick<TemplateRecord,'id'|'slug'|'name'|'category'|'standardCode'>;
export type ReadyLibraryPage={items:Array<{template:ReadyTemplateSummary;definition:OpenPackDefinition;readiness:ModelReadinessSummary}>;total:number;nextPage:number|null};
