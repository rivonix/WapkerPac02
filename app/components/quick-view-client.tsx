'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SizeReference } from './size-reference';
import { ModelReadiness } from './model-readiness';
import { BoardCompensation } from './board-compensation';
import {AppHeader} from './app-header';
import {materialChoice,selectMaterial,measuredMaterial,boardOptionLabel,BOARD_PROFILES,applyBoardProfile,type MaterialChoice} from '@/packages/dieline/src/materials';
import { dimensionMeaning } from '@/packages/dieline/src/dimensions';
import { FoldingView } from '@/app/components/folding-view';
import { NumericInput } from '@/app/components/numeric-input';
import { DielineView, type Camera2D, type DimensionFocus } from '@/app/components/dieline-view';
import type { CameraState, MaterialSystem, PackagingParameters } from '@/packages/packaging-format/src';
import { templateBySlug } from '@/packages/library/src';
import {portfolioFor} from '@/packages/templates/portfolio';

const dimensionAxes = { length: 'L', width: 'W', height: 'H' } as const;

export default function QuickViewClient({ slug }: { slug: string }) {
  const router = useRouter();
  const template = templateBySlug(slug)!;
  const portfolio=portfolioFor(slug);
  const [parameters, setParameters] = useState<PackagingParameters>({ ...template.defaultParameters });
  const [material, setMaterial] = useState<MaterialSystem>(()=>template.generate!(template.defaultParameters).material);
  const changeMaterial=(next:MaterialSystem)=>{setMaterial(next);setParameters(current=>({...current,boardThickness:next.structural.thickness}));setPlaying(false);};
  const changeParameter=(key:keyof PackagingParameters,value:number)=>{setParameters(current=>({...current,[key]:value}));if(key==='boardThickness')setMaterial(current=>measuredMaterial(current,value));setPlaying(false);};
  const [previewMode, setPreviewMode] = useState<'3d' | '2d'>('3d');
  const [foldProgress,setFoldProgress]=useState(1),[playing,setPlaying]=useState(false);
  const playFrom=useRef(0);
  useEffect(()=>{
    if(!playing)return;
    const from=playFrom.current;let frame=0,start:number|undefined;
    const tick=(now:number)=>{start??=now;const amount=Math.min(1,(now-start)/3600);setFoldProgress(from+(1-from)*amount);if(amount<1)frame=requestAnimationFrame(tick);else setPlaying(false);};
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[playing]);
  const [camera, setCamera] = useState<CameraState>(() => template.generate!(template.defaultParameters).viewState.camera);
  const [camera2d, setCamera2d] = useState<Camera2D>({ zoom: 1, panX: 0, panY: 0 });
  const [dimensionFocus, setDimensionFocus] = useState<DimensionFocus>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => setHydrated(true), 0); return () => window.clearTimeout(timer); }, []);

  const definition = useMemo(() => {
    const flat = template.generate!(parameters);
    return template.generate!(parameters, {
      material,
      foldState: { progress: foldProgress, staged: true, rootPanelId: flat.foldState.rootPanelId },
      viewState: { mode: 'split', splitRatio: .43, showGrid: true, showRuler: false, camera: flat.viewState.camera },
    });
  }, [material, parameters, template, foldProgress]);
  const createProject = async () => {
    setCreating(true); setError('');
    try {
      const currentDefinition = definition;
      const projectDefinition = { ...currentDefinition, foldState: { ...currentDefinition.foldState, progress: 1 } };
      const response = await fetch('/api/projects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: currentDefinition.name, templateVersionId: template.templateVersionId, definition: projectDefinition }) });
      if (!response.ok) throw new Error('Project storage is unavailable');
      const project = await response.json() as { id: string };
      try { window.localStorage.setItem('openpack:experience', 'simple'); } catch { /* optional preference */ }
      router.push(`/projects/${encodeURIComponent(project.id)}`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not create project'); setCreating(false); }
  };

  const focusDimension = (key: NonNullable<DimensionFocus>) => {
    setDimensionFocus(key);
    const input = document.querySelector<HTMLInputElement>(`.quick-fields [data-axis="${dimensionAxes[key]}"] input`);
    input?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    input?.focus();
    input?.select();
  };

  return <main className="quick-route" data-hydrated={hydrated}>
    <AppHeader active="library"/>
    <div className="quick-route-shell"><div className="quick-dialog">
      <Link className="quick-close" aria-label="Back to packaging library" href="/library">×</Link>
      <div className="quick-preview" data-definition-length={parameters.length} data-definition-width={parameters.width} data-definition-height={parameters.height}>
        <div className="quick-preview-tabs">
          <button disabled={!hydrated} className={previewMode === '3d' ? 'active' : ''} onClick={() => setPreviewMode('3d')}>3D โมเดล</button>
          <button disabled={!hydrated} className={previewMode === '2d' ? 'active' : ''} onClick={() => {setPlaying(false);setPreviewMode('2d');}}>เส้นไดคัท 2D</button>
          {previewMode==='3d'?<div className="quick-fold-controls">
            <button className={`fold-play-btn ${playing?'is-playing':''}`} disabled={!hydrated} aria-label={playing?'Pause fold preview':'Play fold preview'} onClick={()=>{playFrom.current=foldProgress>=.99?0:foldProgress;setPlaying(v=>!v);}}>{playing?'⏸ หยุด':'▶ พับกล่อง'}</button>
            <div className="quick-pose-pills" role="group" aria-label="จังหวะการพับด่วน">
              <button type="button" disabled={!hydrated} aria-pressed={foldProgress<=.02} onClick={()=>{setPlaying(false);setFoldProgress(0);}}>แบน</button>
              <button type="button" disabled={!hydrated} aria-pressed={foldProgress>.4&&foldProgress<.75} onClick={()=>{setPlaying(false);setFoldProgress(.58);}}>แง้มฝา</button>
              <button type="button" disabled={!hydrated} aria-pressed={foldProgress>=.98} onClick={()=>{setPlaying(false);setFoldProgress(1);}}>ปิดสนิท</button>
            </div>
            <label><span className="sr-only">Fold</span><input aria-label="Quick preview fold progress" disabled={!hydrated} type="range" min="0" max="1" step=".01" value={foldProgress} onChange={e=>{setPlaying(false);setFoldProgress(Number(e.target.value));}}/><output>{Math.round(foldProgress*100)}%</output></label>
          </div>:null}
        </div>
        {previewMode === '3d'
          ? <div className="quick-interactive-preview"><FoldingView definition={definition} selection={null} onSelect={() => undefined} camera={camera} onCameraChange={setCamera} highlightedDimension={dimensionFocus} onDimensionEdit={focusDimension} simple/></div>
          : <div className="quick-interactive-preview quick-dieline-preview"><DielineView definition={definition} selection={null} onSelect={() => undefined} tool="select" camera={camera2d} onCameraChange={setCamera2d} showGrid={true} showRuler={false} showIds={false} highlightedDimension={dimensionFocus} onDimensionEdit={focusDimension} onCursorChange={() => undefined}/><button className="quick-dieline-fit" onClick={() => setCamera2d({ zoom: 1, panX: 0, panY: 0 })}>พอดีจอ</button></div>}
        <div className="preview-size"><span>Finished size</span><div className="finished-dimensions" aria-label={`Finished size: length ${parameters.length} millimeters, width ${parameters.width} millimeters, height ${parameters.height} millimeters`}>
          {(['length', 'width', 'height'] as const).map((key) => <span key={key}><i>{dimensionAxes[key]}</i><b>{parameters[key]}</b><em>mm</em></span>)}
        </div></div>
      </div>
      <div className="quick-form">
        <div className="quick-form-content">
        <h1>{portfolio.name||template.name}</h1><p>{template.description}</p>{template.standardCode ? <em className="standard-code">{template.standardCode}</em> : null}
        <p className="portfolio-assembly" data-testid="portfolio-assembly">{portfolio.selection==='core'?portfolio.assembly:portfolio.reason}{portfolio.selection!=='core'?' งานเดิมยังเปิดและแก้ไขได้ตามรุ่นที่บันทึกไว้':''}</p>
        <p className="dimension-instructions">L = ยาว · W = กว้าง · H = สูง · mm<br/>Enter / Tab applies · Esc cancels</p>
        <SizeReference definition={definition}/><ModelReadiness definition={definition}/>{template.status === 'EXPERIMENTAL' ? <p className="collection-caution">แบบต้นแบบดัดแปลงจากแนวคิดในคลัง ไม่ใช่เส้นต้นฉบับที่กู้คืน ต้องทดลองตัด ประกอบ และตรวจขนาดวัสดุจริงก่อนใช้</p> : null}
        <div className="quick-fields">
          {template.parameterDefinitions.filter((item) => !item.advanced).map((item) => <NumericInput key={item.key} label={item.label} description={item.key in dimensionAxes?dimensionMeaning(definition,item.key as NonNullable<DimensionFocus>):undefined} axis={item.key in dimensionAxes ? dimensionAxes[item.key as keyof typeof dimensionAxes] : undefined} ariaLabel={`${item.label} quick view`} disabled={!hydrated} onFocusChange={(focused) => setDimensionFocus(focused && item.key in dimensionAxes ? item.key as DimensionFocus : null)} value={parameters[item.key]} min={item.min} max={item.max} step={item.step} onPreview={(value) => changeParameter(item.key,value)} onCommit={(value) => changeParameter(item.key,value)}/>)}
          <label><span>Board / finish</span><select disabled={!hydrated} aria-label="Material quick view" value={materialChoice(material)} onChange={(event) => changeMaterial(selectMaterial(material,event.target.value as MaterialChoice))}>{(['white','kraft','corrugated'] as const).map(choice=><option key={choice} value={choice}>{boardOptionLabel(material,choice)}</option>)}<option value="silver-foil">Silver foil · visual finish only</option><option value="gold-foil">Gold foil · visual finish only</option></select></label>
          <label><span>Board profile</span><select disabled={!hydrated} aria-label="Board profile quick view" value={material.structural.sourcePreset??'custom'} onChange={event=>changeMaterial(event.target.value==='custom'?{...material,structural:{...material.structural,sourcePreset:undefined}}:applyBoardProfile(material,event.target.value))}><option value="custom">Custom · measured thickness</option>{BOARD_PROFILES.map(p=><option key={p.id} value={p.id}>{p.name} · {p.thickness} mm</option>)}</select></label>
        </div>
        <BoardCompensation definition={definition}/>
        <div className="quick-confidence"><span>✓</span><div><b>Real parametric structure</b><small>{definition.panels.length} panels · {definition.hinges.length} folds · live 2D and 3D</small></div></div>
        </div>
        <div className="quick-form-actions">
        {error ? <p className="form-error" role="alert">{error}</p> : null}
        <button className="button-primary create-project" aria-label="Create Project" disabled={!hydrated || creating} onClick={() => void createProject()}>{!hydrated ? 'กำลังเตรียมเครื่องมือ…' : creating ? 'กำลังสร้างโปรเจกต์…' : 'เริ่มออกแบบกล่องนี้'} <span>→</span></button>
        <small className="quick-note">Artwork can be added after the project opens.</small>
        </div>
      </div>
    </div></div>
  </main>;
}
