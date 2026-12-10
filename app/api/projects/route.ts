import { createProject, listProjects, countProjects } from '@/app/lib/projects';

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : 'Invalid project request';
  return Response.json({ error: message }, { status: 400 });
}

export async function GET(request: Request) {
  const params=new URL(request.url).searchParams, requestedLimit=Number(params.get('limit')??100),offset=Number(params.get('offset')??0);
  if(!Number.isSafeInteger(offset)||offset<0)return Response.json({error:'Invalid project offset'},{status:400});
  const projects=await listProjects(Number.isFinite(requestedLimit)?requestedLimit:100,offset),total=await countProjects();
  return Response.json({projects,total,nextOffset:offset+projects.length<total?offset+projects.length:null},{headers:{'Cache-Control':'no-store'}});
}

export async function POST(request: Request) {
  try {
    const project = await createProject(await request.json() as { name: unknown; definition: unknown; templateVersionId?: unknown });
    return Response.json(project, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
