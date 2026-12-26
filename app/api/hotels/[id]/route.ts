import { itemHandlers } from '@/lib/crud';
import { hotels } from '@/lib/resources';

export const { GET, PATCH, DELETE } = itemHandlers(hotels);
