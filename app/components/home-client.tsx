'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import ReadyTemplateCard from '@/app/components/ready-template-card';
import { TemplatePreview } from '@/app/components/template-preview';
import { STARTER_TEMPLATES, generateTemplate } from '@/packages/library/src';

type RecentProject = { id: string; name: string; definition: { parameters?: { length?: number; width?: number; height?: number } }; updatedAt: string };

export default function HomeClient() {
  const [recent, setRecent] = useState<RecentProject | null>(null);
  useEffect(() => {
    fetch('/api/projects?limit=1').then((response) => response.json() as Promise<{ projects: RecentProject[] }>).then((payload) => setRecent(payload.projects[0] ?? null)).catch(() => undefined);
  }, []);
  const popular = STARTER_TEMPLATES.filter((template) => template.tags.includes('popular')).slice(0, 6);
  const size = recent?.definition.parameters;

  return <main className="home-screen">
    <header className="site-header">
      <Link className="brand-button" href="/"><span className="brand-symbol">WP</span><b>WapkerPac</b></Link>
      <nav className="site-nav" aria-label="Primary navigation"><Link href="/projects">Projects</Link><Link href="/reference/packlib">PackLib References</Link><Link href="/import">Import dieline</Link>{recent ? <Link className="button-soft" href={`/projects/${recent.id}`}>Open recent project</Link> : null}</nav>
    </header>
    <section className="home-hero">
      <div><span className="kicker">YOUR PACKAGING DESIGN WORKSPACE</span><h1>From flat dieline.<br/>To your next great box.</h1><p>Explore {STARTER_TEMPLATES.length} editable structures. Set your dimensions, see the folded form, and bring your artwork to life — all in one workspace.</p><div className="hero-actions"><Link className="button-primary button-large" href="/library">Create Packaging</Link><Link className="button-outline button-large" href="/import">Import Dieline</Link></div><div className="flow-steps"><span><b>1</b> Choose package</span><i>→</i><span><b>2</b> Set size</span><i>→</i><span><b>3</b> Create</span></div></div>
      <div className="hero-box"><div className="hero-preview-heading"><span className="kicker">STRUCTURE SPOTLIGHT</span><b>Mailer box</b></div><TemplatePreview definition={generateTemplate('template:mailer:v1', STARTER_TEMPLATES[1].defaultParameters)}/><div><span>Actual folded geometry</span><b>3D form + 2D dieline</b></div></div>
    </section>
    <section className="popular-section">
      <div className="section-heading"><div><span className="kicker">START WITH A STRUCTURE</span><h2>Popular packaging</h2><p>Editable dimensions, live folding, and your artwork. Test a physical sample before production.</p></div><Link href="/library">View all {STARTER_TEMPLATES.length} ready structures →</Link></div>
      <div className="pack-grid home-grid">{popular.map((template) => <ReadyTemplateCard key={template.id} template={template}/>)}</div>
    </section>
    <section className="library-model-callout"><div><span className="kicker">REFERENCE LIBRARY</span><h2>Need a PackLib structure?</h2><p>Browse 501 recovered catalog records separately. They are research references and do not pretend to be project-ready geometry.</p></div><Link className="button-outline" href="/reference/packlib">Browse PackLib References</Link></section>
    {recent ? <section className="recent-section"><div><span className="kicker">RECENT PROJECT</span><h2>{recent.name}</h2><p>{size?.length ?? '—'} × {size?.width ?? '—'} × {size?.height ?? '—'} mm · saved {new Date(recent.updatedAt).toLocaleString()}</p></div><Link className="button-primary" href={`/projects/${recent.id}`}>Continue editing</Link></section> : null}
  </main>;
}
