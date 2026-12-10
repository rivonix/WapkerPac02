import { deleteProject, getProject, updateProject, ProjectConflict, ProjectPrecondition } from '@/app/lib/projects';

type RouteContext = { params: Promise<{ projectId: string }> };

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : 'Invalid project request';
  return Response.json({ error: message }, { status: error instanceof ProjectConflict ? 409 : error instanceof ProjectPrecondition ? 428 : 400 });
}

export async function GET(_request: Request, context: RouteContext) {
  const { projectId } = await context.params;
  const project = await getProject(projectId);
  return project ? Response.json(project) : Response.json({ error: 'Project not found' }, { status: 404 });
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { projectId } = await context.params;
    const project = await updateProject(projectId, await request.json() as { name?: unknown; definition?: unknown; templateVersionId?: unknown });
    return project ? Response.json(project) : Response.json({ error: 'Project not found' }, { status: 404 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { projectId } = await context.params;
  return await deleteProject(projectId)
    ? new Response(null, { status: 204 })
    : Response.json({ error: 'Project not found' }, { status: 404 });
}
