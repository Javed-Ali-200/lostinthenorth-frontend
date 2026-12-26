'use client';

import ResourceManager, { type ResourceConfig } from '@/components/admin/ResourceManager';
import { availability, name } from '@/components/admin/cells';
import { formatPrice } from '@/lib/utils';
import { tourApi } from '@/services/api';
import type { Tour } from '@/types';

const config: ResourceConfig<Tour> = {
    title: 'Tours',
    noun: 'tour',
    nameOf: (t) => t.title,
    columns: [
        { header: 'Title', cell: (t) => name(t.title) },
        { header: 'Location', cell: (t) => t.location },
        { header: 'Duration', cell: (t) => `${t.duration}d` },
        { header: 'Price', cell: (t) => formatPrice(t.price) },
        { header: 'Featured', cell: (t) => (t.featured ? 'Yes' : 'No') },
        { header: 'Status', cell: (t) => availability(t.available) },
    ],
    posterUpload: true,
    fields: [
        { name: 'title', label: 'Title', required: true },
        { name: 'location', label: 'Location', required: true },
        { name: 'price', label: 'Price (PKR)', type: 'number', required: true, min: 0 },
        { name: 'duration', label: 'Duration (days)', type: 'number', required: true, min: 1, step: 1 },
        { name: 'maxGroupSize', label: 'Max group size', type: 'number', min: 1, step: 1, defaultValue: 20 },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'included', label: 'Included', type: 'list' },
        { name: 'excluded', label: 'Excluded', type: 'list' },
        { name: 'featured', label: 'Featured', type: 'checkbox' },
        { name: 'available', label: 'Available', type: 'checkbox', defaultValue: true },
    ],
    list: async () => (await tourApi.getAll()).data.data,
    create: tourApi.create,
    update: tourApi.update,
    remove: tourApi.delete,
};

export default function AdminToursPage() {
    return <ResourceManager config={config} />;
}
