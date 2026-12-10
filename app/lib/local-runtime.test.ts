import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createLocalD1, createLocalR2 } from './local-runtime';
import { bulkDeletePlan } from '../../packages/projects/src/backup';

test('createLocalD1 supports prepare, bind, batch, and json_each bulkDeletePlan', async () => {
  const db = createLocalD1(':memory:');

  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      template_version_id TEXT NOT NULL,
      definition_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS project_versions (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      definition_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      project_id TEXT REFERENCES projects(id),
      object_key TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size INTEGER NOT NULL,
      created_at TEXT NOT NULL
    )`),
  ]);

  const now = '2026-12-08T00:00:00.000Z';
  await db
    .prepare('INSERT INTO projects (id, name, template_version_id, definition_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind('p1', 'Mailer Box', 'mailer@v1', '{}', now, now)
    .run();

  const fetched = await db.prepare('SELECT id, name FROM projects WHERE id = ?').bind('p1').first<{ id: string; name: string }>();
  assert.deepEqual(fetched, { id: 'p1', name: 'Mailer Box' });

  const plan = bulkDeletePlan([{ id: 'p1', updatedAt: now }]);
  const batchResult = await db.batch(plan.map((item) => db.prepare(item.sql).bind(...item.values)));
  assert.equal(batchResult[2].meta.changes, 1);

  const count = await db.prepare('SELECT COUNT(*) AS total FROM projects').first<{ total: number }>();
  assert.equal(count?.total, 0);
});

test('createLocalR2 stores, retrieves, writes HTTP metadata, and deletes objects', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wapkerpac-r2-'));
  try {
    const bucket = createLocalR2(tmpDir);
    const payload = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]);
    await bucket.put('artwork/test-id.png', payload, {
      httpMetadata: { contentType: 'image/png', cacheControl: 'public, max-age=3600' },
      customMetadata: { originalName: 'logo.png' },
    });

    const obj = await bucket.get('artwork/test-id.png');
    assert.ok(obj);
    assert.equal(obj.httpMetadata?.contentType, 'image/png');
    assert.deepEqual(new Uint8Array(await obj.arrayBuffer()), payload);

    const headers = new Headers();
    obj.writeHttpMetadata(headers);
    assert.equal(headers.get('content-type'), 'image/png');
    assert.equal(headers.get('cache-control'), 'public, max-age=3600');

    await bucket.delete('artwork/test-id.png');
    assert.equal(await bucket.get('artwork/test-id.png'), null);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
