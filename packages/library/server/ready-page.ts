import {READY_LIBRARY_CATEGORIES,STUDIO_TEMPLATES,searchReadyTemplates} from '../../templates/index.ts';
import type {ReadyLibraryPage} from '../src/ready-page.ts';
import {assessModelReadiness} from '../../geometry/src/model-readiness.ts';
export {READY_LIBRARY_CATEGORIES};
export const readyTemplateCount=STUDIO_TEMPLATES.length;
export function readyLibraryPage(query='',category='All',page=1):ReadyLibraryPage {
 const current=Number.isFinite(page)?Math.max(1,Math.trunc(page)):1;
 const results=searchReadyTemplates(query.slice(0,160),category),size=8,offset=(current-1)*size;
 return {total:results.length,nextPage:offset+size<results.length?current+1:null,items:results.slice(offset,offset+size).map(t=>{
  const definition=t.generate!(t.defaultParameters);
  return {template:{id:t.id,slug:t.slug,name:t.name,category:t.category,standardCode:t.standardCode},definition,readiness:assessModelReadiness(definition).summary};
 })};
}
