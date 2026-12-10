import ImportDielineClient from '@/app/components/import-dieline-client';
import Link from 'next/link';

export const metadata = { title: 'Import Dieline | WapkerPac' };

export default function ImportPage() {
  return <><ImportDielineClient/><div className="engineering-import-link"><Link href="/engineering">นำเข้า Packmage .zwBox · คำนวณขนาดและตรวจการพับ →</Link></div></>;
}
