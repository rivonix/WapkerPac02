'use client';
import {useMemo} from 'react';
import {segmentExtrema,segmentPath} from '@/packages/geometry/src/curves';
import type {Segment} from '@/packages/packaging-format/src';
export default function ImportLinePreview({segments,mm}:{segments:Segment[];mm:boolean}){
 const bounds=useMemo(()=>{const p=segments.flatMap(segmentExtrema);if(!p.length)return null;let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;for(const v of p){minX=Math.min(minX,v.x);minY=Math.min(minY,v.y);maxX=Math.max(maxX,v.x);maxY=Math.max(maxY,v.y);}const w=maxX-minX,h=maxY-minY;if(![w,h,minX,minY].every(Number.isFinite))return null;return {minX,minY,w,h,pad:Math.max(5,Math.max(w,h)*.05)};},[segments]);
 if(!bounds)return null;const b=bounds;
 return <figure className="import-line-preview"><svg viewBox={`${b.minX-b.pad} ${b.minY-b.pad} ${Math.max(1,b.w)+b.pad*2} ${Math.max(1,b.h)+b.pad*2}`} role="img" aria-label="แผนภาพเส้นตัดและเส้นพับที่อ่านได้">{segments.slice(0,10000).map(s=><path key={s.id} className={'import-line-'+s.semantic} d={segmentPath(s)} fill="none" vectorEffect="non-scaling-stroke"/>)}</svg><figcaption>ขอบเขตเส้นที่อ่านได้ {b.w.toFixed(2)} × {b.h.toFixed(2)} {mm?'mm':'หน่วยวาด — ยังไม่ยืนยันสเกล'}{segments.length>10000?' / ภาพแสดง 10,000 เส้นแรก':''}</figcaption><div className="import-line-legend"><span>เส้นทึบ: CUT / ตัด</span><span>เส้นประ: CREASE / พับ</span><span>เส้นประถี่: PERF / ปรุ</span></div></figure>;
}
