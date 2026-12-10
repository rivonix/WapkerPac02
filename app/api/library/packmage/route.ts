import catalog from '@/packages/library/data/packmage-catalog.json';
import pilots from '@/packages/library/data/packmage-pilots.json';
import lockStudies from '@/packages/library/data/packmage-lock-studies.json';
export async function GET(request:Request){
 const url=new URL(request.url),code=url.searchParams.get('code');
 if(code){const pilot=[...pilots,...lockStudies].find(p=>p.code.toLowerCase()===code.toLowerCase());return pilot?Response.json(pilot,{headers:{'Cache-Control':'public, max-age=300'}}):Response.json({error:'This record needs an uploaded source file before preview'},{status:404});}
 const query=(url.searchParams.get('q')??'').slice(0,160).trim().toLowerCase(),raw=Number(url.searchParams.get('page')??1),page=Number.isSafeInteger(raw)&&raw>0?raw:1,size=12;
 const items=catalog.filter(r=>!query||[r.code,...r.parameters].some(s=>s.toLowerCase().includes(query))),offset=(page-1)*size;
 return Response.json({items:items.slice(offset,offset+size).map(row=>({...row,hasPilot:row.hasPilot||lockStudies.some(s=>s.code===row.code)})),total:items.length,nextPage:offset+size<items.length?page+1:null,qualification:'reference-only'},{headers:{'Cache-Control':'public, max-age=60'}});
}
