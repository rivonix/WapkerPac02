'use client';
import { useEffect, useState } from 'react';
import type { OpenPackDefinition } from '@/packages/packaging-format/src';
type Restored = { name: string; updatedAt: string; definition: OpenPackDefinition };
export function ProjectHistory({ projectId, expectedUpdatedAt, canRestore, onClose, onRestored, onBusy }: { projectId: string; expectedUpdatedAt: string; canRestore: boolean; onClose: () => void; onRestored: (project: Restored) => void; onBusy: (busy: boolean) => void }) {
  const [versions, setVersions] = useState<Array<{ id: string; createdAt: string }>>([]);
  const [message, setMessage] = useState('Loading versions…'); const [busy, setBusy] = useState(false);
  useEffect(() => { const controller = new AbortController(); fetch(`/api/projects/${encodeURIComponent(projectId)}/versions`, { signal: controller.signal }).then(async response => { if (!response.ok) throw Error('History unavailable'); const rows = await response.json() as Array<{ id: string; createdAt: string }>; setVersions(rows); setMessage(rows.length ? '' : 'Previous versions appear after your first save.'); }).catch(error => { if (error.name !== 'AbortError') setMessage('Could not load history. Close and retry.'); }); return () => controller.abort(); }, [projectId, expectedUpdatedAt]);
  const restore = async (versionId: string) => {
    if (!window.confirm('Restore this version? Your current saved version will be kept in history.')) return;
    setBusy(true); onBusy(true);
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}/versions`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ versionId, expectedUpdatedAt }) });
      const result = await response.json() as Restored & { error?: string }; if (!response.ok) throw Error(result.error ?? 'Restore failed'); onRestored(result);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Restore failed'); }
    finally { setBusy(false); onBusy(false); }
  };
  return <aside className="project-history" aria-label="Project version history"><header><h2>Version history</h2><button aria-label="Close history" onClick={onClose}>×</button></header><p>ล่าสุด 50 รุ่น · บันทึกก่อนเปลี่ยนแปลง · กู้คืนได้หลังปิดหน้า</p>{!canRestore ? <p>Save your current edits before restoring a version.</p> : null}<p role="status">{message}</p><ol>{versions.map(version => <li key={version.id}><time>{new Date(version.createdAt).toLocaleString()}</time><button disabled={!canRestore || busy} onClick={() => void restore(version.id)}>Restore</button></li>)}</ol></aside>;
}
