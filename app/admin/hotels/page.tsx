'use client';

import ResourceManager, { type ResourceConfig } from '@/components/admin/ResourceManager';
import { availability, name } from '@/components/admin/cells';
import { formatPrice } from '@/lib/utils';
import { hotelApi } from '@/services/api';
import type { Hotel } from '@/types';

const config: ResourceConfig<Hotel> = {
    title: 'Hotels',
    noun: 'hotel',
    nameOf: (h) => h.name,
    columns: [
        { header: 'Name', cell: (h) => name(h.name) },
        { header: 'Location', cell: (h) => h.location },
        { header: 'Price / night', cell: (h) => formatPrice(h.pricePerNight) },
        { header: 'Rating', cell: (h) => (h.rating ?? 0).toFixed(1) },
        { header: 'Status', cell: (h) => availability(h.available) },
    ],
    fields: [
        { name: 'name', label: 'Hotel name', required: true },
        { name: 'location', label: 'Location', required: true },
        { name: 'pricePerNight', label: 'Price per night (PKR)', type: 'number', required: true, min: 0 },
        { name: 'rating', label: 'Rating (0-5)', type: 'number', min: 0, max: 5, step: 0.1 },
        { name: 'address', label: 'Address' },
        { name: 'phone', label: 'Phone' },
        { name: 'email', label: 'Email', wide: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'amenities', label: 'Amenities', type: 'list' },
        { name: 'roomTypes', label: 'Room types', type: 'list' },
        { name: 'available', label: 'Available', type: 'checkbox', defaultValue: true },
    ],
    list: async () => (await hotelApi.getAll()).data.data,
    create: hotelApi.create,
    update: hotelApi.update,
    remove: hotelApi.delete,
};

export default function AdminHotelsPage() {
    return <ResourceManager config={config} />;
}
