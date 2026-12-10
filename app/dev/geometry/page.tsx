'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { generateRsc, panelBounds, RSC_DEFAULTS } from '@/packages/dieline/src/rsc';

const TOGGLES = ['Point IDs','Segment IDs','Panel IDs','Hinges','Normals','Bounding Boxes','Polygon Winding','Intersections','Snapped Endpoints'] as const;
type Toggle = typeof TOGGLES[number];
const points = (polygon: Array<{x:number;y:number}>) => polygon.map((point) => `${point.x},${point.y}`).join(' ');

export default function GeometryDebugger() {
  const definition = useMemo(() => generateRsc(RSC_DEFAULTS), []); const [enabled, setEnabled] = useState<Set<Toggle>>(() => new Set(['Panel IDs','Hinges','Bounding Boxes']));
  const bounds = { minX: -30, minY: -30, width: 2 * (RSC_DEFAULTS.length + RSC_DEFAULTS.width) + RSC_DEFAULTS.glueFlap + 60, height: RSC_DEFAULTS.height + RSC_DEFAULTS.width + 60 };
  const toggle = (name: Toggle) => setEnabled((current) => { const next = new Set(current); if (next.has(name)) next.delete(name); else next.add(name); return next; });
  return <main className="dev-page geometry-page"><header className="dev-header"><div><span className="eyebrow">GEOMETRY ENGINEERING VIEW</span><h1>RSC canonical graph</h1><p>Every overlay is derived from the current OPD panels, segments, and hinges.</p></div><Link href="/">← Return to editor</Link></header><div className="geometry-layout"><aside className="debug-toggles"><h2>Overlays</h2>{TOGGLES.map((name) => <label key={name}><input type="checkbox" checked={enabled.has(name)} onChange={() => toggle(name)}/><span>{name}</span></label>)}<dl><div><dt>Points</dt><dd>{definition.geometry.segments.length * 2}</dd></div><div><dt>Segments</dt><dd>{definition.geometry.segments.length}</dd></div><div><dt>Panels</dt><dd>{definition.panels.length}</dd></div><div><dt>Hinges</dt><dd>{definition.hinges.length}</dd></div></dl></aside><section className="geometry-canvas"><svg viewBox={`${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`} aria-label="Geometry debug drawing">
    <g className="debug-panels">{definition.panels.map((panel) => <polygon key={panel.id} points={points(panel.polygon)}/>)}</g><g className="debug-cuts">{definition.geometry.segments.filter((item) => item.semantic === 'cut').map((item) => <line key={item.id} x1={item.start.x} y1={item.start.y} x2={item.end.x} y2={item.end.y}/>)}</g><g className="debug-creases">{definition.geometry.segments.filter((item) => item.semantic === 'crease').map((item) => <line key={item.id} x1={item.start.x} y1={item.start.y} x2={item.end.x} y2={item.end.y}/>)}</g>
    {enabled.has('Bounding Boxes') ? <g className="debug-bounds">{definition.panels.map((panel) => { const box = panelBounds(panel); return <rect key={panel.id} x={box.minX} y={box.minY} width={box.width} height={box.height}/>; })}</g> : null}
    {enabled.has('Hinges') ? <g className="debug-hinges">{definition.hinges.map((hinge) => <line key={hinge.id} x1={hinge.axisStart.x} y1={hinge.axisStart.y} x2={hinge.axisEnd.x} y2={hinge.axisEnd.y}/>)}</g> : null}
    {enabled.has('Panel IDs') || enabled.has('Normals') || enabled.has('Polygon Winding') ? <g className="debug-text">{definition.panels.map((panel) => { const box = panelBounds(panel); const x = box.minX + box.width / 2; const y = box.minY + box.height / 2; return <g key={panel.id}>{enabled.has('Panel IDs') ? <text x={x} y={y}>{panel.id}</text> : null}{enabled.has('Normals') ? <><line x1={x} y1={y} x2={x} y2={y - Math.min(20,box.height/3)}/><text x={x + 3} y={y - Math.min(20,box.height/3)}>N+</text></> : null}{enabled.has('Polygon Winding') ? <text x={x} y={y + 12}>CW · area {Math.round(box.width * box.height)}</text> : null}</g>; })}</g> : null}
    {enabled.has('Point IDs') ? <g className="debug-points">{definition.geometry.segments.flatMap((segment) => [segment.start,segment.end]).map((point,index) => <g key={`${point.id}:${index}`}><circle cx={point.x} cy={point.y} r="2"/><text x={point.x + 3} y={point.y - 3}>{point.id}</text></g>)}</g> : null}
    {enabled.has('Segment IDs') ? <g className="debug-text segment-labels">{definition.geometry.segments.map((segment) => <text key={segment.id} x={(segment.start.x + segment.end.x)/2} y={(segment.start.y + segment.end.y)/2}>{segment.id}</text>)}</g> : null}
    {enabled.has('Intersections') ? <g className="debug-intersections">{definition.hinges.flatMap((hinge) => [hinge.axisStart,hinge.axisEnd]).map((point,index) => <circle key={index} cx={point.x} cy={point.y} r="3"/>)}</g> : null}
    {enabled.has('Snapped Endpoints') ? <g className="debug-snaps">{definition.geometry.segments.map((segment) => <circle key={segment.id} cx={segment.start.x} cy={segment.start.y} r="2.5"/>)}</g> : null}
  </svg></section></div></main>;
}
