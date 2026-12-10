import {AppHeader} from '@/app/components/app-header';
import { collection50 } from '@/packages/library/server/collection-50';
import CollectionReview from '@/app/components/collection-review';
export const metadata={title:'50-shape review collection | WapkerPac'};
export default function CollectionPage(){
  return <main className="collection-page"><AppHeader active="tools"/><CollectionReview records={collection50()}/></main>;
}
