import { env } from '@/app/lib/local-runtime';
import { assertOpenPackDefinition, type OpenPackDefinition } from '@/packages/packaging-format/src';
import { templateById } from '@/packages/templates';

export type ProjectRecord = {
  id: string;
  name: string;
  templateVersionId: string;
  definition: OpenPackDefinition;
  createdAt: string;
  updatedAt: string;
};

type ProjectRow = {
  id: string;
  name: string;
  template_version_id: string;
  definition_json: string;
  created_at: string;
  updated_at: string;
};

export function validateProjectName(value: unknown) {
  if (typeof value !== 'string') throw new Error('Project name must be between 1 and 120 characters');
  const name = value.trim();
  if (!name || name.length > 120) throw new Error('Project name must be between 1 and 120 characters');
  return name;
}

export function validateTemplateVersionId(value: unknown, definition: OpenPackDefinition) {
  if (value !== undefined) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 160) throw new Error('Template version is invalid');
    return value.trim();
  }
  const templateId = definition.metadata.templateId ?? definition.id;
  return templateById(templateId)?.templateVersionId ?? `${templateId}@opd-${definition.schemaVersion}`;
}

export function createProjectId(name: string, uuid = crypto.randomUUID()) {
  const slug = name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'project';
  return `${slug}-${uuid}`;
}

function parseProject(row: ProjectRow): ProjectRecord {
  const definition = JSON.parse(row.definition_json) as unknown;
  assertOpenPackDefinition(definition);
  return {
    id: row.id,
    name: row.name,
    templateVersionId: row.template_version_id,
    definition,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function ensureProjectsSchema() {
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      template_version_id TEXT NOT NULL,
      definition_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_projects_updated_at ON projects(updated_at)'),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS project_versions (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      definition_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_project_versions_project_id ON project_versions(project_id)'),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      project_id TEXT REFERENCES projects(id),
      object_key TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size INTEGER NOT NULL,
      created_at TEXT NOT NULL
    )`),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_assets_project_id ON assets(project_id)'),
  ]);
}

export async function listProjects(limit = 100, offset = 0) {
  await ensureProjectsSchema();
  const rows = await env.DB.prepare(`SELECT id, name, template_version_id, definition_json, created_at, updated_at
    FROM projects ORDER BY updated_at DESC, id DESC LIMIT ? OFFSET ?`).bind(Math.max(1, Math.min(100, Math.trunc(limit))),Math.max(0,Math.trunc(offset))).all<ProjectRow>();
  return rows.results.map(parseProject);
}

export async function countProjects(){await ensureProjectsSchema();return (await env.DB.prepare('SELECT COUNT(*) AS total FROM projects').first<{total:number}>())?.total??0;}

export async function getProject(projectId: string) {
  await ensureProjectsSchema();
  const row = await env.DB.prepare(`SELECT id, name, template_version_id, definition_json, created_at, updated_at
    FROM projects WHERE id = ?`).bind(projectId).first<ProjectRow>();
  return row ? parseProject(row) : null;
}

export async function createProject(input: { name: unknown; definition: unknown; templateVersionId?: unknown }) {
  const name = validateProjectName(input.name);
  assertOpenPackDefinition(input.definition);
  const templateVersionId = validateTemplateVersionId(input.templateVersionId, input.definition);
  await ensureProjectsSchema();
  const now = new Date().toISOString();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const id = createProjectId(name);
    try {
      await env.DB.prepare(`INSERT INTO projects (id, name, template_version_id, definition_json, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)`).bind(id, name, templateVersionId, JSON.stringify(input.definition), now, now).run();
      return { id, name, templateVersionId, definition: input.definition, createdAt: now, updatedAt: now } satisfies ProjectRecord;
    } catch (error) {
      if (attempt === 2 || !String(error).toLowerCase().includes('unique')) throw error;
    }
  }
  throw new Error('Could not allocate a unique project ID');
}

export class ProjectConflict extends Error {}
export class ProjectPrecondition extends Error {}

export async function updateProject(projectId: string, input: { name?: unknown; definition?: unknown; templateVersionId?: unknown; expectedUpdatedAt?: unknown }) {
  const existing = await getProject(projectId);
  if (!existing) return null;
  if (typeof input.expectedUpdatedAt !== 'string') throw new ProjectPrecondition('Reload this project before saving.');
  if (input.expectedUpdatedAt !== existing.updatedAt) throw new ProjectConflict('This project changed in another tab. Your edits have not been overwritten.');
  if (input.name === undefined && input.definition === undefined && input.templateVersionId === undefined) throw new Error('Provide a project name or definition to update');
  const name = input.name === undefined ? existing.name : validateProjectName(input.name);
  const definition = input.definition === undefined ? existing.definition : input.definition;
  assertOpenPackDefinition(definition);
  const templateVersionId = input.templateVersionId === undefined
    ? existing.templateVersionId
    : validateTemplateVersionId(input.templateVersionId, definition);
  const updatedAt = new Date(Math.max(Date.now(), Date.parse(existing.updatedAt) + 1)).toISOString();
  // D1 batches are transactional: snapshot and compare-and-swap succeed together.
  const result = await env.DB.batch([
    env.DB.prepare(`INSERT INTO project_versions (id, project_id, definition_json, created_at)
      SELECT ?, id, ?, ? FROM projects WHERE id = ? AND updated_at = ?`)
      .bind(crypto.randomUUID(), JSON.stringify({ name: existing.name, templateVersionId: existing.templateVersionId, definition: existing.definition }), existing.updatedAt, projectId, input.expectedUpdatedAt),
    env.DB.prepare(`UPDATE projects SET name = ?, template_version_id = ?, definition_json = ?, updated_at = ? WHERE id = ? AND updated_at = ?`)
      .bind(name, templateVersionId, JSON.stringify(definition), updatedAt, projectId, input.expectedUpdatedAt),
  ]);
  if (result[1].meta.changes !== 1) throw new ProjectConflict('Another save arrived first. Reload or save your edits as a copy.');
  return { ...existing, name, templateVersionId, definition, updatedAt } satisfies ProjectRecord;
}

export async function listProjectVersions(projectId: string) {
  const rows = await env.DB.prepare('SELECT id, created_at FROM project_versions WHERE project_id = ? ORDER BY created_at DESC, id DESC LIMIT 50').bind(projectId).all<{ id: string; created_at: string }>();
  return rows.results.map(row => ({ id: row.id, createdAt: row.created_at }));
}

export async function restoreProjectVersion(projectId: string, versionId: string, expectedUpdatedAt: unknown) {
  const row = await env.DB.prepare('SELECT definition_json FROM project_versions WHERE id = ? AND project_id = ?').bind(versionId, projectId).first<{ definition_json: string }>();
  if (!row) return null;
  const snapshot = JSON.parse(row.definition_json);
  // Older snapshots stored a plain OPD; newer ones also preserve name/template version.
  return updateProject(projectId, { ...(snapshot.definition ? snapshot : { definition: snapshot }), expectedUpdatedAt });
}

export async function deleteProject(projectId: string) {
  const existing = await getProject(projectId);
  if (!existing) return false;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM project_versions WHERE project_id = ?').bind(projectId),
    env.DB.prepare('UPDATE assets SET project_id = NULL WHERE project_id = ?').bind(projectId),
    env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(projectId),
  ]);
  return true;
}
