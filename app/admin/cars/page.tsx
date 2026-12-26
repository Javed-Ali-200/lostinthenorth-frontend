'use client';

import ResourceManager, { type ResourceConfig } from '@/components/admin/ResourceManager';
import { availability, name } from '@/components/admin/cells';
import { formatPrice } from '@/lib/utils';
import { carApi } from '@/services/api';
import type { Car } from '@/types';

const config: ResourceConfig<Car> = {
    title: 'Cars',
    noun: 'car',
    nameOf: (c) => c.name,
    columns: [
        { header: 'Name', cell: (c) => name(c.name) },
        { header: 'Type', cell: (c) => c.type },
        { header: 'Seats', cell: (c) => c.seats },
        { header: 'Transmission', cell: (c) => c.transmission },
        { header: 'Price / day', cell: (c) => formatPrice(c.pricePerDay) },
        { header: 'Status', cell: (c) => availability(c.available) },
    ],
    posterUpload: true,
    fields: [
        { name: 'name', label: 'Car name', required: true },
        { name: 'type', label: 'Type (SUV, Sedan…)', required: true },
        { name: 'seats', label: 'Seats', type: 'number', required: true, min: 1, step: 1, defaultValue: 5 },
        { name: 'pricePerDay', label: 'Price per day (PKR)', type: 'number', required: true, min: 0 },
        { name: 'transmission', label: 'Transmission', type: 'select', options: ['Manual', 'Automatic'] },
        { name: 'fuelType', label: 'Fuel type', type: 'select', options: ['Petrol', 'Diesel', 'Electric'] },
        { name: 'features', label: 'Features', type: 'list', wide: true },
        { name: 'available', label: 'Available', type: 'checkbox', defaultValue: true },
    ],
    list: async () => (await carApi.getAll()).data.data,
    create: carApi.create,
    update: carApi.update,
    remove: carApi.delete,
};

export default function AdminCarsPage() {
    return <ResourceManager config={config} />;
}
