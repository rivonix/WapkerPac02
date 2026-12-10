'use client';
import {dimensionLabels,dimensionMeaning,type DimensionKey} from '@/packages/dieline/src/dimensions';
import type {OpenPackDefinition} from '@/packages/packaging-format/src';
export function DimensionSummary({definition,active,onEdit}:{definition:OpenPackDefinition;active?:DimensionKey|null;onEdit?:(key:DimensionKey)=>void}) {
  return <div className="dimension-summary" aria-label="Package dimensions in millimeters">
    <div>{(['length','width','height'] as const).map(key=><button key={key} type="button" data-dimension-key={key} aria-label={`Edit ${dimensionLabels[key].label} from preview`} disabled={!onEdit} className={active===key?'active':''} onClick={()=>onEdit?.(key)}><span><i>{dimensionLabels[key].short}</i>{dimensionMeaning(definition,key)}</span><b>{definition.parameters[key].toLocaleString('en-US',{maximumFractionDigits:3})}<em>mm</em></b></button>)}</div>
    <small>ระยะอ้างอิงแนวพับ{onEdit?' · แตะตัวเลขเพื่อแก้ไข':''}</small>
  </div>;
}
