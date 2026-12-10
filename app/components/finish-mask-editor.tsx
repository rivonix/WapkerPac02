'use client';
import { useEffect, useRef, useState } from 'react';
import type { OpenPackDefinition, PrintFinishMask } from '@/packages/packaging-format/src';
import { createSurfaceFinish, finishInSpace, fitFinishToSheet, reorderFinish, type SurfaceFinishKind } from '@/packages/finishes/src/authoring';
import { NumericInput } from './numeric-input';

type Props = {
  projectId: string; definition: OpenPackDefinition; getDefinition: () => OpenPackDefinition; preferredPanelId?: string;
  onChange: (edit: (masks: PrintFinishMask[]) => PrintFinishMask[], message: string) => void;
};
export function FinishMaskEditor({ projectId, definition, getDefinition, preferredPanelId, onChange }: Props) {
  const [selectedId, setSelectedId] = useState(''), [kind, setKind] = useState<SurfaceFinishKind>('spot-uv');
  const [side, setSide] = useState<PrintFinishMask['side']>('outside'), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null), replacing = useRef<string | null>(null), controller = useRef<AbortController | null>(null), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; controller.current?.abort(); }; }, [projectId]);
  const masks = definition.finishMasks ?? [], selected = masks.find(m => m.id === selectedId) ?? masks[0];
  const surface = selected?.kind === 'spot-uv' || selected?.kind === 'foil' ? selected.parameters : undefined;
  const update = (edit: (mask: PrintFinishMask) => PrintFinishMask) => {
    if (selected) onChange(current => current.map(m => m.id === selected.id ? edit(m) : m), 'Print finish updated');
  };
  const upload = async (file: File) => {
    const replaceId = replacing.current; replacing.current = null;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'].includes(file.type) || file.size < 1 || file.size > 10 * 1024 * 1024) {
      setError('ใช้ PNG, JPG, WebP หรือ safe SVG ไม่เกิน 10 MB'); return;
    }
    const initial = getDefinition(), uploadKind = kind, uploadSide = side, anchor = preferredPanelId;
    controller.current?.abort(); const abort = new AbortController(); controller.current = abort; setBusy(true); setError('');
    try {
      const form = new FormData(); form.append('file', file);
      const response = await fetch('/api/artwork', { method: 'POST', body: form, signal: abort.signal });
      const result = await response.json() as { key: string; url: string; error?: string };
      if (!response.ok) throw Error(result.error ?? 'Mask upload failed');
      const size = await new Promise<{ width: number; height: number }>((resolve, reject) => {
        const image = new Image();
        const cleanup = () => { clearTimeout(timer); image.onload = null; image.onerror = null; abort.signal.removeEventListener('abort', cancelled); };
        const fail = (message: string) => { cleanup(); image.src = ''; reject(Error(message)); };
        const cancelled = () => fail('Mask upload cancelled');
        const timer = setTimeout(() => fail('Mask image load timed out'), 15_000);
        abort.signal.addEventListener('abort', cancelled, { once: true });
        image.onload = () => { const width = image.naturalWidth, height = image.naturalHeight; cleanup();
          if (!width || !height || width * height > 16_777_216) reject(Error('Mask image must be at most 16 megapixels')); else resolve({ width, height }); };
        image.onerror = () => fail('Uploaded mask could not be decoded'); image.src = result.url;
      });
      if (!mounted.current || abort.signal.aborted) return;
      const latest = getDefinition();
      if (latest.metadata.templateId !== initial.metadata.templateId) throw Error('Structure changed during upload. Add the mask again.');
      const replacement = replaceId ? latest.finishMasks?.find(m => m.id === replaceId) : undefined;
      if (replaceId && !replacement) throw Error('Mask was removed during upload; no placement changed.');
      const asset = { objectKey: result.key, previewUrl: result.url, mimeType: file.type };
      const mask = replacement ? { ...replacement, asset } : createSurfaceFinish(latest, {
        id: 'finish:' + crypto.randomUUID(), name: file.name, asset, kind: uploadKind, side: uploadSide,
        pixelWidth: size.width, pixelHeight: size.height, panelId: anchor });
      onChange(current => replacement ? current.map(m => m.id === replacement.id ? { ...m, asset } : m) : [...current, mask],
        replacement ? 'Mask asset replaced; physical placement preserved' : 'Print finish mask added');
      setSelectedId(mask.id);
    } catch (e) { if (mounted.current && !abort.signal.aborted) setError(e instanceof Error ? e.message : 'Mask upload failed'); }
    finally { if (mounted.current && controller.current === abort) setBusy(false); }
  };
  const num = (key: keyof PrintFinishMask['transform'], min: number, max: number, step: number, unit = 'mm') => selected &&
    <NumericInput key={selected.id + key} label={key} ariaLabel={'Finish ' + key} value={selected.transform[key]} min={min} max={max} step={step} unit={unit}
      onCommit={value => update(m => ({ ...m, transform: { ...m.transform, [key]: value } }))} />;

  return <section className="finish-mask-editor" data-testid="finish-mask-editor" aria-label="Spot UV and Foil masks">
    <h3>Spot UV / Foil เฉพาะจุด</h3><p>ขาว = ลงเอฟเฟกต์ · ดำ = ไม่ลง หรือเลือก Alpha สำหรับภาพโปร่งใส ใช้ Solid 3D/ภาพ/วิดีโอ ไม่ใช่เพลทแยกสีหรือแม่พิมพ์ฟอยล์</p>
    <fieldset disabled={busy}><legend>เพิ่มมาสก์</legend><div className="finish-editor-grid">
      <label className="select-field"><span>เอฟเฟกต์ใหม่</span><select aria-label="New finish kind" value={kind} onChange={e => setKind(e.target.value as SurfaceFinishKind)}><option value="spot-uv">Spot UV</option><option value="foil">Foil</option></select></label>
      <label className="select-field"><span>ด้านใหม่</span><select aria-label="New finish side" value={side} onChange={e => setSide(e.target.value as typeof side)}><option value="outside">ด้านนอก</option><option value="inside">ด้านใน</option></select></label>
    </div><button className="button-outline" onClick={() => { replacing.current = null; input.current?.click(); }}>เพิ่มมาสก์ {kind === 'foil' ? 'Foil' : 'Spot UV'}</button>
    <input ref={input} data-testid="finish-mask-file" className="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e => { const file = e.target.files?.[0]; if (file) void upload(file); e.target.value = ''; }} />
    {masks.length ? <>
      <label className="select-field"><span>ชั้นมาสก์ · ล่าง → บน</span><select aria-label="Selected finish mask" value={selected?.id ?? ''} onChange={e => setSelectedId(e.target.value)}>{masks.map((m, i) => <option key={m.id} value={m.id}>{i + 1}. {m.name} · {m.kind}{m.hidden ? ' · ซ่อน' : ''}</option>)}</select></label>
      {selected ? <div key={selected.id} className="finish-mask-controls">
        <label className="select-field"><span>ชื่อมาสก์</span><input aria-label="Finish name" defaultValue={selected.name} key={selected.name} maxLength={160} onBlur={e => { const name = e.target.value.trim(); if (name && name !== selected.name) update(m => ({ ...m, name })); else e.target.value = selected.name; }} /></label>
        <div className="finish-mask-actions">
          <button onClick={() => update(m => ({ ...m, hidden: !m.hidden }))}>{selected.hidden ? 'แสดงมาสก์' : 'ซ่อนมาสก์'}</button>
          <button onClick={() => { replacing.current = selected.id; input.current?.click(); }}>เปลี่ยนไฟล์มาสก์</button>
          <button aria-label="Move finish down" disabled={masks[0]?.id === selected.id} onClick={() => onChange(current => reorderFinish(current, selected.id, -1), 'Finish layer moved down')}>ชั้นล่าง ↓</button>
          <button aria-label="Move finish up" disabled={masks.at(-1)?.id === selected.id} onClick={() => onChange(current => reorderFinish(current, selected.id, 1), 'Finish layer moved up')}>ชั้นบน ↑</button>
          <button className="danger-ghost" onClick={() => onChange(current => current.filter(m => m.id !== selected.id), 'Finish mask removed')}>ลบมาสก์</button>
        </div>
        {selected.kind === 'emboss' || selected.kind === 'deboss' ? <p role="note">{selected.kind}: ยังไม่รองรับการเรนเดอร์ ซ่อนชั้นนี้ก่อนส่งภาพ เก็บข้อมูลเดิมใน OPD</p> : <>
          <div className="finish-editor-grid">
            <label className="select-field"><span>ด้านพิมพ์</span><select aria-label="Finish side" value={selected.side} onChange={e => update(m => ({ ...m, side: e.target.value as PrintFinishMask['side'] }))}><option value="outside">ด้านนอก</option><option value="inside">ด้านใน</option></select></label>
            <label className="select-field"><span>พิกัดมาสก์</span><select aria-label="Finish coordinate space" disabled={selected.coordinateSpace==='panel-local'&&!definition.panels.some(p=>p.id===selected.panelId)} value={selected.coordinateSpace} onChange={e => update(m => finishInSpace(definition, m, e.target.value as PrintFinishMask['coordinateSpace']))}><option value="panel-local">แผงเดียว</option><option value="sheet-mm">เต็มแผ่นคลี่</option></select></label>
          </div>
          <label className="select-field"><span>แผงอ้างอิง</span><select aria-label="Finish anchor panel" value={selected.panelId ?? ''} onChange={e => update(m => ({ ...m, panelId: e.target.value, transform: { ...m.transform, x: 0, y: 0 } }))}>
            {!definition.panels.some(p => p.id === selected.panelId) ? <option value={selected.panelId ?? ''}>แผงเดิมหายไป · เลือกใหม่</option> : null}
            {definition.panels.map(p => <option key={p.id} value={p.id}>{p.label}{p.role === 'glue' ? ' · ลิ้นกาว' : ''}</option>)}</select></label>
          <p className="artwork-mapping-note">{selected.coordinateSpace === 'sheet-mm' ? 'X/Y จากมุมซ้ายบนแผ่นคลี่' : 'X/Y เยื้องจากกึ่งกลางแผง'} · ขนาดจริง {(selected.transform.width * selected.transform.scale).toFixed(2)} × {(selected.transform.height * selected.transform.scale).toFixed(2)} mm คงเดิมเมื่อปรับขนาดกล่อง{selected.side === 'inside' ? ' · ภาพด้านในกลับ U ครั้งเดียว' : ''}</p>
          <details className="advanced-disclosure" open><summary>ตำแหน่งและขนาด (mm)</summary><div className="finish-editor-grid">
            {num('x', -100000, 100000, 1)}{num('y', -100000, 100000, 1)}{num('width', .01, 100000, 1)}{num('height', .01, 100000, 1)}{num('scale', .01, 100, .1, '×')}{num('rotation', -360, 360, 1, '°')}
          </div></details><button className="button-outline" onClick={() => update(m => fitFinishToSheet(definition, m))}>Fit mask to sheet</button>
          <div className="finish-editor-grid">
            <label className="select-field"><span>อ่านมาสก์จาก</span><select aria-label="Finish channel" value={selected.channel} onChange={e => update(m => ({ ...m, channel: e.target.value as PrintFinishMask['channel'] }))}><option value="luminance">ความสว่าง · ขาว/ดำ</option><option value="alpha">Alpha · ความโปร่งใส</option></select></label>
            {selected.kind === 'foil' ? <label className="select-field"><span>สีฟอยล์</span><input type="color" aria-label="Foil color" value={selected.parameters.color} onChange={e => update(m => m.kind === 'foil' ? { ...m, parameters: { ...m.parameters, color: e.target.value } } : m)} /></label> : null}
          </div>
          <label className="preflight-ack"><input type="checkbox" aria-label="Invert finish mask" checked={selected.invert} onChange={e => update(m => ({ ...m, invert: e.target.checked }))}/>กลับค่ามาสก์</label>
          <label className="preflight-ack"><input type="checkbox" aria-label="Finish on glue flaps" checked={selected.includeGlueFlaps} onChange={e => update(m => ({ ...m, includeGlueFlaps: e.target.checked }))}/>ลงบนลิ้นกาวด้วย (ปกติปิด)</label>
          <div className="finish-editor-grid">
            <NumericInput label="Opacity" ariaLabel="Finish opacity" value={selected.opacity} min={0} max={1} step={.05} unit="" onCommit={value => update(m => ({ ...m, opacity: value }))}/>
            {(['strength', 'roughness'] as const).map(key => <NumericInput key={key} label={key} ariaLabel={'Finish ' + key} value={surface?.[key] ?? 0} min={0} max={1} step={.05} unit="" onCommit={value => update(m => {
              if (m.kind === 'spot-uv') return { ...m, parameters: { ...m.parameters, [key]: value } };
              if (m.kind === 'foil') return { ...m, parameters: { ...m.parameters, [key]: value } };
              return m;
            })} />)}
            {selected.kind === 'foil' ? <NumericInput label="Metalness" ariaLabel="Finish metalness" value={selected.parameters.metalness} min={0} max={1} step={.05} unit="" onCommit={value => update(m => m.kind === 'foil' ? { ...m, parameters: { ...m.parameters, metalness: value } } : m)}/> : null}
          </div>
        </>}
      </div> : null}
    </> : <p>ยังไม่มีมาสก์ · เริ่มด้วยภาพขาว/ดำของบริเวณที่ต้องการลงเอฟเฟกต์</p>}
    </fieldset>{busy ? <p role="status">กำลังอัปโหลดมาสก์…</p> : null}{error ? <p className="form-error" role="alert">{error}</p> : null}
  </section>;
}
