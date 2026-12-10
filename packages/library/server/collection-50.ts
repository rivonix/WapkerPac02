import catalog from '../data/packlib-v8-catalog.json' with {type:'json'};
import { STARTER_TEMPLATES } from '../../templates/index.ts';
import { assessModelReadiness } from '../../geometry/src/model-readiness.ts';
export const CANDIDATE_SOURCE_IDS = [16042,16046,16050,16053,16058,16068,16071,16074,16082,16085,16086,16088,16093,16412,16456,16463,17379,17825,17947,17969,17978,17995,18007,18010,18013,18019,18025,18031,17592,17595,17601,16673];
export function collection50() {
  const adapted=new Set([16456,17825,18007,16673]);
  const generated=STARTER_TEMPLATES.map(t=>{
    const {audit,assembly,summary}=assessModelReadiness(t.generate!(t.defaultParameters));
    return {id:t.id,name:t.name,slug:t.slug,source:t.legacySourceId??'WapkerPac',status:summary.status==='blocked'?'review':summary.status,readiness:summary,experimental:t.status==='EXPERIMENTAL',issues:[...audit.issues,...audit.findings].map(i=>i.message).concat(assembly.notes),thumbnail:'',description:t.description};
  });
  const pending=CANDIDATE_SOURCE_IDS.filter(id=>!adapted.has(id)).map(id=>{
    const source=catalog.find(record=>record.id===`legacy:packlib-v8:${id}`);if(!source)throw Error(`Missing source ${id}`);
    return {id:source.id,name:source.name,slug:'',source:source.legacySourceId,status:'source-only',experimental:false,issues:[id===17978?'Curved crease and deformable shell are not supported. Original curve geometry and a bending model are required.':'Original vector geometry, fold graph and assembly evidence are required before reconstruction.'],thumbnail:source.thumbnail2d,description:source.description};
  });
  return [...generated,...pending];
}
