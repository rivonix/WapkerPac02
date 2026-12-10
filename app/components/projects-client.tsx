'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { TemplatePreview } from '@/app/components/template-preview';
import type { OpenPackDefinition } from '@/packages/packaging-format/src';
import {AppHeader} from './app-header';
import WorkspaceActions from './workspace-actions';

type Project = {
  id: string;
  name: string;
  templateVersionId: string;
  definition: OpenPackDefinition;
  createdAt: string;
  updatedAt: string;
};

export default function ProjectsClient() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [query,setQuery]=useState('');
  const [total,setTotal]=useState(0),[nextOffset,setNextOffset]=useState<number|null>(null),[workspaceBusy,setWorkspaceBusy]=useState(false),[moreBusy,setMoreBusy]=useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/projects');
      if (!response.ok) throw new Error('Could not load projects');
      const payload = await response.json() as { projects: Project[];total:number;nextOffset:number|null };
      setProjects(payload.projects);setTotal(payload.total);setNextOffset(payload.nextOffset);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { const timer = window.setTimeout(() => void loadProjects(), 0); return () => window.clearTimeout(timer); }, [loadProjects]);

  const duplicate = async (project: Project) => {
    setBusyId(project.id); setError('');
    try {
      const response = await fetch('/api/projects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: `${project.name} copy`, templateVersionId: project.templateVersionId, definition: project.definition }) });
      if (!response.ok) throw new Error('Could not duplicate project');
      const duplicateProject = await response.json() as Project;
      router.push(`/projects/${encodeURIComponent(duplicateProject.id)}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not duplicate project'); setBusyId(null);
    }
  };

  const remove = async (project: Project) => {
    setBusyId(project.id); setError('');
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(project.id)}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not delete project');
      setProjects((items) => items.filter((item) => item.id !== project.id));setTotal(n=>n-1);setNextOffset(n=>n===null?null:Math.max(0,n-1)); setConfirmDeleteId(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete project');
    } finally {
      setBusyId(null);
    }
  };

  const more=async()=>{if(moreBusy||nextOffset===null)return;setMoreBusy(true);setError('');try{const r=await fetch('/api/projects?offset='+nextOffset);if(!r.ok)throw Error('โหลดงานเพิ่มเติมไม่สำเร็จ');const data=await r.json() as {projects:Project[];total:number;nextOffset:number|null};setProjects(old=>[...old,...data.projects.filter((p:Project)=>!old.some(o=>o.id===p.id))]);setTotal(data.total);setNextOffset(data.nextOffset);}catch(e){setError(e instanceof Error?e.message:'โหลดไม่สำเร็จ');}finally{setMoreBusy(false);}};

  const visible=projects.filter(p=>p.name.toLowerCase().includes(query.toLowerCase()));
  return <main className="projects-screen studio-page" data-testid="projects-browser">
    <AppHeader active="projects"/>
    <section className="studio-page-heading"><div><h1>งานของฉัน</h1><p>เปิดงานที่บันทึกไว้ สำรองข้อมูล หรือเริ่มจากแบบกล่อง</p></div><Link className="button-primary studio-new-project" href="/library">สร้างโปรเจกต์ใหม่</Link></section>
    <WorkspaceActions count={total} disabled={loading||!!busyId||moreBusy} onChanged={loadProjects} onBusy={setWorkspaceBusy}/>
    <div className="studio-project-toolbar"><h2>โปรเจกต์ทั้งหมด <span>{total}</span></h2><label className="library-search"><span>⌕</span><input aria-label="Search projects" disabled={loading} placeholder="ค้นหาชื่อโปรเจกต์…" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
    {error ? <p className="projects-error" role="alert">{error} <button onClick={() => void loadProjects()}>Try again</button></p> : null}
    {loading ? <div className="projects-empty"><span className="kicker">LOADING</span><h2>Opening your projects…</h2></div>
    : projects.length ? <section className="project-grid" aria-label="Saved projects"><Link className="studio-create-card" href="/library"><span>＋</span><b>เริ่มสร้างงานใหม่</b><small>เลือกจาก 30 โครงสร้างกล่อง</small></Link>{visible.map((project) => {
      const size = project.definition.parameters;
      return <article className="project-card" key={project.id}>
        <Link className="project-card-preview" href={`/projects/${project.id}`} aria-label={`Open ${project.name}`}><TemplatePreview definition={project.definition}/></Link>
        <div className="project-card-copy"><span>{project.definition.category.replaceAll('-', ' ')}</span><h2>{project.name}</h2><p>{size.length} × {size.width} × {size.height} mm</p><small>Updated {new Date(project.updatedAt).toLocaleString()}</small></div>
        {confirmDeleteId === project.id ? <div className="project-delete-confirm" role="group" aria-label={`Confirm delete ${project.name}`}><span>Delete this project?</span><button onClick={() => setConfirmDeleteId(null)}>Cancel</button><button className="danger" disabled={workspaceBusy||busyId === project.id} onClick={() => void remove(project)}>{busyId === project.id ? 'Deleting…' : 'Delete'}</button></div>
        : <div className="project-card-actions"><Link className="button-primary" href={`/projects/${project.id}`}>ทำงานต่อ ↗</Link><button aria-label={`Duplicate ${project.name}`} disabled={workspaceBusy||busyId === project.id} onClick={() => void duplicate(project)}>{busyId === project.id ? 'กำลังคัดลอก…' : 'ทำสำเนา'}</button><button aria-label={`Delete ${project.name}`} disabled={workspaceBusy} className="danger-ghost" onClick={() => setConfirmDeleteId(project.id)}>ลบ</button></div>}
      </article>;
    })}</section>
    : <div className="projects-empty"><span className="studio-empty-symbol">↗</span><h2>งานแรกของคุณ เริ่มจากเลือกกล่อง</h2><p>ไม่ต้องตั้งค่าอะไรล่วงหน้า เลือกทรง ตั้งขนาด แล้วเริ่มออกแบบได้เลย</p><Link className="button-primary" href="/library">เลือกแบบกล่องเพื่อเริ่มต้น</Link></div>}
    {projects.length>0&&!visible.length?<p className="studio-search-empty">ไม่พบโปรเจกต์ชื่อนี้ <button onClick={()=>setQuery('')}>ล้างการค้นหา</button></p>:null}
    {nextOffset!==null?<div className="workspace-pagination"><p>โหลดแล้ว {projects.length} จาก {total} งาน</p><button disabled={workspaceBusy||moreBusy} onClick={()=>void more()}>{moreBusy?'กำลังโหลด…':'โหลดงานเพิ่มเติม'}</button></div>:null}
  </main>;
}
