import { notFound } from 'next/navigation';
import QuickViewClient from '@/app/components/quick-view-client';
import { templateBySlug } from '@/packages/library/src';

export async function generateMetadata({ params }: { params: Promise<{ template: string }> }) {
  const { template: slug } = await params;
  const template = templateBySlug(slug);
  return { title: template ? `${template.name} | WapkerPac` : 'Packaging not found | WapkerPac' };
}

export default async function TemplatePage({ params }: { params: Promise<{ template: string }> }) {
  const { template: slug } = await params;
  if (!templateBySlug(slug)) notFound();
  return <QuickViewClient slug={slug}/>;
}
