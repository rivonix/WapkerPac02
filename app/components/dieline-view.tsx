'use client';
import { segmentPath } from '@/packages/geometry/src/curves';
import { panelPath } from '@/packages/geometry/src/panel-shape';
import { DimensionSummary } from './dimension-summary';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { definitionBounds, panelBounds } from '@/packages/dieline/src/rsc';
import { packageDimensions } from '@/packages/dieline/src/dimensions';
import { artworkFrame, artworkPanels, artworkSide, artworkSvgTransform, artworkScalePatch, isSheetArtwork } from '@/packages/artwork/src';
import type { ArtworkPlacement, OpenPackDefinition } from '@/packages/packaging-format/src';

export type EditorSelection = { type: 'panel' | 'segment' | 'hinge' | 'artwork'; id: string } | null;
export type Camera2D = { zoom: number; panX: number; panY: number };
export type DimensionFocus = 'length' | 'width' | 'height' | null;

export function DielineView({ definition, selection, onSelect, tool, camera, onCameraChange, showGrid, showRuler, showIds, highlightedDimension = null, onDimensionEdit, onCursorChange, onArtworkMove, onArtworkTransformStart, onArtworkTransformEnd }: {
  definition: OpenPackDefinition;
  selection: EditorSelection;
  onSelect: (selection: EditorSelection) => void;
  tool: 'select' | 'pan';
  camera: Camera2D;
  onCameraChange: (camera: Camera2D) => void;
  showGrid: boolean;
  showRuler: boolean;
  showIds: boolean;
  highlightedDimension?: DimensionFocus;
  onDimensionEdit?: (key: NonNullable<DimensionFocus>) => void;
  onCursorChange: (point: { x: number; y: number } | null) => void;
  onArtworkMove?: (id: string, patch: Partial<Pick<OpenPackDefinition['artwork'][number], 'x' | 'y' | 'scale' | 'rotation'>>) => void;
  onArtworkTransformStart?: () => void;
  onArtworkTransformEnd?: () => void;
}) {
  const bounds = definitionBounds(definition); const pad = Math.max(32, bounds.width * 0.12, bounds.height * 0.08);
  const baseWidth = bounds.width + pad * 2; const baseHeight = bounds.height + pad * 2;
  const viewWidth = baseWidth / camera.zoom; const viewHeight = baseHeight / camera.zoom;
  const viewMinX = bounds.minX - pad + (baseWidth - viewWidth) / 2 + camera.panX;
  const viewMinY = bounds.minY - pad + (baseHeight - viewHeight) / 2 + camera.panY;
  const viewBox = `${viewMinX} ${viewMinY} ${viewWidth} ${viewHeight}`;
  const svgRef = useRef<SVGSVGElement>(null); const [drag, setDrag] = useState<{ clientX: number; clientY: number; panX: number; panY: number } | null>(null);
  const [artDrag, setArtDrag] = useState<{ id: string; sceneX: number; sceneY: number; x: number; y: number; width: number; height: number; box: ReturnType<typeof panelBounds>; sheet: boolean } | null>(null);
  const [artTransform, setArtTransform] = useState<{ id: string; mode: 'scale' | 'rotate'; centerX: number; centerY: number; startDistance: number; startAngle: number; startScale: number; startRotation: number; startItem: ArtworkPlacement } | null>(null);
  const clipPrefix = useId().replace(/:/g, '');
  const [proofSide, setProofSide] = useState<'outside' | 'inside'>('outside');
  const hingeBySegment = useMemo(() => new Map(definition.hinges.map((hinge) => [hinge.segmentId, hinge])), [definition.hinges]);
  const selectedArtwork = selection?.type === 'artwork' ? definition.artwork.find((item) => item.id === selection.id) : null;
  const selectedPanel = selection?.type === 'panel' ? definition.panels.find((panel) => panel.id === selection.id) : selectedArtwork ? definition.panels.find((panel) => panel.id === selectedArtwork.panelId) : null;
  const dimensionGuides = packageDimensions(definition);
  const [viewport, setViewport] = useState({ width: 600, height: 600 });
  useEffect(()=>{const node=svgRef.current;if(!node)return;const wheel=(event:WheelEvent)=>{event.preventDefault();const factor=event.deltaY>0?.88:1.14;onCameraChange({...camera,zoom:Math.max(.35,Math.min(8,camera.zoom*factor))});};node.addEventListener('wheel',wheel,{passive:false});return()=>node.removeEventListener('wheel',wheel);});
  useEffect(() => {
    if (!svgRef.current) return;
    const observer = new ResizeObserver(([entry]) => setViewport({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(svgRef.current);
    return () => observer.disconnect();
  }, []);
  const screenScale = Math.max(.01, Math.min(viewport.width / viewWidth, viewport.height / viewHeight));
  const scenePoint = (clientX: number, clientY: number) => { const rect = svgRef.current?.getBoundingClientRect(); if (!rect) return null; const scale = Math.min(rect.width / viewWidth, rect.height / viewHeight); const offsetX = (rect.width - viewWidth * scale) / 2; const offsetY = (rect.height - viewHeight * scale) / 2; return { x: viewMinX + (clientX - rect.left - offsetX) / scale, y: viewMinY + (clientY - rect.top - offsetY) / scale }; };
  const artworkGeometry = (item: ArtworkPlacement) => artworkPanels(definition, item).length ? artworkFrame(definition, item) : null;
  const activeProofSide = selectedArtwork ? artworkSide(selectedArtwork) : proofSide;
  const snap = (value: number, targets: number[]) => { const threshold = 6 / camera.zoom; const target = targets.find((candidate) => Math.abs(candidate - value) <= threshold); return target ?? value; };
  return <div className={`dieline-surface ${showGrid ? 'grid-on' : ''}`} data-testid="dieline-view">
    {showRuler ? <><div className="ruler ruler-x"><span>{Math.round(viewMinX)}</span><span>{Math.round(viewMinX + viewWidth / 2)}</span><span>{Math.round(viewMinX + viewWidth)}</span></div><div className="ruler ruler-y"><span>{Math.round(viewMinY)}</span><span>{Math.round(viewMinY + viewHeight / 2)}</span><span>{Math.round(viewMinY + viewHeight)}</span></div></> : null}
    <svg ref={svgRef} id="openpack-dieline" className={`dieline tool-${tool}`} viewBox={viewBox} preserveAspectRatio="xMidYMid meet" role="group" aria-label={`${definition.name} parametric dieline`} onPointerDown={(event) => { if (tool === 'pan' || event.button === 1) { event.currentTarget.setPointerCapture(event.pointerId); setDrag({ clientX: event.clientX, clientY: event.clientY, panX: camera.panX, panY: camera.panY }); } }} onPointerMove={(event) => {
      const scene = scenePoint(event.clientX, event.clientY); onCursorChange(scene);
      if (artDrag && scene && onArtworkMove) {
        const rawX = artDrag.x + scene.x - artDrag.sceneX; const rawY = artDrag.y + scene.y - artDrag.sceneY;
        const edgeX = Math.max(0, (artDrag.box.width - artDrag.width) / 2); const edgeY = Math.max(0, (artDrag.box.height - artDrag.height) / 2);
        onArtworkMove(artDrag.id, { x: snap(rawX, artDrag.sheet ? [0, (artDrag.box.width-artDrag.width)/2, artDrag.box.width-artDrag.width] : [0, -edgeX, edgeX]), y: snap(rawY, artDrag.sheet ? [0, (artDrag.box.height-artDrag.height)/2, artDrag.box.height-artDrag.height] : [0, -edgeY, edgeY]) });
      }
      if (artTransform && scene && onArtworkMove) {
        const dx = scene.x - artTransform.centerX; const dy = scene.y - artTransform.centerY;
        if (artTransform.mode === 'scale') onArtworkMove(artTransform.id, artworkScalePatch(artTransform.startItem, Math.max(.2, Math.min(5, artTransform.startScale * Math.max(1, Math.hypot(dx, dy)) / Math.max(1, artTransform.startDistance)))));
        else onArtworkMove(artTransform.id, { rotation: Math.round(artTransform.startRotation + Math.atan2(dy, dx) * 180 / Math.PI - artTransform.startAngle) });
      }
      if (drag) { const rect = svgRef.current?.getBoundingClientRect(); if (!rect) return; onCameraChange({ ...camera, panX: drag.panX - (event.clientX - drag.clientX) / rect.width * viewWidth, panY: drag.panY - (event.clientY - drag.clientY) / rect.height * viewHeight }); }
    }} onPointerUp={() => { const transformed = Boolean(artDrag || artTransform); setDrag(null); setArtDrag(null); setArtTransform(null); if (transformed) onArtworkTransformEnd?.(); }} onPointerLeave={() => { setDrag(null); onCursorChange(null); }}>
      <defs>{definition.artwork.map((item,index)=><clipPath key={item.id} id={`${clipPrefix}-art-${index}`} clipPathUnits="userSpaceOnUse">{artworkPanels(definition,item).map(panel=><path key={panel.id} d={panelPath(panel)} clipRule="evenodd" fillRule="evenodd"/>)}</clipPath>)}</defs>
      <g id="panels" className="panel-regions">{definition.panels.map((panel) => <path key={panel.id} data-panel-id={panel.id} d={panelPath(panel)} fillRule="evenodd" className={selection?.type === 'panel' && selection.id === panel.id ? 'selected' : selectedArtwork?.panelId === panel.id ? 'artwork-target' : ''} onClick={(event) => { event.stopPropagation(); onSelect({ type: 'panel', id: panel.id }); }}><title>{panel.label}</title></path>)}</g>
      {selectedPanel && selectedPanel.role !== 'glue' ? (() => { const box = panelBounds(selectedPanel); return <g className="panel-guides" pointerEvents="none"><rect className="bleed-guide" x={box.minX - 3} y={box.minY - 3} width={box.width + 6} height={box.height + 6}/><rect className="safe-guide" x={box.minX + 5} y={box.minY + 5} width={Math.max(0, box.width - 10)} height={Math.max(0, box.height - 10)}/></g>; })() : null}
      <g id="artwork">{definition.artwork.filter((item) => !item.hidden && item.previewUrl && artworkSide(item) === activeProofSide).map((item) => { const geometry = artworkGeometry(item); if (!geometry) return null; const { box, width, height, x, y, centerX, centerY } = geometry; const clipId = `${clipPrefix}-art-${definition.artwork.indexOf(item)}`; const selected = selection?.type === 'artwork' && selection.id === item.id; return <g key={item.id} className={selected ? 'artwork-selection' : ''} data-artwork-space={item.coordinateSpace??'panel-local'} data-artwork-side={artworkSide(item)}>
        <g clipPath={`url(#${clipId})`}>
        <image transform={artworkSvgTransform(definition,item)} data-artwork-id={item.id} href={item.previewUrl} x={x} y={y} width={width} height={height} opacity={item.opacity} preserveAspectRatio="none" className={selected ? 'selected-artwork' : ''} onPointerDown={(event) => { if (!onArtworkMove || item.locked) return; event.stopPropagation(); const scene = scenePoint(event.clientX, event.clientY); if (scene) { event.currentTarget.setPointerCapture(event.pointerId); onArtworkTransformStart?.(); setArtDrag({ id: item.id, sceneX: scene.x, sceneY: scene.y, x: item.x, y: item.y, width, height, box, sheet: isSheetArtwork(item) }); onSelect({ type: 'artwork', id: item.id }); } }} onClick={(event) => { event.stopPropagation(); onSelect({ type: 'artwork', id: item.id }); }}/>
        </g>
        {selected && !item.locked ? <g className="artwork-handles" transform={`rotate(${item.rotation} ${centerX} ${centerY})`}>
          <rect x={x} y={y} width={width} height={height}/>
          <line x1={centerX} y1={y} x2={centerX} y2={y - 14 / camera.zoom}/>
          <circle className="rotate-handle" cx={centerX} cy={y - 17 / camera.zoom} r={5 / camera.zoom} onPointerDown={(event) => { event.stopPropagation(); const scene = scenePoint(event.clientX, event.clientY); if (!scene) return; event.currentTarget.setPointerCapture(event.pointerId); onArtworkTransformStart?.(); setArtTransform({ id: item.id, mode: 'rotate', centerX, centerY, startDistance: 1, startAngle: Math.atan2(scene.y - centerY, scene.x - centerX) * 180 / Math.PI, startScale: item.scale, startRotation: item.rotation, startItem: item }); }}/>
          <rect className="scale-handle" x={x + width - 5 / camera.zoom} y={y + height - 5 / camera.zoom} width={10 / camera.zoom} height={10 / camera.zoom} rx={2 / camera.zoom} onPointerDown={(event) => { event.stopPropagation(); const scene = scenePoint(event.clientX, event.clientY); if (!scene) return; event.currentTarget.setPointerCapture(event.pointerId); onArtworkTransformStart?.(); setArtTransform({ id: item.id, mode: 'scale', centerX, centerY, startDistance: Math.hypot(scene.x - centerX, scene.y - centerY), startAngle: 0, startScale: item.scale, startRotation: item.rotation, startItem: item }); }}/>
        </g> : null}
      </g>; })}</g>
      <g id="cut" className="production-lines cut-lines">{definition.geometry.segments.filter((item) => item.semantic === 'cut').map((item) => { const active = selection?.type === 'segment' && selection.id === item.id; return <g key={item.id} data-segment-id={item.id} className={`production-segment ${active ? 'selected' : ''}`} onClick={(event) => { event.stopPropagation(); onSelect({ type: 'segment', id: item.id }); }}><path className="segment-line" d={segmentPath(item)}/><path className="segment-hit" d={segmentPath(item)}/><title>{showIds ? item.id : 'Cut / die-cut line'}</title></g>; })}</g>
      <g id="crease" className="production-lines crease-lines">{definition.geometry.segments.filter((item) => item.semantic === 'crease').map((item) => { const hinge = hingeBySegment.get(item.id); const active = selection?.type === 'hinge' && selection.id === hinge?.id; return <g key={item.id} data-segment-id={item.id} data-hinge-id={hinge?.id} className={`production-segment ${active ? 'selected' : ''}`} onClick={(event) => { event.stopPropagation(); onSelect(hinge ? { type: 'hinge', id: hinge.id } : { type: 'segment', id: item.id }); }}><path className="segment-line" d={segmentPath(item)}/><path className="segment-hit" d={segmentPath(item)}/><title>{showIds ? hinge ? `${hinge.id} · ${hinge.direction} ${hinge.targetAngle}°` : item.id : `Fold line · ${hinge?.direction === 'mountain' ? 'Mountain' : 'Valley'} ${hinge?.targetAngle ?? 0}°`}</title></g>; })}</g>
      {(['score', 'perforation'] as const).map((semantic) => <g id={semantic} className={`production-lines ${semantic}-lines`} key={semantic}>{definition.geometry.segments.filter((item) => item.semantic === semantic).map((item) => { const active = selection?.type === 'segment' && selection.id === item.id; return <g key={item.id} data-segment-id={item.id} className={`production-segment ${active ? 'selected' : ''}`} onClick={(event) => { event.stopPropagation(); onSelect({ type: 'segment', id: item.id }); }}><path className="segment-line" d={segmentPath(item)}/><path className="segment-hit" d={segmentPath(item)}/><title>{showIds ? item.id : `${semantic === 'score' ? 'Score' : 'Perforation'} line`}</title></g>; })}</g>)}
      {showIds ? <g className="debug-labels" pointerEvents="none">{definition.panels.map((panel) => { const x = panel.polygon.reduce((sum, item) => sum + item.x, 0) / panel.polygon.length; const y = panel.polygon.reduce((sum, item) => sum + item.y, 0) / panel.polygon.length; return <text key={panel.id} x={x} y={y}>{panel.id.replace('panel:', '')}</text>; })}{definition.geometry.segments.map((segment) => <text className="segment-id" key={segment.id} x={(segment.start.x + segment.end.x) / 2} y={(segment.start.y + segment.end.y) / 2}>{segment.id.replace(/^(cut|crease):/, '')}</text>)}</g> : null}
      <g id="dimensions" className={`dimensions ${highlightedDimension ? 'is-focused' : ''}`} style={{ fontSize: 15 / screenScale }}>
        {dimensionGuides.map((guide) => {
          const active = highlightedDimension === guide.key;
          const editable = Boolean(onDimensionEdit);
          const hitThickness = 22 / screenScale;
          const pillW = 150 / screenScale;
          const pillH = 28 / screenScale;
          if (guide.orientation === 'horizontal') {
            const isLength = guide.key === 'length';
            const lane = isLength ? bounds.minY - pad * .5 : bounds.maxY + pad * .5;
            const source = guide.source;
            const labelY = lane + (isLength ? -pad * .16 : pad * .3);
            const middle = (guide.min + guide.max) / 2;
            return <g key={guide.key} onClick={(event) => {event.stopPropagation();onDimensionEdit?.(guide.key);}} onKeyDown={(event) => {if(event.key==='Enter'||event.key===' '){event.preventDefault();onDimensionEdit?.(guide.key);}}} data-dimension={guide.key} data-editable={editable ? 'true' : undefined} data-measured-value={guide.value} className={`dimension-guide dimension-horizontal ${active ? 'active' : ''}`}>
              <line className="dimension-extension" x1={guide.min} y1={source} x2={guide.min} y2={lane}/><line className="dimension-extension" x1={guide.max} y1={source} x2={guide.max} y2={lane}/>
              <line className="dimension-measure" x1={guide.min} y1={lane} x2={guide.max} y2={lane}/>
              <line className="dimension-tick" x1={guide.min} y1={lane - pad * .1} x2={guide.min} y2={lane + pad * .1}/><line className="dimension-tick" x1={guide.max} y1={lane - pad * .1} x2={guide.max} y2={lane + pad * .1}/>
              {editable ? <rect className="dimension-hit" x={guide.min} y={lane - hitThickness / 2} width={Math.max(1, guide.max - guide.min)} height={hitThickness} pointerEvents="all"/> : null}
              {editable ? <rect className="dimension-label-hit" x={middle - pillW / 2} y={labelY - pillH * .72} width={pillW} height={pillH} rx={pillH / 2} pointerEvents="all"/> : null}
              <text role={editable ? 'button' : undefined} tabIndex={editable ? 0 : undefined} aria-label={editable ? `Edit ${guide.label}` : undefined} pointerEvents="all" x={middle} y={labelY}>{guide.label} ({guide.short}) · {guide.value} mm</text><title>{`${guide.label}: ${guide.value} millimeters`}</title>
            </g>;
          }
          const isWidth = guide.key === 'width';
          const lane = isWidth ? bounds.minX - pad * .5 : bounds.maxX + pad * .5;
          const source = guide.source;
          const labelX = lane + (isWidth ? -pad * .18 : pad * .18); const middle = (guide.min + guide.max) / 2;
          return <g key={guide.key} onClick={(event) => {event.stopPropagation();onDimensionEdit?.(guide.key);}} onKeyDown={(event) => {if(event.key==='Enter'||event.key===' '){event.preventDefault();onDimensionEdit?.(guide.key);}}} data-dimension={guide.key} data-editable={editable ? 'true' : undefined} data-measured-value={guide.value} className={`dimension-guide dimension-vertical ${active ? 'active' : ''}`}>
            <line className="dimension-extension" x1={source} y1={guide.min} x2={lane} y2={guide.min}/><line className="dimension-extension" x1={source} y1={guide.max} x2={lane} y2={guide.max}/>
            <line className="dimension-measure" x1={lane} y1={guide.min} x2={lane} y2={guide.max}/>
            <line className="dimension-tick" x1={lane - pad * .1} y1={guide.min} x2={lane + pad * .1} y2={guide.min}/><line className="dimension-tick" x1={lane - pad * .1} y1={guide.max} x2={lane + pad * .1} y2={guide.max}/>
            {editable ? <rect className="dimension-hit" x={lane - hitThickness / 2} y={guide.min} width={hitThickness} height={Math.max(1, guide.max - guide.min)} pointerEvents="all"/> : null}
            {editable ? <rect className="dimension-label-hit" x={labelX - pillW / 2} y={middle - pillH * .72} width={pillW} height={pillH} rx={pillH / 2} transform={`rotate(-90 ${labelX} ${middle})`} pointerEvents="all"/> : null}
            <text role={editable ? 'button' : undefined} tabIndex={editable ? 0 : undefined} aria-label={editable ? `Edit ${guide.label}` : undefined} pointerEvents="all" x={labelX} y={middle} transform={`rotate(-90 ${labelX} ${middle})`}>{guide.label} ({guide.short}) · {guide.value} mm</text><title>{`${guide.label}: ${guide.value} millimeters`}</title>
          </g>;
        })}
      </g>
    </svg>
    {definition.artwork.length ? <label className="artwork-proof-side">ด้านพิมพ์ <select aria-label="Artwork proof side" value={activeProofSide} onChange={e=>{onSelect(null);setProofSide(e.target.value as typeof proofSide);}}><option value="outside">ด้านนอก</option><option value="inside">ด้านใน · แผ่นคลี่มองจากด้านนอก</option></select></label> : null}
    <DimensionSummary definition={definition} active={highlightedDimension} onEdit={onDimensionEdit}/>
  </div>;
}
