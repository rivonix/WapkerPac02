import {templateBySlug} from '../../templates/index.ts';
import {serializePrototypeSvg} from '../../export/src/svg.ts';
import {serializeDxf} from '../../export/src/production.ts';
/** Authored prototype example, not an inferred structure from arbitrary uploads. */
export function importExample(format:'svg'|'dxf'){
 const t=templateBySlug('mailer-box')!,definition=t.generate!(t.defaultParameters);
 return {definition,content:format==='svg'?serializePrototypeSvg(definition):serializeDxf(definition,['cut','crease','score','perforation'])};
}
