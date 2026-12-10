'use client';

import { useMemo,useState } from 'react';
import {portfolioFor} from '@/packages/templates/portfolio';
import { TemplatePreview } from '@/app/components/template-preview';
import { assessModelReadiness, type ModelReadinessSummary } from '@/packages/geometry/src/model-readiness';
import type { TemplateRecord } from '@/packages/library/src';
import type { ReadyTemplateSummary } from '@/packages/library/src/ready-page';
import type { OpenPackDefinition } from '@/packages/packaging-format/src';

export default function ReadyTemplateCard({ template, preview, readiness }: { template: TemplateRecord | ReadyTemplateSummary; preview?:OpenPackDefinition; readiness?:ModelReadinessSummary }) {
  const definition = useMemo(() => preview ?? ('generate' in template ? template.generate?.(template.defaultParameters) : undefined), [template,preview]);
  const summary=useMemo(()=>readiness??(definition?assessModelReadiness(definition).summary:null),[readiness,definition]);
  const [view,setView]=useState<'closed'|'open'|'2d'>('closed'),portfolio=portfolioFor(template.slug);
  const primary=portfolio.selection==='core';
  return <article className="pack-card" data-testid="template-card" data-template-id={template.id} data-readiness={summary?.status} data-curation={portfolio.selection}>
      <a className="pack-card-image-link" href={`/library/${template.slug}`} aria-label={`ดูแบบ ${portfolio.name||template.name}`}><div className="pack-card-heading"><h3>{portfolio.name||template.name}</h3><p>{primary?portfolio.useCase:template.category}</p></div><div className="pack-card-visual" data-visual-view={view}>{definition ? <TemplatePreview definition={definition} mode={view==='2d'?'2d':'3d'} pose={view==='open'?'open':'closed'} templateSlug={template.slug} catalog/> : null}</div></a>
      <div className="catalog-pose-controls" role="group" aria-label={`มุมมอง ${template.name}`}>{(['closed','open','2d'] as const).map(pose=><button type="button" key={pose} aria-pressed={view===pose} onClick={()=>setView(pose)}>{pose==='closed'?'ประกอบแล้ว':pose==='open'?'เปิดดูด้านใน':'ไดคัท'}</button>)}</div>
    <a className="pack-card-button" href={`/library/${template.slug}`} aria-label={`Configure ${template.name}`}>
      <div className="pack-card-copy">
        <p className="pack-card-assembly">{primary?portfolio.assembly:portfolio.reason}</p>
        <div className="pack-card-meta"><span className={'pack-readiness status-'+(primary?(summary?.status??'blocked'):'study')} data-status={summary?.status}>{!primary?'รอตรวจรับชุดใหม่':summary?.status==='prototype'?'พร้อมตัดต้นแบบ':summary?.status==='study'?'กลไกยังไม่ครบ':'ยังส่งออกเพื่อตัดไม่ได้'}</span>{definition?<div className="pack-card-dimensions"><span>ยาว {definition.parameters.length}</span><span>กว้าง {definition.parameters.width}</span><span>สูง {definition.parameters.height} mm</span></div>:null}<small>{primary?'ยังไม่ผ่านการทดลองกระดาษจริง':summary?.cardLabel??'ยังไม่ได้ตรวจรูปทรง'}</small><span className="pack-card-action">{primary?'ปรับขนาดและเริ่มออกแบบ →':'เปิดแบบและดูข้อจำกัด →'}</span></div>
      </div>
    </a>
  </article>;
}
