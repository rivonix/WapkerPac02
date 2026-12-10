import { getProject, listProjectVersions, restoreProjectVersion, ProjectConflict, ProjectPrecondition } from '@/app/lib/projects';

type Context = { params: Promise<{ projectId: string }> };
export async function GET(_request: Request, context: Context) {
  const { projectId } = await context.params;
  if (!await getProject(projectId)) return Response.json({ error: 'Project not found' }, { status: 404 });
  return Response.json(await listProjectVersions(projectId));
}
export async function POST(request: Request, context: Context) {
  try {
    const { projectId } = await context.params;
    if (!await getProject(projectId)) return Response.json({ error: 'Project not found' }, { status: 404 });
    const input = await request.json() as { versionId?: unknown; expectedUpdatedAt?: unknown };
    if (typeof input.versionId !== 'string') return Response.json({ error: 'Choose a version' }, { status: 400 });
    const restored = await restoreProjectVersion(projectId, input.versionId, input.expectedUpdatedAt);
    return restored ? Response.json(restored) : Response.json({ error: 'Version not found' }, { status: 404 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Restore failed' }, { status: error instanceof ProjectConflict ? 409 : error instanceof ProjectPrecondition ? 428 : 400 });
  }
}
