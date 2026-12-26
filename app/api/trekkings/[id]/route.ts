import { itemHandlers } from '@/lib/crud';
import { trekkings } from '@/lib/resources';

export const { GET, PATCH, DELETE } = itemHandlers(trekkings);
