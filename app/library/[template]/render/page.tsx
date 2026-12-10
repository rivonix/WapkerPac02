import {notFound} from 'next/navigation';
import {templateBySlug} from '@/packages/templates';
import CatalogRenderClient from '@/app/components/catalog-render-client';
export const metadata={robots:{index:false,follow:false},title:'WapkerPac model render'};
export default async function RenderPage({params,searchParams}:{params:Promise<{template:string}>;searchParams:Promise<{pose?:string}>}){
 const {template:slug}=await params,t=templateBySlug(slug),{pose}=await searchParams;
 if(!t?.generate)notFound();
 return <CatalogRenderClient definition={t.generate(t.defaultParameters)} pose={pose==='open'?'open':'closed'}/>;
}
