import { itemHandlers } from '@/lib/crud';
import { tours } from '@/lib/resources';

export const { GET, PATCH, DELETE } = itemHandlers(tours);
