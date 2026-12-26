import { collectionHandlers } from '@/lib/crud';
import { tours } from '@/lib/resources';

export const { GET, POST } = collectionHandlers(tours);
