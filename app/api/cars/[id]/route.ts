import { itemHandlers } from '@/lib/crud';
import { cars } from '@/lib/resources';

export const { GET, PATCH, DELETE } = itemHandlers(cars);
