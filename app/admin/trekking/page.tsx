'use client';

import ResourceManager, { type ResourceConfig } from '@/components/admin/ResourceManager';
import { availability, name } from '@/components/admin/cells';
import { formatPrice } from '@/lib/utils';
import { trekkingApi } from '@/services/api';
import type { Trekking } from '@/types';

const config: ResourceConfig<Trekking> = {
    title: 'Trekking Expeditions',
    noun: 'expedition',
    nameOf: (t) => t.title,
    columns: [
        { header: 'Title', cell: (t) => name(t.title) },
        { header: 'Location', cell: (t) => t.location },
        { header: 'Difficulty', cell: (t) => t.difficulty },
        { header: 'Duration', cell: (t) => `${t.duration}d` },
        { header: 'Price', cell: (t) => formatPrice(t.price) },
        { header: 'Rating', cell: (t) => `${t.rating} (${t.reviewsCount})` },
        { header: 'Status', cell: (t) => availability(t.available) },
    ],
    posterUpload: true,
    fields: [
        { name: 'title', label: 'Expedition title', required: true },
        { name: 'location', label: 'Base location', required: true },
        { name: 'price', label: 'Price (PKR)', type: 'number', required: true, min: 0 },
        { name: 'duration', label: 'Duration (days)', type: 'number', required: true, min: 1, step: 1 },
        { name: 'difficulty', label: 'Difficulty', type: 'select', options: ['Moderate', 'Easy', 'Challenging', 'Extreme'] },
        { name: 'maxGroupSize', label: 'Max people', type: 'number', min: 1, step: 1, defaultValue: 12 },
        { name: 'rating', label: 'Rating (0-5)', type: 'number', min: 0, max: 5, step: 0.1, defaultValue: 4.8 },
        { name: 'reviewsCount', label: 'Review count', type: 'number', min: 0, step: 1, defaultValue: 50 },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'included', label: 'Inclusions', type: 'list' },
        { name: 'excluded', label: 'Exclusions', type: 'list' },
        { name: 'highlights', label: 'Highlights', type: 'list' },
        { name: 'locationTags', label: 'Location tags', type: 'list' },
        { name: 'featured', label: 'Featured', type: 'checkbox' },
        { name: 'available', label: 'Accepting bookings', type: 'checkbox', defaultValue: true },
    ],
    list: async () => (await trekkingApi.getAll()).data.data,
    create: trekkingApi.create,
    update: trekkingApi.update,
    remove: trekkingApi.delete,
};

export default function AdminTrekkingPage() {
    return <ResourceManager config={config} />;
}
