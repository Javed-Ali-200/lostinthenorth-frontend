'use client';

import toast from 'react-hot-toast';
import { LoadError, PageTitle, Pill, Spinner, TableCard } from '@/components/admin/ui';
import { useAdminData } from '@/hooks/useAdminData';
import { formatDate, getStatusColor } from '@/lib/utils';
import { customTripApi } from '@/services/api';
import { getErrorMessage } from '@/services/errors';
import type { CustomTripStatus } from '@/types';

const STATUSES: CustomTripStatus[] = ['PENDING', 'APPROVED', 'REJECTED', 'MODIFIED'];
const list = async () => (await customTripApi.getAll()).data.data;

export default function AdminCustomTripsPage() {
    const { data: trips, error, loading, reload } = useAdminData(list);

    const updateStatus = async (id: string, status: CustomTripStatus) => {
        try {
            await customTripApi.update(id, { status });
            toast.success('Status updated');
            reload();
        } catch (err) {
            toast.error(getErrorMessage(err, 'Update failed'));
        }
    };

    return (
        <div>
            <PageTitle title="Custom Trip Requests" subtitle={trips ? `${trips.length} total` : undefined} />
            {loading ? <Spinner /> : error || !trips ? <LoadError message={error} onRetry={reload} /> : (
                <TableCard headers={['Customer', 'Destination', 'Days', 'People', 'Start date', 'Activities', 'Status', 'Update']} isEmpty={trips.length === 0} empty="No custom trip requests yet.">
                    {trips.map((t) => {
                        const image = t.image || t.posterImage;
                        return (
                            <tr key={t.id} className="align-top hover:bg-surface">
                                <td className="px-4 py-3.5">
                                    <p className="font-medium text-dark">{t.customerName}</p>
                                    <p className="text-xs text-text-muted">{t.customerEmail}</p>
                                    <p className="text-xs text-text-muted">{t.customerPhone}</p>
                                </td>
                                <td className="px-4 py-3.5 font-medium text-dark">{t.destination}</td>
                                <td className="px-4 py-3.5">{t.days}d</td>
                                <td className="px-4 py-3.5">{t.numberOfPeople}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-xs">{t.startDate ? formatDate(t.startDate) : '—'}</td>
                                <td className="min-w-64 max-w-sm px-4 py-3.5 text-xs">
                                    <details>
                                        <summary className="line-clamp-2">{t.activities}</summary>
                                        <p className="mt-2 whitespace-pre-line">{t.activities}</p>
                                    </details>
                                    {image && <a href={image} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-semibold text-accent">View attached image</a>}
                                </td>
                                <td className="px-4 py-3.5"><Pill className={getStatusColor(t.status)}>{t.status}</Pill></td>
                                <td className="px-4 py-3.5">
                                    <select aria-label={`Status of ${t.customerName}'s request`} value={t.status} onChange={(e) => updateStatus(t.id, e.target.value as CustomTripStatus)} className="rounded-lg border border-border bg-white px-2 py-1.5 text-xs">
                                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </td>
                            </tr>
                        );
                    })}
                </TableCard>
            )}
        </div>
    );
}
