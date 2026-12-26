import { collectionHandlers } from '@/lib/crud';
import { cars } from '@/lib/resources';

export const { GET, POST } = collectionHandlers(cars);
