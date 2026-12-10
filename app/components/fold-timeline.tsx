'use client';
import {foldMilestones} from '@/packages/folding/src/presentation';
import type {OpenPackDefinition} from '@/packages/packaging-format/src';
export function FoldTimeline({definition,onChange}:{definition:OpenPackDefinition;onChange:(progress:number)=>void}){
 const steps=foldMilestones(definition),p=definition.foldState.progress;
 return <div className="fold-milestones" data-testid="fold-milestones"><span>{steps.some(s=>s.source)?'Keyframe จากไฟล์ต้นทาง':'เลือกจังหวะการพับ'}</span><div>{steps.map((s,i)=><button key={i} type="button" aria-label={`Fold step ${i}: ${Math.round(s.progress*100)}%`} aria-pressed={Math.abs(p-s.progress)<.001} onClick={()=>onChange(s.progress)}>{s.label}<small>{Math.round(s.progress*100)}%</small></button>)}</div></div>;
}
