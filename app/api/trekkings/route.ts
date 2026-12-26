import { collectionHandlers } from '@/lib/crud';
import { trekkings } from '@/lib/resources';

export const { GET, POST } = collectionHandlers(trekkings);
