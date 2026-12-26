'use client';

import Link from 'next/link';
import { CalendarCheck, Car, Clock, FileText, Hotel, Map, Mountain } from 'lucide-react';
import { LoadError, PageTitle } from '@/components/admin/ui';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApi } from '@/services/api';
import type { AdminStats } from '@/types';

const CARDS: { key: keyof AdminStats; label: string; href: string; icon: typeof Map }[] = [
    { key: 'pendingBookings', label: 'Pending bookings', href: '/admin/bookings', icon: Clock },
    { key: 'bookings', label: 'All bookings', href: '/admin/bookings', icon: CalendarCheck },
    { key: 'customTrips', label: 'Custom trips', href: '/admin/custom-trips', icon: FileText },
    { key: 'tours', label: 'Tours', href: '/admin/tours', icon: Map },
    { key: 'trekkings', label: 'Trekkings', href: '/admin/trekking', icon: Mountain },
    { key: 'hotels', label: 'Hotels', href: '/admin/hotels', icon: Hotel },
    { key: 'cars', label: 'Cars', href: '/admin/cars', icon: Car },
];

const getStats = async () => (await adminApi.getStats()).data.data;

export default function AdminDashboard() {
    const { data: stats, error, loading, reload } = useAdminData(getStats);

    return (
        <div>
            <PageTitle title="Dashboard" subtitle="Overview of your travel platform" />
            {error ? <LoadError message={error} onRetry={reload} /> : (
                <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {CARDS.map(({ key, label, href, icon: Icon }) => (
                        <li key={key}>
                            <Link href={href} className="card block p-5">
                                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-10"><Icon size={18} className="text-accent" aria-hidden /></span>
                                <span className="block text-xs text-text-muted">{label}</span>
                                <span className="block text-2xl font-bold text-dark">
                                    {loading || !stats ? <span className="skeleton inline-block h-7 w-12 align-middle" /> : stats[key]}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
