'use client';
import { useState } from 'react';
import { inspectFolding, type FoldFinding } from '@/packages/geometry/src/fold-inspection';
import type { OpenPackDefinition } from '@/packages/packaging-format/src';
export function FoldInspector({ definition, onFinding, onClose }: { definition: OpenPackDefinition; onFinding: (finding: FoldFinding) => void; onClose: () => void }) {
  const [error, setError] = useState('');
  const [report, setReport] = useState<ReturnType<typeof inspectFolding> | null>(null); const [fingerprint, setFingerprint] = useState('');
  const source=JSON.stringify({parameters:definition.parameters,panels:definition.panels,hinges:definition.hinges,root:definition.foldState.rootPanelId,staged:definition.foldState.staged});
  const stale=!!report&&fingerprint!==source;
  return <aside className="project-history fold-inspector" aria-label="Fold inspection"><header><h2>ตรวจการพับ</h2><button onClick={onClose} aria-label="Close inspection">×</button></header><p>ตรวจผิวตัดผ่านกัน ลิ้นยื่น และช่องเปิดขนาดใหญ่ตลอด 51 จังหวะ</p><button className="button-primary" onClick={()=>{try { setError('');setReport(inspectFolding(definition,51));setFingerprint(source); } catch(cause) { setReport(null);setError(cause instanceof Error ? cause.message : 'Invalid fold graph'); }}}>Run fold checks</button>{error?<p role="alert">{error}</p>:null}{stale?<p role="status">แบบเปลี่ยนแล้ว กรุณาตรวจใหม่</p>:null}{report?<><p>{report.findings.length ? `${report.findings.length} จุดที่ต้องตรวจ` : 'ไม่พบปัญหาในจุดที่สุ่มตรวจ — ไม่ใช่การรับรองพร้อมผลิต'}</p><ol>{report.findings.map((finding,index)=><li key={index}><button disabled={stale} onClick={()=>onFinding(finding)}><b>{Math.round(finding.progress*100)}% · {finding.code.replaceAll('_',' ')}</b><span>{finding.message}</span></button></li>)}</ol><p className="inspection-limits">{report.note}</p></>:null}<p>ต้องทดลองตัดและพับกับวัสดุจริงก่อนผลิตเสมอ</p></aside>;
}
