import LibraryClient from '@/app/components/library-client';
import {catalogPage} from '@/packages/library/server/catalog-page';
export const metadata={title:'คลังแบบกล่อง | WapkerPac'};
export default function LibraryPage(){return <LibraryClient initialPage={catalogPage()}/>;}
