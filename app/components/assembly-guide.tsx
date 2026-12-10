'use client';
import {serializeAssemblyGuide} from '@/packages/export/src/assembly-guide';
import type {OpenPackDefinition} from '@/packages/packaging-format/src';
import Link from 'next/link';
export function AssemblyGuide({definition}:{definition:OpenPackDefinition}){
  return <><Link className="assembly-guide-download" href="/qualification">ชุดทดลองตัดพับ 19 ตระกูล · ZIP 1:1 ↗</Link><button className="assembly-guide-download" onClick={()=>{
    const url=URL.createObjectURL(new Blob([serializeAssemblyGuide(definition)],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='wapkerpac-prototype-assembly.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }}>ดาวน์โหลดขนาดและวิธีประกอบต้นแบบ</button></>;
}
