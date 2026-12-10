'use client';

import { useEffect, useId, useRef, useState } from 'react';

type NumericInputProps = {
  label: string;
  axis?: 'L' | 'W' | 'H';
  description?: string;
  ariaLabel?: string;
  disabled?: boolean;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onEditStart?: () => void;
  onPreview?: (value: number) => void;
  onCommit: (value: number) => void;
  onCancel?: () => void;
  onFocusChange?: (focused: boolean) => void;
};

// An empty or partially typed number is a draft, never zero or a new dimension.
const parseDraft = (text: string) => /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text.trim()) ? Number(text) : NaN;

export function NumericInput({ label, axis, description, ariaLabel, disabled = false, value, min, max, step, unit = 'mm', onEditStart, onPreview, onCommit, onCancel, onFocusChange }: NumericInputProps) {
  const [draft, setDraft] = useState(String(value));
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');
  const draftRef = useRef(String(value));
  const editing = useRef(false);
  const startValue = useRef(value);
  const previewTimer = useRef<number | null>(null);
  const helpId = useId();
  const inputId=useId();
  const displayValue = isEditing ? draft : String(value);
  const valid = (number: number) => Number.isFinite(number) && number >= min && number <= max;
  const invalid = !valid(parseDraft(displayValue));

  useEffect(() => () => { if (previewTimer.current !== null) window.clearTimeout(previewTimer.current); }, []);

  const clearPreview = () => { if (previewTimer.current !== null) window.clearTimeout(previewTimer.current); previewTimer.current = null; };
  const setText = (text: string) => { draftRef.current = text; setDraft(text); };
  const restore = () => { setText(String(startValue.current)); if (onCancel) onCancel(); else onPreview?.(startValue.current); };
  const finish = () => {
    if (!editing.current) return;
    clearPreview();
    editing.current = false;
    setIsEditing(false);
    const next = parseDraft(draftRef.current);
    if (!valid(next)) { restore(); setMessage(`Use ${min}–${max} ${unit}. Previous value restored.`); }
    else { setText(String(next)); onCommit(next); setMessage(''); }
    onFocusChange?.(false);
  };

  const nudge=(direction:number)=>{
    if(disabled)return;
    clearPreview();const current=parseDraft(isEditing ? draftRef.current : String(value));
    const next=Number(Math.max(min,Math.min(max,(valid(current)?current:value)+direction*step)).toFixed(4));
    if(!editing.current)onEditStart?.();
    editing.current=false;setIsEditing(false);setText(String(next));setMessage('');onCommit(next);onFocusChange?.(false);document.getElementById(inputId)?.blur();
  };
  return <div className={`numeric-field ${axis?'dimension-field':''} ${invalid ? 'invalid' : ''}`} data-axis={axis}>
    <label htmlFor={inputId} className="numeric-label">{axis ? <b aria-hidden="true">{axis}</b> : null}<span>{axis?(description??{L:'ความยาว',W:'ความกว้าง',H:'ความสูง'}[axis]):label}{axis?<small>{label}</small>:null}</span></label>
    <div className="numeric-control">
      <button type="button" aria-label={`Decrease ${ariaLabel??label}`} disabled={disabled||value<=min} onMouseDown={e=>e.preventDefault()} onClick={()=>nudge(-1)}>−</button>
      <input id={inputId} aria-label={ariaLabel ?? `${label} ${unit}`} aria-invalid={invalid} aria-describedby={helpId} type="text" disabled={disabled} inputMode="decimal" value={displayValue}
        onFocus={() => { editing.current = true; setIsEditing(true); startValue.current = value; setText(String(value)); setMessage(''); onEditStart?.(); onFocusChange?.(true); }}
        onChange={(event) => {
          clearPreview();
          setText(event.target.value); setMessage('');
          const next = parseDraft(event.target.value);
          if (valid(next) && onPreview) previewTimer.current = window.setTimeout(() => { previewTimer.current = null; onPreview(next); }, 200);
        }}
        onBlur={finish}
        onKeyDown={(event) => {
          if (event.key === 'Enter') { event.preventDefault(); finish(); event.currentTarget.blur(); }
          if (event.key === 'Escape') { event.preventDefault(); clearPreview(); editing.current = false; setIsEditing(false); restore(); setMessage('Change cancelled.'); onFocusChange?.(false); event.currentTarget.blur(); }
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault(); clearPreview();
            const current = parseDraft(draftRef.current);
            const direction = event.key === 'ArrowUp' ? 1 : -1;
            const next = Number(Math.max(min, Math.min(max, (valid(current) ? current : startValue.current) + direction * step * (event.shiftKey ? 10 : 1))).toFixed(4));
            setText(String(next)); setMessage(''); onPreview?.(next);
          }
        }}/>
      <em>{unit}</em>
      <button type="button" aria-label={`Increase ${ariaLabel??label}`} disabled={disabled||value>=max} onMouseDown={e=>e.preventDefault()} onClick={()=>nudge(1)}>+</button>
    </div>
    <small id={helpId} className="numeric-help" aria-live="polite">{invalid ? `Enter ${min}–${max} ${unit}` : message || `${min}–${max} ${unit}`}</small>
  </div>;
}
