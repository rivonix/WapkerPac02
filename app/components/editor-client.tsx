'use client';
import {FlapEngineering} from './flap-engineering';
import {FoldTimeline} from './fold-timeline';

/* eslint-disable @next/next/no-html-link-for-pages -- Native editor exits intentionally preserve beforeunload protection while a save is pending. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { DielineView, type Camera2D, type DimensionFocus, type EditorSelection } from '@/app/components/dieline-view';
import { FoldingView } from '@/app/components/folding-view';
import { closureKind, foldCompletionLabel } from '@/packages/dieline/src/closure';
import { ProductionExport } from './production-export';
import { SizeReference } from './size-reference';
import { ModelReadiness } from './model-readiness';
import { FoldInspector } from './fold-inspector';
import { ProjectHistory } from './project-history';
import { dimensionLabels,dimensionMeaning } from '@/packages/dieline/src/dimensions';
import { NumericInput } from '@/app/components/numeric-input';
import { exportGlb, exportObj } from '@/packages/export/src/glb';
import { BOARD_PROFILES, applyBoardProfile,boardFamily,boardOptionLabel,materialChoice,selectMaterial,measuredMaterial,type MaterialChoice } from '@/packages/dieline/src/materials';
import { BoardCompensation } from './board-compensation';
import { createInitialProject, definitionFromDomain, domainFromDefinition, updateHingeOverride, type ProjectDomainState } from '@/app/lib/project-state';
import { definitionBounds, panelBounds } from '@/packages/dieline/src/rsc';
import { exportPngMockup } from '@/packages/export/src/png';
import { artworkFrame,artworkInSpace,artworkScalePatch,fitArtworkToSheet,isSheetArtwork } from '@/packages/artwork/src';
import { foldStageCount } from '@/packages/folding/src';

import { validateDefinition, type ValidationIssue } from '@/packages/geometry/src/validation';
import type { ArtworkPlacement, PackagingParameters } from '@/packages/packaging-format/src';
import { STARTER_TEMPLATES,STUDIO_TEMPLATES, templateById,generateTemplate } from '@/packages/library/src';
import {ExportWorkspace} from './export-workspace';
import {StudioSettings} from './studio-settings';
import {normalizeStudio} from '@/packages/packaging-format/src/studio';
import {FinishMaskEditor} from './finish-mask-editor';

type SaveState = 'saved' | 'saving' | 'dirty' | 'error' | 'loading' | 'offline';
type SidebarTab = 'size' | 'artwork' | 'material' | 'view' | 'export';
type AdvancedSection = 'structure' | 'guides' | 'fold';
const MAX_ARTWORK_BYTES = 10 * 1024 * 1024;

type InitialProject = { name: string; definition: unknown; updatedAt: string } | null | undefined;
function download(name: string, value: BlobPart, type: string) { const url = URL.createObjectURL(new Blob([value], { type })); const link = document.createElement('a'); link.href = url; link.download = name; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); }
export default function EditorClient({ projectId, initialProject }: { projectId: string; initialProject?: InitialProject }) {
  const [domain, setDomain] = useState<ProjectDomainState>(() => initialProject ? domainFromDefinition(initialProject.definition) : createInitialProject());
  const [revision, setRevision] = useState(() => initialProject?.updatedAt ?? '');
  const serverRevision = useRef(initialProject?.updatedAt ?? ''); const saveInFlight = useRef(false); const conflictRef = useRef(false);
  const [saveCycle,setSaveCycle]=useState(0);
  const restoringRef = useRef(false); const [restoring, setRestoring] = useState(false); const animationFrame = useRef<number | null>(null);
  const cancelAnimation = () => { if (animationFrame.current !== null) window.cancelAnimationFrame(animationFrame.current); animationFrame.current = null; };
  useEffect(() => () => { if (animationFrame.current !== null) window.cancelAnimationFrame(animationFrame.current); }, []);
  const [productionFormat, setProductionFormat] = useState<'pdf'|'dxf'|'svg'|null>(null);
  const [showInspection, setShowInspection] = useState(false); const [markedPanels, setMarkedPanels] = useState<string[]>([]);
  const [conflict, setConflict] = useState(false); const [showVersions, setShowVersions] = useState(false);
  const [projectName, setProjectName] = useState(() => initialProject?.name ?? 'Packaging project');
  const [history, setHistory] = useState<ProjectDomainState[]>([]); const [future, setFuture] = useState<ProjectDomainState[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [selection, setSelection] = useState<EditorSelection>(null); const [camera2d, setCamera2d] = useState<Camera2D>({ zoom: 1, panX: 0, panY: 0 });
  const [saveState, setSaveState] = useState<SaveState>(() => initialProject ? 'saved' : 'loading'); const [notice, setNotice] = useState(() => initialProject ? 'Project loaded' : 'Opening WapkerPac…'); const [loaded, setLoaded] = useState(() => initialProject !== undefined);
  const [notFound, setNotFound] = useState(() => initialProject === null); const [loadError, setLoadError] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('size'); const [advanced, setAdvanced] = useState(false); const [advancedSection, setAdvancedSection] = useState<AdvancedSection>('structure');
  const [exportOpen, setExportOpen] = useState(false); const [showFoldControls, setShowFoldControls] = useState(false); const [panelCollapsed, setPanelCollapsed] = useState(false); const [dimensionFocus, setDimensionFocus] = useState<DimensionFocus>(null);
  const artworkInput = useRef<HTMLInputElement>(null); const replaceArtworkId=useRef<string|null>(null);
  const [newArtworkSpace,setNewArtworkSpace]=useState<'panel-local'|'sheet-mm'>('panel-local');
  const [newArtworkSide,setNewArtworkSide]=useState<'outside'|'inside'>('outside');
  const editorSnapshot=useRef({domain,projectId});useEffect(()=>{editorSnapshot.current={domain,projectId};},[domain,projectId]); const splitDrag = useRef(false); const canvasRef = useRef<HTMLDivElement>(null);
  const [parameterEditing, setParameterEditing] = useState(false);
  const parameterEditStart = useRef<ProjectDomainState | null>(null); const artworkEditStart = useRef<ProjectDomainState | null>(null);

  useEffect(() => { const timer = window.setTimeout(() => setHydrated(true), 0); return () => window.clearTimeout(timer); }, []);

  const definition = useMemo(() => definitionFromDomain(domain), [domain]); const currentTemplate = templateById(domain.templateId) ?? STARTER_TEMPLATES[0];
  const savePayload = useMemo(() => JSON.stringify({ name: projectName.trim() || currentTemplate.name,templateVersionId:currentTemplate.templateVersionId, definition }), [currentTemplate.name,currentTemplate.templateVersionId, definition, projectName]); const latestSavePayload = useRef(savePayload);
  useEffect(() => { latestSavePayload.current = savePayload; }, [savePayload]);
  const foldedOnly = closureKind(definition) !== 'closed-design'; const foldEndLabel = foldedOnly ? 'Folded' : 'Closed';
  const parameterIssues = useMemo(() => Object.entries(domain.parameters).filter(([, value]) => !Number.isFinite(value) || value <= 0).map(([name]) => `${name} must be greater than zero`), [domain.parameters]);
  const structuralIssues = useMemo(() => validateDefinition(definition), [definition]); const issues: ValidationIssue[] = [...parameterIssues.map((message, index) => ({ id: `parameter:${index}`, severity: 'warning' as const, code: 'PARAMETER', message })), ...structuralIssues];
  const selectedPanel = selection?.type === 'panel' ? definition.panels.find((panel) => panel.id === selection.id) : undefined; const selectedHinge = selection?.type === 'hinge' ? definition.hinges.find((hinge) => hinge.id === selection.id) : undefined; const selectedArtwork = selection?.type === 'artwork' ? definition.artwork.find((item) => item.id === selection.id) : definition.artwork[0];
  useEffect(() => {
    if (initialProject !== undefined) return;
    const controller = new AbortController();
    fetch(`/api/projects/${encodeURIComponent(projectId)}`, { signal: controller.signal }).then(async (response) => {
      if (response.status === 404) { setNotFound(true); setLoaded(true); return; }
      if (!response.ok) throw new Error('Project storage is unavailable');
      const project = await response.json() as { name: string; definition: unknown; updatedAt: string };
      serverRevision.current = project.updatedAt; setRevision(project.updatedAt);
      setProjectName(project.name); setDomain(domainFromDefinition(project.definition)); setHistory([]); setFuture([]);
      setNotice(`Project saved ${new Date(project.updatedAt).toLocaleString()}`); setSaveState('saved'); setLoaded(true);
    }).catch((error) => { if (error instanceof DOMException && error.name === 'AbortError') return; setLoadError(true); setSaveState(navigator.onLine ? 'error' : 'offline'); setLoaded(true); });
    return () => controller.abort();
  }, [initialProject, projectId]);
  useEffect(() => { const offline = () => { setSaveState('offline'); setNotice('Offline — edits remain open'); }; const online = () => { setSaveState('dirty'); setNotice('Back online'); }; window.addEventListener('offline', offline); window.addEventListener('online', online); return () => { window.removeEventListener('offline', offline); window.removeEventListener('online', online); }; }, []);
  useEffect(() => { const timeout = window.setTimeout(() => { try { setAdvanced(window.localStorage.getItem('openpack:experience') === 'advanced'); } catch { /* local preference is optional */ } }, 0); return () => window.clearTimeout(timeout); }, []);
  useEffect(() => { const warn = (event: BeforeUnloadEvent) => { if (!['dirty', 'saving', 'error', 'offline'].includes(saveState)) return; event.preventDefault(); event.returnValue = ''; }; window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn); }, [saveState]);
  const save = useCallback(async (automatic = false) => {
    if (restoringRef.current || parameterEditStart.current || saveInFlight.current || conflictRef.current || !serverRevision.current) return;
    const payload = latestSavePayload.current; saveInFlight.current = true;
    setSaveState('saving'); setNotice(automatic ? 'Autosaving…' : 'Saving project…');
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...JSON.parse(payload), expectedUpdatedAt: serverRevision.current }) });
      if (response.status === 409 || response.status === 428) { conflictRef.current = true; setConflict(true); setSaveState('error'); setNotice('Another tab changed this project. Save your edits as a copy or reload.'); return; }
      if (!response.ok) throw new Error('save failed');
      const result = await response.json() as { updatedAt: string }; serverRevision.current = result.updatedAt; setRevision(result.updatedAt);
      if (payload !== latestSavePayload.current) { setSaveState('dirty'); setNotice('Newer edits are waiting to save'); return; }
      setSaveState('saved'); setNotice(`Saved ${new Date(result.updatedAt).toLocaleTimeString()}`);
    } catch { setSaveState(navigator.onLine ? 'error' : 'offline'); setNotice('Save failed — your edits remain open. Click status to retry.'); }
    finally { saveInFlight.current = false; setSaveCycle(cycle=>cycle+1); }
  }, [projectId]);
  const saveConflictCopy = async () => {
    try {
      const response = await fetch('/api/projects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...JSON.parse(latestSavePayload.current), name: projectName + ' (copy)' }) });
      if (!response.ok) throw new Error('Copy failed');
      const project = await response.json() as { id: string };
      conflictRef.current = false; setConflict(false); setSaveState('saved'); window.location.assign(`/projects/${encodeURIComponent(project.id)}`);
    } catch { setNotice('Could not save a copy. Your edits remain open.'); }
  };
  // A debounce can expire while an earlier request is still in flight. The
  // completed cycle must wake it again even if newer edits already set dirty.
  useEffect(() => { if (!loaded || parameterEditing || saveState !== 'dirty') return; const timeout = window.setTimeout(() => void save(true), 900); return () => window.clearTimeout(timeout); }, [loaded, parameterEditing, save, saveState,savePayload,saveCycle]);

  const commit = useCallback((next: ProjectDomainState, message = 'Project updated', previous = domain) => { setHistory((items) => [...items.slice(-49), previous]); setFuture([]); setDomain(next); setSaveState('dirty'); setNotice(message); }, [domain]);
  const updateView = (patch: Partial<ProjectDomainState['viewState']>) => { setDomain((current) => ({ ...current, viewState: { ...current.viewState, ...patch } })); setSaveState('dirty'); };
  const updateFold = (patch: Partial<ProjectDomainState['foldState']>) => { cancelAnimation(); setDomain((current) => ({ ...current, foldState: { ...current.foldState, ...patch } })); setSaveState('dirty'); };
  const beginParameterEdit = () => { parameterEditStart.current = domain; setParameterEditing(true); };
  const previewParameter = (key: keyof PackagingParameters, value: number) => {
    setDomain((current) => ({ ...current, parameters: { ...current.parameters, [key]: value },material:key==='boardThickness'?measuredMaterial(current.material,value):current.material }));
  };
  const commitParameter = (key: keyof PackagingParameters, value: number) => {
    const original = parameterEditStart.current;
    setDomain((current) => ({ ...current, parameters: { ...current.parameters, [key]: value },material:key==='boardThickness'?measuredMaterial(current.material,value):current.material }));
    if (original && original.parameters[key] !== value) {
      setHistory((items) => [...items.slice(-49), original]); setFuture([]);
      setSaveState('dirty'); setNotice(`${currentTemplate.name} resized`);
    }
    parameterEditStart.current = null; setParameterEditing(false);
  };
  const cancelParameterEdit = () => {
    const original = parameterEditStart.current;
    if (original) setDomain((current) => ({ ...current, parameters: original.parameters,material:original.material }));
    parameterEditStart.current = null; setParameterEditing(false); setNotice('Size change cancelled');
  };
  const beginArtworkTransform = () => { if (!artworkEditStart.current) artworkEditStart.current = domain; };
  const previewArtworkTransform = (id: string, patch: Partial<ArtworkPlacement>) => { setDomain((current) => ({ ...current, artwork: current.artwork.map((item) => item.id === id ? { ...item, ...patch } : item) })); setSaveState('dirty'); };
  const finishArtworkTransform = () => { const original=artworkEditStart.current;artworkEditStart.current=null;if(original){setHistory(items=>[...items.slice(-49),original]);setFuture([]);setNotice('Design placement updated');} };
  const toggleAdvanced = () => setAdvanced((value) => { const next = !value; try { window.localStorage.setItem('openpack:experience', next ? 'advanced' : 'simple'); } catch { /* local preference is optional */ } return next; });
  const undo = useCallback(() => { const previous = history.at(-1); if (!previous) return; setHistory((items) => items.slice(0, -1)); setFuture((items) => [domain, ...items]); setDomain(previous); setSaveState('dirty'); setNotice('Undid last change'); }, [domain, history]);
  const redo = useCallback(() => { const next = future[0]; if (!next) return; setFuture((items) => items.slice(1)); setHistory((items) => [...items, domain]); setDomain(next); setSaveState('dirty'); setNotice('Redid change'); }, [domain, future]);
  useEffect(() => { const handler = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); if (event.target instanceof HTMLInputElement) event.target.blur(); window.setTimeout(() => void save(), 0); } if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || (event.target instanceof HTMLElement && event.target.isContentEditable)) return; if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); if (event.shiftKey) redo(); else undo(); } }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler); }, [redo, save, undo]);

  const uploadArtwork = async (file: File) => {
    const replaceId=replaceArtworkId.current;replaceArtworkId.current=null;
    const space=selectedArtwork?(selectedArtwork.coordinateSpace??'panel-local'):newArtworkSpace,side=selectedArtwork?(selectedArtwork.side??'outside'):newArtworkSide;
    const allowed=['image/png','image/jpeg','image/webp','image/svg+xml'];
    if(!allowed.includes(file.type)||file.size<1||file.size>MAX_ARTWORK_BYTES){setNotice('Choose PNG, JPG, WebP, or safe SVG up to 10 MB');return;}
    setNotice('Uploading design…');
    try {
      const form=new FormData();form.append('file',file);
      const response=await fetch('/api/artwork',{method:'POST',body:form});
      const result=await response.json() as {error?:string;key:string;url:string};
      if(!response.ok)throw Error(result.error??'Artwork upload failed');
      const image=await new Promise<HTMLImageElement>((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Uploaded image could not be decoded'));img.src=result.url;});
      if(!image.naturalWidth||!image.naturalHeight)throw Error('Artwork dimensions are invalid');
      const snapshot=editorSnapshot.current;if(snapshot.projectId!==projectId)return;
      const latest=snapshot.domain,current=definitionFromDomain(latest),template=templateById(latest.templateId)!;
      const replacement=replaceId?latest.artwork.find(item=>item.id===replaceId):null;
      if(replaceId&&!replacement){setNotice('Design was removed while uploading; no placement was changed');return;}
      const panel=current.panels.find(item=>item.id===(selectedPanel?.id??template.artworkPanelId))??current.panels.find(item=>item.role==='body')??current.panels[0];
      const bounds=panelBounds(panel),ratio=Math.min(bounds.width*.82/image.naturalWidth,bounds.height*.82/image.naturalHeight);
      let saved:ArtworkPlacement=replacement?{...replacement,objectKey:result.key,previewUrl:result.url,name:file.name,mimeType:file.type}:{id:'artwork:'+crypto.randomUUID(),panelId:panel.id,objectKey:result.key,previewUrl:result.url,name:file.name,mimeType:file.type,coordinateSpace:space,side,resizeBehavior:'physical-size',x:0,y:0,width:image.naturalWidth*ratio,height:image.naturalHeight*ratio,scale:1,rotation:0,opacity:1,locked:false,hidden:false};
      if(!replacement&&space==='sheet-mm')saved=fitArtworkToSheet(current,saved);
      const artwork=replacement?latest.artwork.map(item=>item.id===replaceId?saved:item):[...latest.artwork,saved];
      commit({...latest,artwork},replacement?'Design asset replaced; physical placement preserved':'Artwork added · physical size stays fixed until Fit',latest);
      setSelection({type:'artwork',id:saved.id});setSidebarTab('artwork');
    } catch(error){setNotice(error instanceof Error?error.message:'Artwork upload failed');}
  };
  const updateArtwork = (id: string, patch: Partial<ArtworkPlacement>, message = 'Design updated') => {
    setSelection({ type: 'artwork', id });
    commit({ ...domain, artwork: domain.artwork.map((item) => item.id === id ? { ...item, ...patch } : item) }, message);
  };
  const fitArtwork = (item: ArtworkPlacement, target: 'front'|'dieline'|'center') => {
    if(target==='center'&&isSheetArtwork(item)){const b=definitionBounds(definition),f=artworkFrame(definition,item);updateArtwork(item.id,{x:(b.width-f.width)/2,y:(b.height-f.height)/2},'Artwork centered without resizing');return;}
    const targetId=target==='front'?currentTemplate.artworkPanelId:item.panelId;
    const panel=definition.panels.find(p=>p.id===targetId)??definition.panels.find(p=>p.role==='body')!;
    const b=panelBounds(panel),ratio=Math.min(b.width/item.width,b.height/item.height)*(target==='front'?.82:.94);
    updateArtwork(item.id,target==='center'?{x:0,y:0}:{coordinateSpace:'panel-local',panelId:panel.id,x:0,y:0,width:item.width*ratio,height:item.height*ratio,scale:1},'Design fitted explicitly');
  };
  const applyProfile = (id:string) => {const material=applyBoardProfile(domain.material,id);commit({...domain,material,parameters:{...domain.parameters,boardThickness:material.structural.thickness}},'Board profile and thickness applied');};
  const profileControls = <div className="board-profile-controls"><label className="select-field"><span>Material profile · nominal thickness</span><select aria-label="Material profile" value={domain.material.structural.sourcePreset??'custom'} onChange={e=>{if(e.target.value==='custom')commit({...domain,material:{...domain.material,structural:{...domain.material.structural,sourcePreset:undefined}}},'Custom measured board selected');else applyProfile(e.target.value);}}><option value="custom">Custom · use measured thickness</option>{BOARD_PROFILES.map(p=><option key={p.id} value={p.id}>{p.name} · {p.thickness} mm</option>)}</select></label><p>เลือกชนิดใหม่ใช้ความหนาตั้งต้นอัตโนมัติ · แก้ Thickness ตามที่วัดจริงเพื่อคำนวณเส้นใหม่</p><label className="select-field"><span>Grain / flute direction</span><select aria-label="Grain direction" value={domain.material.structural.grainAngle??0} onChange={e=>commit({...domain,material:{...domain.material,structural:{...domain.material.structural,grainAngle:Number(e.target.value)}}},'Grain direction recorded')}><option value={0}>0° · Along flat X</option><option value={90}>90° · Along flat Y</option></select></label><BoardCompensation definition={definition}/></div>;
  const applyMaterial = (choice: MaterialChoice) => {const material=selectMaterial(domain.material,choice);commit({ ...domain, material,parameters:{...domain.parameters,boardThickness:material.structural.thickness} },choice.includes('foil')?'Visual finish applied · board thickness preserved':'Board and thickness-dependent cuts regenerated');};
  const openSimpleTab = (tab: SidebarTab) => { setAdvanced(false);setPanelCollapsed(false);setExportOpen(false); setSidebarTab(tab);if(tab==='view'||tab==='export')updateView({mode:'3d'});if(tab==='artwork')updateView({mode:'split'}); try { window.localStorage.setItem('openpack:experience', 'simple'); } catch { /* local preference is optional */ } };
  const changeStructure=(templateId:string)=>{const next=generateTemplate(templateId,domain.parameters,{material:domain.material});commit({...domain,templateId,hingeOverrides:{},foldState:next.foldState,viewState:{...domain.viewState,camera:next.viewState.camera}},'เปลี่ยนโครงสร้างแล้ว โปรดตรวจตำแหน่งลายพิมพ์อีกครั้ง');setSelection(null);setCamera2d({zoom:1,panX:0,panY:0});};
  const animateFold = () => { cancelAnimation(); const original = domain; const from = domain.foldState.progress >= .98 ? 0 : domain.foldState.progress; const started = performance.now(); const duration = Math.min(3600, Math.max(1800, 900 + foldStageCount(definition) * 420)); setHistory((items) => [...items.slice(-49), original]); setFuture([]); setNotice('Folding body, bottom, then top…'); const frame = (time: number) => { const amount = Math.min(1, (time - started) / duration); setDomain((current) => ({ ...current, foldState: { ...current.foldState, staged: true, progress: from + (1 - from) * amount } })); if (amount < 1) animationFrame.current = window.requestAnimationFrame(frame); else { setSaveState('dirty'); setNotice(foldedOnly ? 'Structure 100% folded' : foldCompletionLabel(definition)); } }; animationFrame.current = window.requestAnimationFrame(frame); };
  const statusText = saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Saved' : saveState === 'offline' ? 'Offline' : saveState === 'error' ? 'Save failed' : saveState === 'loading' ? 'Opening…' : 'Edited';

  if (notFound) return <main className="project-message" data-testid="project-not-found"><div><span className="brand-symbol">WP</span><span className="kicker">PROJECT NOT FOUND</span><h1>This project is no longer available.</h1><p>It may have been deleted, or the link may be incomplete.</p><div><Link className="button-primary" href="/projects">Browse projects</Link><Link className="button-outline" href="/library">Create packaging</Link></div></div></main>;
  if (loadError) return <main className="project-message"><div><span className="brand-symbol">WP</span><span className="kicker">PROJECT UNAVAILABLE</span><h1>We could not open this project.</h1><p>Check your connection, then try this project again.</p><div><button className="button-primary" onClick={() => window.location.reload()}>Try again</button><Link className="button-outline" href="/projects">Browse projects</Link></div></div></main>;

  const mode = domain.viewState.mode; const exportBase = currentTemplate.slug;
  const primaryParameters = currentTemplate.parameterDefinitions.filter((item) => ['length', 'width', 'height'].includes(item.key));
  const thicknessParameter = currentTemplate.parameterDefinitions.find((item) => item.key === 'boardThickness');
  const extraParameters = currentTemplate.parameterDefinitions.filter((item) => !['length', 'width', 'height', 'boardThickness'].includes(item.key));
  const dimensionFor = (key: keyof PackagingParameters): DimensionFocus => key === 'length' || key === 'width' || key === 'height' ? key : null;

  return <main className={`simple-editor studio-editor ${advanced ? 'experience-advanced' : 'experience-simple'} ${panelCollapsed ? 'panel-collapsed' : ''}`} data-testid="project-editor" data-hydrated={hydrated} data-loaded={loaded} aria-busy={!hydrated || !loaded || restoring} inert={restoring}>
    {conflict ? <div className="conflict-banner" role="alert"><b>งานนี้ถูกแก้จากอีกแท็บ — ยังไม่ได้บันทึกทับ</b><button onClick={() => void saveConflictCopy()}>Save my edits as a copy</button><button onClick={() => { if (window.confirm('Discard local edits and load the latest saved project?')) window.location.reload(); }}>Reload latest</button></div> : null}
    <header className="editor-header">
      <div className="editor-leading">
        <a className="editor-logo" href="/" aria-label="Open WapkerPac home"><span className="brand-symbol">WP</span></a>
        <a className="library-back" href="/projects"><span>←</span> งานของฉัน</a>
        <label className="project-identity"><span>PROJECT / WapkerPac</span><input aria-label="Project name" maxLength={120} value={projectName} onChange={(event) => { setProjectName(event.target.value); setSaveState('dirty'); setNotice('Project renamed'); }} onBlur={() => { if (!projectName.trim()) setProjectName(currentTemplate.name); }}/></label>
      </div>
      <div className="editor-history" aria-label="Edit history">
        <button aria-label="Undo" title="Undo · Ctrl/⌘ Z" onClick={undo} disabled={!history.length}><span aria-hidden="true">↶</span>Undo</button>
        <button aria-label="Redo" title="Redo · Ctrl/⌘ Shift Z" onClick={redo} disabled={!future.length}><span aria-hidden="true">↷</span>Redo</button>
      </div>
      <div className="editor-actions"><details className="studio-editor-more"><summary>เพิ่มเติม ⌄</summary><div><button onClick={() => {cancelAnimation();setShowVersions(value => !value);setShowInspection(false);setMarkedPanels([]);setProductionFormat(null);}}>History</button><button onClick={() => {setShowInspection(value => !value);setShowVersions(false);setProductionFormat(null);}}>Check folds</button><button className={`advanced-toggle ${advanced ? 'active' : ''}`} onClick={toggleAdvanced} aria-pressed={advanced}>Advanced</button><a href="/library">เปลี่ยนไปสร้างโปรเจกต์ใหม่</a></div></details>
        <button className={`save-indicator ${saveState}`} aria-label={saveState === 'error' ? 'Retry saving project' : 'Project save status'} disabled={!['dirty', 'error'].includes(saveState)} onClick={() => void save()}><i/>{statusText}</button>
        <div className="export-wrap">
          <button className="button-primary export-trigger" aria-label="Export workspace" onClick={() => advanced?setExportOpen(value=>!value):openSimpleTab('export')}>ส่งออกงาน <span>↗</span></button>
          {exportOpen ? <div className="export-menu" role="menu" aria-label="Export formats">
            <div><span>PRODUCTION</span><button onClick={() => {setShowVersions(false);setShowInspection(false);setMarkedPanels([]);setProductionFormat('pdf');setExportOpen(false);}}><b>Dieline PDF</b><em>1:1 · Check & download</em></button><button onClick={() => { setShowVersions(false);setShowInspection(false);setMarkedPanels([]);setProductionFormat('svg');setExportOpen(false); }}><b>Dieline SVG</b><em>Download</em></button><button onClick={() => {setShowVersions(false);setShowInspection(false);setMarkedPanels([]);setProductionFormat('dxf');setExportOpen(false);}}><b>Dieline DXF</b><em>mm · Check & download</em></button></div>
            <div><span>3D / PRESENTATION</span><button onClick={() => { setNotice('Rendering 2048 px preview…'); setExportOpen(false); void exportPngMockup(definition).then(() => setNotice('PNG render exported')).catch(() => setNotice('PNG export failed')); }}><b>PNG Render</b><em>2048 px</em></button><button onClick={()=>{setExportOpen(false);setNotice('Exporting solid board and artwork…');void exportGlb(definition).then(()=>setNotice('GLB exported · meters · current fold pose')).catch(error=>setNotice(error instanceof Error?error.message:'GLB export failed'));}}><b>GLB / Blender</b><em>Solid mesh · current fold</em></button><button onClick={()=>{setExportOpen(false);void exportObj(definition).then(()=>setNotice('OBJ mesh exported · import as millimeters in CAD')).catch(()=>setNotice('OBJ export failed'));}}><b>OBJ / CAD reference</b><em>mm · structure mesh</em></button></div>
            <div><span>ADVANCED</span><button onClick={() => { download(`${exportBase}.opd.json`, JSON.stringify(definition, null, 2), 'application/json'); setExportOpen(false); }}><b>WapkerPac source · OPD JSON</b><em>Download</em></button></div>
          </div> : null}
        </div>
      </div>
    </header>

    <div className="editor-body">
      <aside className="simple-sidebar" aria-label={advanced ? 'Advanced controls' : 'Project controls'}>
        <div className="sidebar-heading">
          <div className="sidebar-tabs" aria-label="Project tasks">
            {([
              ['size', '01', 'โครงสร้าง'],
              ['artwork', '02', 'กราฟิก'],
              ['view', '03', 'สตูดิโอ'],
              ['export', '04', 'ส่งออก'],
            ] as const).map(([tab, icon, label]) => <button key={tab} aria-label={'Step '+icon+' '+label} aria-current={!advanced&&sidebarTab===tab?'step':undefined} className={!advanced && sidebarTab === tab ? 'active' : ''} onClick={() => openSimpleTab(tab)}><span>{icon}</span>{label}</button>)}
          </div>
          <button className="panel-collapse" aria-label={panelCollapsed ? 'Open controls' : 'Collapse controls'} onClick={() => setPanelCollapsed((value) => !value)}>{panelCollapsed ? '›' : '‹'}</button>
        </div>

        <div className="sidebar-content">
          {advanced ? <AdvancedControlPanel section={advancedSection} onSection={setAdvancedSection} definition={definition} selection={selection} setSelection={setSelection} selectedHinge={selectedHinge} domain={domain} commit={commit} updateFold={updateFold} updateView={updateView} issues={issues}/>
          : sidebarTab === 'size' ? <section data-testid="size-panel">
            <span className="kicker">01 · โครงสร้างและกระดาษ</span><h2>ขนาดที่เป็นของคุณ</h2><p>L ยาว · W กว้าง · H สูง · หน่วย mm</p>
            <label className="select-field studio-structure-select"><span>รูปทรงกล่อง</span><select aria-label="Packaging structure" value={domain.templateId} onChange={e=>changeStructure(e.target.value)}>{!STUDIO_TEMPLATES.some(t=>t.id===domain.templateId)?<option value={domain.templateId}>{currentTemplate.name} · แบบทดลองเดิม</option>:null}{STUDIO_TEMPLATES.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
            <SizeReference definition={definition}/>
            <ModelReadiness definition={definition}/>
            <div className="primary-dimensions">
              {primaryParameters.map((item) => <NumericInput key={item.key} label={item.label} description={dimensionFor(item.key)?dimensionMeaning(definition,dimensionFor(item.key)!):undefined} axis={dimensionFor(item.key) ? dimensionLabels[dimensionFor(item.key)!].short : undefined} disabled={!hydrated || !loaded} value={domain.parameters[item.key]} min={item.min} max={item.max} step={item.step} onEditStart={beginParameterEdit} onPreview={(value) => previewParameter(item.key, value)} onCommit={(value) => commitParameter(item.key, value)} onCancel={cancelParameterEdit} onFocusChange={(focused) => setDimensionFocus(focused ? dimensionFor(item.key) : null)}/>)}
            </div>
            <div className="control-divider"/>
            <label className="select-field"><span>Board · ชนิดกระดาษ</span><select aria-label="Board material" value={boardFamily(domain.material)} onChange={(event) => applyMaterial(event.target.value as MaterialChoice)}>{(['white','kraft','corrugated'] as const).map(choice=><option key={choice} value={choice}>{boardOptionLabel(domain.material,choice)}</option>)}</select></label>
            {profileControls}{thicknessParameter ? <NumericInput key={thicknessParameter.key} label="Thickness" disabled={!hydrated || !loaded} value={domain.parameters[thicknessParameter.key]} min={thicknessParameter.min} max={thicknessParameter.max} step={thicknessParameter.step} onEditStart={beginParameterEdit} onPreview={(value) => previewParameter(thicknessParameter.key, value)} onCommit={(value) => commitParameter(thicknessParameter.key, value)} onCancel={cancelParameterEdit}/> : null}
            {extraParameters.length ? <details className="advanced-disclosure"><summary>Advanced dimensions <span>›</span></summary><div>{extraParameters.map((item) => <NumericInput key={item.key} label={item.label} value={domain.parameters[item.key]} min={item.min} max={item.max} step={item.step} onEditStart={beginParameterEdit} onPreview={(value) => previewParameter(item.key, value)} onCommit={(value) => commitParameter(item.key, value)} onCancel={cancelParameterEdit}/>)}</div></details> : null}
            <div className="size-summary"><span>Flat sheet · แผ่นคลี่</span><b>{Math.round(definitionBounds(definition).width)} × {Math.round(definitionBounds(definition).height)} mm</b></div>
            <FlapEngineering definition={definition}/>
          </section>
          : sidebarTab === 'artwork' ? <section data-testid="artwork-panel">
            <details className="advanced-disclosure finish-editor-disclosure"><summary>Spot UV / Foil เฉพาะจุด</summary><FinishMaskEditor projectId={projectId} definition={definition} preferredPanelId={selectedPanel?.id??currentTemplate.artworkPanelId} getDefinition={()=>definitionFromDomain(editorSnapshot.current.domain)} onChange={(edit,message)=>{const latest=editorSnapshot.current.domain;commit({...latest,finishMasks:edit(latest.finishMasks??[])},message,latest);}}/></details>
            <span className="kicker">ARTWORK</span><h2>{selectedArtwork ? 'Place your design' : 'Add your design'}</h2><p>{selectedArtwork ? 'Drag, resize, and rotate directly on the 2D dieline.' : 'Upload artwork, choose a panel, and see it on the folded package immediately.'}</p>
            <label className="select-field"><span>ขอบเขตภาพ</span><select aria-label="Artwork coordinate space" value={selectedArtwork?(selectedArtwork.coordinateSpace??'panel-local'):newArtworkSpace} onChange={e=>{const space=e.target.value as typeof newArtworkSpace;setNewArtworkSpace(space);if(selectedArtwork)updateArtwork(selectedArtwork.id,artworkInSpace(definition,selectedArtwork,space),'Changed artwork space without moving or resizing');}}><option value="panel-local">แผงเดียว · Panel</option><option value="sheet-mm">เต็มแผ่นคลี่ · ข้ามรอยพับ (mm)</option></select></label>
            <label className="select-field"><span>ด้านพิมพ์</span><select aria-label="Artwork print side" value={selectedArtwork?(selectedArtwork.side??'outside'):newArtworkSide} onChange={e=>{const side=e.target.value as typeof newArtworkSide;setNewArtworkSide(side);if(selectedArtwork)updateArtwork(selectedArtwork.id,{side},'Print side updated');}}><option value="outside">ด้านนอก</option><option value="inside">ด้านใน</option></select></label>
            {selectedArtwork ? <>
              <div className="design-file"><span style={{ backgroundImage: `url("${selectedArtwork.previewUrl}")` }}/><div><b>{selectedArtwork.name}</b><small>{definition.panels.find((panel) => panel.id === selectedArtwork.panelId)?.label}</small></div><button onClick={() => {replaceArtworkId.current=selectedArtwork.id;artworkInput.current?.click();}}>Replace</button></div>
              {!isSheetArtwork(selectedArtwork)?<label className="select-field artwork-target-select"><span>Apply to</span><select aria-label="Artwork target panel" value={selectedArtwork.panelId} onChange={(event) => updateArtwork(selectedArtwork.id, { panelId: event.target.value, x: 0, y: 0 }, 'Artwork panel changed')}>{definition.panels.filter((panel) => panel.role !== 'glue').map((panel) => <option key={panel.id} value={panel.id}>{panel.label}</option>)}</select></label>:null}
              {isSheetArtwork(selectedArtwork)?<><p className="artwork-mapping-note">คงขนาดภาพจริง {(selectedArtwork.width*selectedArtwork.scale).toFixed(2)} × {(selectedArtwork.height*selectedArtwork.scale).toFixed(2)} mm · X {selectedArtwork.x.toFixed(2)} / Y {selectedArtwork.y.toFixed(2)} mm จากมุมซ้ายบนแผ่นคลี่ ไม่ขยายภาพอัตโนมัติเมื่อแก้ขนาดกล่อง</p><button className="button-outline" onClick={()=>updateArtwork(selectedArtwork.id,fitArtworkToSheet(definition,selectedArtwork),'Explicitly fitted artwork to current sheet')}>Fit Sheet</button><label className="preflight-ack"><input type="checkbox" aria-label="Print on glue flaps" checked={selectedArtwork.includeGlueFlaps===true} onChange={e=>updateArtwork(selectedArtwork.id,{includeGlueFlaps:e.target.checked})}/>พิมพ์บนลิ้นกาวด้วย</label></>:null}
              {selectedArtwork.side==='inside'?<p className="artwork-mapping-note">ภาพด้านในมองจากด้านพิมพ์ · ในแผ่นคลี่ที่มองจากด้านนอก ภาพจะกลับซ้าย–ขวาเพื่อให้ด้านใน 3D อ่านถูกทิศ</p>:null}
              {selectedPanel && selectedPanel.id !== selectedArtwork.panelId ? <button className="place-here" onClick={() => updateArtwork(selectedArtwork.id, { coordinateSpace:'panel-local',panelId: selectedPanel.id, x: 0, y: 0 }, `Design moved to ${selectedPanel.label}`)}>Place Artwork Here · {selectedPanel.label}</button> : null}
              <div className="fit-actions"><button onClick={() => fitArtwork(selectedArtwork, 'front')}>Fit Front</button><button onClick={() => fitArtwork(selectedArtwork, 'dieline')}>Fill Panel</button><button onClick={() => fitArtwork(selectedArtwork, 'center')}>Center</button></div>
              <div className="direct-manipulation-tip"><span>↗</span><div><b>Edit on canvas</b><small>Drag to move · corner to resize · circle to rotate</small></div></div>
              <details className="advanced-disclosure"><summary>Fine Tune <span>›</span></summary><div>{([['scale', .2, 5, .05], ['rotation', -180, 180, 1], ['opacity', 0, 1, .05]] as const).map(([key, min, max, step]) => <label className="simple-range" key={key}><span>{key[0].toUpperCase() + key.slice(1)}</span><input aria-label={`Design ${key}`} type="range" min={min} max={max} step={step} value={selectedArtwork[key]} onChange={(event) => updateArtwork(selectedArtwork.id, key==='scale'?artworkScalePatch(selectedArtwork,Number(event.target.value)):{ [key]: Number(event.target.value) }, `Design ${key} changed`)}/><b>{selectedArtwork[key].toFixed(key === 'rotation' ? 0 : 2)}</b></label>)}</div></details>
              <div className="design-actions"><button onClick={() => updateArtwork(selectedArtwork.id, { hidden: !selectedArtwork.hidden })}>{selectedArtwork.hidden ? 'Show' : 'Hide'}</button><button className="danger-ghost" onClick={() => { commit({ ...domain, artwork: domain.artwork.filter((item) => item.id !== selectedArtwork.id) }, 'Design removed'); setSelection(null); }}>Remove</button></div>
              <button className="add-another" onClick={() => {replaceArtworkId.current=null;artworkInput.current?.click();}}>Add another design</button>
            </> : <><button className="upload-design" onClick={() => artworkInput.current?.click()}><span>＋</span><b>Upload Design</b><small>PNG · JPG · SVG · up to 10 MB</small></button><div className="artwork-empty-help"><span>1</span>Upload <i>→</i><span>2</span>Choose panel <i>→</i><span>3</span>Place</div></>}
          </section>
          : sidebarTab==='export'?<ExportWorkspace definition={definition} onNotice={setNotice} onProduction={format=>{setShowVersions(false);setShowInspection(false);setProductionFormat(format);}}/>:<section data-testid="material-panel">
            <span className="kicker">03 · สตูดิโอ</span><h2>ให้กล่องดูเป็นงานจริง</h2><p>เลือกผิว แสง และฉากหลัง แล้วหมุนดูมุมที่ต้องการ</p>
            <StudioSettings view={domain.viewState} onChange={updateView}/>
            <div className="material-options">{([['white', 'White Paperboard', '#f0ece2'], ['kraft', 'Kraft Paperboard', '#b88a55'], ['corrugated', 'Corrugated · measured thickness', '#b9834f'], ['silver-foil', 'Silver foil · visual finish', '#d3dae2'], ['gold-foil', 'Gold foil · visual finish', '#d7ab56']] as const).map(([choice, label, color]) => <button key={choice} className={materialChoice(domain.material) === choice ? 'active' : ''} onClick={() => applyMaterial(choice)}><i style={{ background: color }}/><span><b>{label}</b><small>{choice === 'corrugated' ? 'Shipping, mailer, and display' : choice.includes('foil') ? 'Visual finish only · not a print separation' : 'Retail folding cartons'}</small></span><em>{materialChoice(domain.material) === choice ? '✓' : ''}</em></button>)}</div>
            {profileControls}{thicknessParameter ? <NumericInput key={`material:${thicknessParameter.key}`} label="Thickness" value={domain.parameters[thicknessParameter.key]} min={thicknessParameter.min} max={thicknessParameter.max} step={thicknessParameter.step} onEditStart={beginParameterEdit} onPreview={(value) => previewParameter(thicknessParameter.key, value)} onCommit={(value) => commitParameter(thicknessParameter.key, value)} onCancel={cancelParameterEdit}/> : null}
            <h3>Finish</h3><div className="finish-options"><button className={domain.material.appearance.roughness >= .7 ? 'active' : ''} onClick={() => commit({ ...domain, material: { ...domain.material, appearance: { ...domain.material.appearance, roughness: .78 } } }, 'Matte finish applied')}>Matte</button><button className={domain.material.appearance.roughness < .5 ? 'active' : ''} onClick={() => commit({ ...domain, material: { ...domain.material, appearance: { ...domain.material.appearance, roughness: .34 } } }, 'Gloss finish applied')}>Gloss</button><button className={domain.material.appearance.roughness >= .5 && domain.material.appearance.roughness < .7 ? 'active' : ''} onClick={() => commit({ ...domain, material: { ...domain.material, appearance: { ...domain.material.appearance, roughness: .6 } } }, 'Natural finish applied')}>Natural</button></div>
            <details className="advanced-disclosure"><summary>Advanced appearance <span>›</span></summary><div><label className="simple-range"><span>Surface</span><input aria-label="Surface roughness" type="range" min="0" max="1" step="0.05" value={domain.material.appearance.roughness} onChange={(event) => setDomain((current) => ({ ...current, material: { ...current.material, appearance: { ...current.material.appearance, roughness: Number(event.target.value) } } }))}/><b>{domain.material.appearance.roughness.toFixed(2)}</b></label></div></details>
          </section>}
        </div>

        <button className={`sidebar-status ${issues.length ? 'warning' : 'ready'}`} onClick={() => { if (issues.length) { setAdvanced(true); setAdvancedSection('structure'); } }}><span className={issues.length ? 'warning-dot' : 'ready-dot'}/><div><b>{issues.length ? `${issues.length} จุดที่ต้องตรวจ` : 'พร้อมแก้ไขและพรีวิว'}</b><small role="status">{notice}</small></div><em>{issues.length ? 'Details' : '✓'}</em></button>
      </aside>

      <section className="editor-workspace">
        <div ref={canvasRef} className={`editor-canvas mode-${mode}`} style={{ '--split-ratio': `${domain.viewState.splitRatio * 100}%` } as React.CSSProperties}>
          {mode !== '3d' ? <div className="dieline-pane">
            <DielineView definition={definition} selection={selection} onSelect={setSelection} tool="select" camera={camera2d} onCameraChange={setCamera2d} showGrid={domain.viewState.showGrid} showRuler={advanced && domain.viewState.showRuler} showIds={false} highlightedDimension={dimensionFocus} onDimensionEdit={(key) => {setAdvanced(false);setSidebarTab('size');setPanelCollapsed(false);setDimensionFocus(key);window.setTimeout(()=>{const input=document.querySelector<HTMLInputElement>(`[data-testid="size-panel"] [data-axis="${dimensionLabels[key].short}"] input`);input?.scrollIntoView({block:'nearest',behavior:'smooth'});input?.focus();input?.select();},0);}} onCursorChange={() => undefined} onArtworkMove={previewArtworkTransform} onArtworkTransformStart={beginArtworkTransform} onArtworkTransformEnd={finishArtworkTransform}/>
            <div className="canvas-toolbar canvas-toolbar-2d" aria-label="2D view controls"><button aria-pressed={domain.viewState.showGrid} onClick={() => updateView({ showGrid: !domain.viewState.showGrid })}>Grid</button>{advanced ? <button aria-pressed={domain.viewState.showRuler} onClick={() => updateView({ showRuler: !domain.viewState.showRuler })}>Ruler</button> : null}<button onClick={() => setCamera2d({ zoom: 1, panX: 0, panY: 0 })}>Fit</button></div>
            <div className="simple-legend"><span><i className="cut"/>Cut / die-cut</span><span><i className="crease"/>Fold</span></div>
          </div> : null}
          {mode === 'split' ? <div className="split-divider" role="separator" aria-label="Resize split view" aria-valuemin={32} aria-valuemax={72} aria-valuenow={Math.round(domain.viewState.splitRatio * 100)} tabIndex={0} onDoubleClick={() => updateView({ splitRatio: .43 })} onKeyDown={(event) => { if (event.key === 'ArrowLeft') updateView({ splitRatio: Math.max(.32, domain.viewState.splitRatio - .03) }); if (event.key === 'ArrowRight') updateView({ splitRatio: Math.min(.72, domain.viewState.splitRatio + .03) }); if (event.key === 'Enter') updateView({ splitRatio: .43 }); }} onPointerDown={(event) => { splitDrag.current = true; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={(event) => { if (!splitDrag.current || !canvasRef.current) return; const rect = canvasRef.current.getBoundingClientRect(); updateView({ splitRatio: Math.max(.32, Math.min(.72, (event.clientX - rect.left) / rect.width)) }); }} onPointerUp={() => { splitDrag.current = false; }}/> : null}
          {mode !== '2d' ? <div className="preview-pane"><FoldingView onProjectionChange={projection=>updateView({studio:{...normalizeStudio(domain.viewState.studio),projection}})} definition={definition} selection={selection} onSelect={setSelection} camera={domain.viewState.camera} onCameraChange={(camera) => updateView({ camera })} simple={!advanced} highlightedDimension={dimensionFocus} markedPanels={markedPanels} onDimensionEdit={key=>{setAdvanced(false);setSidebarTab('size');setPanelCollapsed(false);setDimensionFocus(key);window.setTimeout(()=>{const input=document.querySelector<HTMLInputElement>(`[data-testid="size-panel"] [data-axis="${dimensionLabels[key].short}"] input`);input?.scrollIntoView({block:'nearest',behavior:'smooth'});input?.focus();input?.select();},0);}}/></div> : null}
          {mode !== '2d' ? <div className="fold-tools">
            <div className="fold-quick-bar" role="group" aria-label="ควบคุมการพับด่วน">
              <button type="button" className="fold-quick-play" onClick={animateFold}>▶ พับกล่อง</button>
              <button type="button" aria-pressed={domain.foldState.progress<=.02} onClick={() => updateFold({ progress: 0 })}>แบน</button>
              <button type="button" aria-pressed={domain.foldState.progress>.4&&domain.foldState.progress<.75} onClick={() => updateFold({ progress: .58 })}>แง้ม</button>
              <button type="button" aria-pressed={domain.foldState.progress>=.98} onClick={() => updateFold({ progress: 1 })}>ปิด</button>
              <button type="button" className={showFoldControls ? 'active' : ''} onClick={() => setShowFoldControls((value) => !value)}>ปรับละเอียด {Math.round(domain.foldState.progress * 100)}%</button>
            </div>
            {showFoldControls ? <div className="fold-controller" role="group" aria-label="Fold animation" data-fold-end={foldEndLabel.toLowerCase()}><div><span>แบน 0%</span><input aria-label="Fold progress" type="range" min="0" max="100" value={Math.round(domain.foldState.progress * 100)} onChange={(event) => updateFold({ progress: Number(event.target.value) / 100 })}/><span>{foldEndLabel}</span><b>{Math.round(domain.foldState.progress * 100)}%</b></div><div><button onClick={animateFold}>▶ พับตามลำดับ</button><button onClick={() => updateFold({ progress: 0 })}>กางแผ่นราบ</button>{advanced ? <label><input type="checkbox" checked={domain.foldState.staged} onChange={(event) => updateFold({ staged: event.target.checked })}/> Natural sequence</label> : null}</div><FoldTimeline definition={definition} onChange={progress=>updateFold({progress})}/></div> : null}
          </div> : null}
          {dimensionFocus ? <div className="dimension-focus-toast">กำลังแก้ไข {dimensionFocus} · {domain.parameters[dimensionFocus]} mm</div> : null}
        </div>
        <div className="view-switch" aria-label="Main view"><button className={mode === '2d' ? 'active' : ''} onClick={() => updateView({ mode: '2d' })}>2D ไดคัท</button><button className={mode === 'split' ? 'active' : ''} onClick={() => updateView({ mode: 'split' })}>แบ่งจอ 2D+3D</button><button className={mode === '3d' ? 'active' : ''} onClick={() => updateView({ mode: '3d' })}>3D โมเดล</button></div>
      </section>
    </div>
    {productionFormat ? <ProductionExport definition={definition} filename={exportBase} format={productionFormat} onClose={() => setProductionFormat(null)}/> : null}
    {showInspection ? <FoldInspector definition={definition} onClose={() => {setShowInspection(false);setMarkedPanels([]);}} onFinding={(finding) => {setMarkedPanels(finding.panelIds);setSelection(finding.panelIds[0]?{type:'panel',id:finding.panelIds[0]}:null);updateFold({progress:finding.progress});}}/> : null}
    {showVersions ? <ProjectHistory onBusy={(busy) => {restoringRef.current=busy;setRestoring(busy);if(busy)cancelAnimation();}} projectId={projectId} expectedUpdatedAt={revision} canRestore={saveState === 'saved' && !parameterEditing && !conflict} onClose={() => setShowVersions(false)} onRestored={(project) => { serverRevision.current = project.updatedAt; setRevision(project.updatedAt); setProjectName(project.name); setDomain(domainFromDefinition(project.definition)); setHistory([]); setFuture([]); setSaveState('saved'); setNotice('Previous version restored; the replaced version is preserved in history.'); setShowVersions(false); }}/>: null}
    <input ref={artworkInput} data-testid="artwork-file" aria-label="Artwork file" className="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadArtwork(file); event.target.value = ''; }}/>
  </main>;
}

function AdvancedControlPanel({ section, onSection, definition, selection, setSelection, selectedHinge, domain, commit, updateFold, updateView, issues }: {
  section: AdvancedSection;
  onSection: (section: AdvancedSection) => void;
  definition: ReturnType<typeof definitionFromDomain>;
  selection: EditorSelection;
  setSelection: (value: EditorSelection) => void;
  selectedHinge: ReturnType<typeof definitionFromDomain>['hinges'][number] | undefined;
  domain: ProjectDomainState;
  commit: (next: ProjectDomainState, message?: string) => void;
  updateFold: (patch: Partial<ProjectDomainState['foldState']>) => void;
  updateView: (patch: Partial<ProjectDomainState['viewState']>) => void;
  issues: ValidationIssue[];
}) {
  const selectedFoldPanel = selectedHinge ? definition.panels.find((panel) => panel.id === selectedHinge.childPanelId) : undefined;
  return <section className="advanced-control-panel" data-testid="advanced-panel">
    <span className="kicker">ADVANCED</span><h2>Packaging structure</h2><p>Detailed production controls stay available without interrupting the standard workflow.</p>
    <div className="advanced-section-tabs" aria-label="Advanced sections">{(['structure', 'guides', 'fold'] as const).map((item) => <button key={item} className={section === item ? 'active' : ''} onClick={() => onSection(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}</div>
    {section === 'structure' ? <>
      <h3>Structure</h3><div className="advanced-tree">{definition.panels.filter((panel) => panel.role !== 'glue').map((panel) => <button key={panel.id} className={selection?.type === 'panel' && selection.id === panel.id ? 'active' : ''} onClick={() => setSelection({ type: 'panel', id: panel.id })}><span>{panel.label}</span><small>{panel.role}</small></button>)}</div>
      {selectedHinge ? <div className="advanced-hinge"><h3>Selected fold · {selectedFoldPanel?.label ?? 'Panel'}</h3><p>{selectedHinge.direction === 'valley' ? 'Valley' : 'Mountain'} fold · {selectedHinge.targetAngle}° target</p><div><button onClick={() => commit(updateHingeOverride(domain, selectedHinge.id, { direction: selectedHinge.direction === 'valley' ? 'mountain' : 'valley' }), 'Fold direction reversed')}>Reverse</button><button onClick={() => commit(updateHingeOverride(domain, selectedHinge.id, { targetAngle: 90 }), 'Fold set to 90°')}>90°</button><button onClick={() => commit(updateHingeOverride(domain, selectedHinge.id, { targetAngle: 180 }), 'Fold set to 180°')}>180°</button></div></div> : <p className="advanced-help">Select a fold line in 2D or 3D to edit its direction and target angle.</p>}
      <div className={`advanced-validation ${issues.length ? 'warning' : ''}`}><b>{issues.length ? `${issues.length} structure issues` : 'Structure ready'}</b><span>{issues.length ? 'Review the items below before production export.' : 'No structural warnings found.'}</span>{issues.length ? <ul>{issues.map((issue) => <li key={issue.id}>{issue.message}</li>)}</ul> : null}</div>
    </> : section === 'guides' ? <>
      <h3>2D guides</h3><div className="advanced-options"><label><input type="checkbox" checked={domain.viewState.showGrid} onChange={(event) => updateView({ showGrid: event.target.checked })}/><span><b>Grid</b><small>Visual alignment grid</small></span></label><label><input type="checkbox" checked={domain.viewState.showRuler} onChange={(event) => updateView({ showRuler: event.target.checked })}/><span><b>Ruler</b><small>Millimeter position reference</small></span></label></div>
      <h3>Production layers</h3><div className="layer-summary"><span><i className="cut"/>Cut / die-cut</span><span><i className="crease"/>Crease / fold</span><span><i className="art"/>Artwork</span><span><i className="safe"/>Bleed / Safe</span></div><p className="advanced-help">Production lines retain exact millimeter coordinates; the wider pointer target is only used for easier selection.</p>
    </> : <>
      <h3>Fold settings</h3><label className="simple-range"><span>Progress</span><input aria-label="Advanced fold progress" type="range" min="0" max="100" value={Math.round(domain.foldState.progress * 100)} onChange={(event) => updateFold({ progress: Number(event.target.value) / 100 })}/><b>{Math.round(domain.foldState.progress * 100)}%</b></label><div className="view-presets"><button onClick={() => updateFold({ progress: 0 })}>Flat</button><button onClick={() => updateFold({ progress: .5 })}>Half</button><button onClick={() => updateFold({ progress: 1 })}>Folded</button></div><label className="advanced-check"><input type="checkbox" checked={domain.foldState.staged} onChange={(event) => updateFold({ staged: event.target.checked })}/><span><b>Staged sequence</b><small>Follow the defined fold order</small></span></label>
    </>}
  </section>;
}
