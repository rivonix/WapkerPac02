'use client';
import {AssemblyGuide} from './assembly-guide';
import {useModelReadiness} from './use-model-readiness';
import type {OpenPackDefinition} from '@/packages/packaging-format/src';

export function ModelReadiness({definition}:{definition:OpenPackDefinition}) {
  const {audit,assembly,summary}=useModelReadiness(definition);
  const style=summary.status==='prototype'?'passed':summary.status==='study'?'limited':'blocked';
  return <details className={`model-readiness ${style}`} data-testid="model-readiness" data-can-prototype={summary.canExportPrototype} data-readiness={summary.status} data-physical-verification={summary.physical}>
    <summary><span aria-hidden="true">{summary.status==='prototype'?'✓':'!'}</span><div><b>{summary.label}</b><small>{summary.detail}</small></div><i>รายละเอียด ⌄</i></summary>
    <div><p>Ready to Create = สร้างและแก้ไขโปรเจกต์ได้ ไม่ใช่พร้อมผลิต</p><strong>{assembly.label}</strong><ul>{assembly.notes.map(note=><li key={note}>{note}</li>)}{audit.issues.map(issue=><li key={issue.id}>{issue.code}: {issue.message}</li>)}{audit.findings.map((finding,i)=><li key={i}>{Math.round(finding.progress*100)}% · {finding.code}: {finding.message}</li>)}</ul><p>ตรวจเฉพาะเรขาคณิตและจังหวะพับที่สุ่ม ไม่จำลองแรง วัสดุยุบตัว หรือการล็อก ต้องพิมพ์ 1:1 และทดลองตัดพับก่อนผลิต</p><AssemblyGuide definition={definition}/></div>
  </details>;
}
