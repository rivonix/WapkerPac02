import {readyLibraryPage,READY_LIBRARY_CATEGORIES} from '@/packages/library/server/ready-page';
export async function GET(request:Request){
 const url=new URL(request.url),category=url.searchParams.get('category')??'All';
 if(!READY_LIBRARY_CATEGORIES.some(c=>c===category))return Response.json({error:'Unknown packaging category'},{status:400});
 return Response.json(readyLibraryPage(url.searchParams.get('q')??'',category,Number(url.searchParams.get('page')??1)),{headers:{'Cache-Control':'public, max-age=60, s-maxage=300'}});
}
