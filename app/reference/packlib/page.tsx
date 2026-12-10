import { Suspense } from 'react';
import PacklibReferenceClient from '@/app/components/packlib-reference-client';

export const metadata = { title: 'PackLib Reference Library | WapkerPac' };

export default function PacklibReferencePage() {
  return (
    <Suspense fallback={null}>
      <PacklibReferenceClient />
    </Suspense>
  );
}
