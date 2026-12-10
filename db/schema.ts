import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(), name: text('name').notNull(), templateVersionId: text('template_version_id').notNull(), definitionJson: text('definition_json').notNull(), createdAt: text('created_at').notNull(), updatedAt: text('updated_at').notNull(),
}, (table) => [index('idx_projects_updated_at').on(table.updatedAt)]);

export const projectVersions = sqliteTable('project_versions', {
  id: text('id').primaryKey(), projectId: text('project_id').notNull().references(() => projects.id), definitionJson: text('definition_json').notNull(), createdAt: text('created_at').notNull(),
}, (table) => [index('idx_project_versions_project_id').on(table.projectId)]);

export const assets = sqliteTable('assets', {
  id: text('id').primaryKey(), projectId: text('project_id').references(() => projects.id), objectKey: text('object_key').notNull().unique(), name: text('name').notNull(), mimeType: text('mime_type').notNull(), size: integer('size').notNull(), createdAt: text('created_at').notNull(),
}, (table) => [index('idx_assets_project_id').on(table.projectId)]);

export const imports = sqliteTable('imports', {
  id: text('id').primaryKey(), sourcePackage: text('source_package').notNull(), status: text('status').notNull(), recordCount: integer('record_count').notNull().default(0), warningsJson: text('warnings_json').notNull().default('[]'), createdAt: text('created_at').notNull(),
});
