import EditorClient from '@/app/components/editor-client';
import { getProject } from '@/app/lib/projects';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Packaging Project | WapkerPac' };

export default async function ProjectPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const initialProject = await getProject(projectId);
  return <EditorClient key={projectId} projectId={projectId} initialProject={initialProject}/>;
}
