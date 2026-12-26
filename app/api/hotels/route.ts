import { collectionHandlers } from '@/lib/crud';
import { hotels } from '@/lib/resources';

export const { GET, POST } = collectionHandlers(hotels);
