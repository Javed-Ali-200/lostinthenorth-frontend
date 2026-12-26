'use client';

import { Fragment, useCallback, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { LoadError, PageTitle, Pill, Spinner, TableCard } from '@/components/admin/ui';
import { useAdminData } from '@/hooks/useAdminData';
import { CAR_ADD_ONS } from '@/lib/pricing';
import { formatDate, formatPrice, getStatusColor } from '@/lib/utils';
import { bookingApi } from '@/services/api';
import { getErrorMessage } from '@/services/errors';
import type { Booking } from '@/types';

const STATUSES = ['PENDING', 'CONFIRMED', 'PREPARING', 'EXPEDITION_LIVE', 'COMPLETED', 'CANCELLED'];
const readable = (status: string) => status.replace('_', ' ');
const serviceName = (b: Booking) => b.tour?.title ?? b.car?.name ?? b.hotel?.name ?? b.trekking?.title ?? b.offer?.title ?? 'Unknown service';
const addOnLabel = (id: string) => CAR_ADD_ONS.find((a) => a.id === id)?.label ?? id;
const heading = 'mb-1 text-xs font-bold uppercase tracking-widest text-text-muted';

export default function AdminBookingsPage() {
    const [status, setStatus] = useState('');
    const [expanded, setExpanded] = useState<string | null>(null);
    const list = useCallback(async () => (await bookingApi.getAll(status ? { status } : undefined)).data.data, [status]);
    const { data: bookings, error, loading, reload } = useAdminData(list);

    const updateStatus = async (id: string, next: string) => {
        try {
            await bookingApi.updateStatus(id, next);
            toast.success('Status updated');
            reload();
        } catch (err) {
            toast.error(getErrorMessage(err, 'Update failed'));
        }
    };

    return (
        <div>
            <PageTitle title="Bookings" subtitle={bookings ? `${bookings.length} ${status ? readable(status).toLowerCase() : 'total'}` : undefined}>
                <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="input w-48">
                    <option value="">All statuses</option>
                    {STATUSES.map((s) => <option key={s} value={s}>{readable(s)}</option>)}
                </select>
            </PageTitle>

            {loading ? <Spinner /> : error || !bookings ? <LoadError message={error} onRetry={reload} /> : (
                <TableCard headers={['Booking', 'Customer', 'Service', 'Dates', 'People', 'Total', 'Status', 'Update']} isEmpty={bookings.length === 0} empty="No bookings found.">
                    {bookings.map((b) => (
                        <Fragment key={b.id}>
                            <tr className="hover:bg-surface">
                                <td className="px-4 py-3.5">
                                    <button type="button" aria-expanded={expanded === b.id} onClick={() => setExpanded(expanded === b.id ? null : b.id)} className="flex items-center gap-1 whitespace-nowrap font-mono text-xs font-semibold text-dark">
                                        <ChevronDown size={14} aria-hidden className={expanded === b.id ? 'rotate-180' : ''} /> {b.bookingNumber}
                                    </button>
                                </td>
                                <td className="px-4 py-3.5">
                                    <p className="font-medium text-dark">{b.customerName}</p>
                                    <p className="text-xs text-text-muted">{b.customerEmail}</p>
                                </td>
                                <td className="px-4 py-3.5">
                                    <p className="text-xs font-medium text-dark">{serviceName(b)}</p>
                                    <span className="text-[11px] uppercase text-text-muted">{b.serviceType}</span>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                                    <p>{formatDate(b.startDate)}</p>
                                    <p>→ {formatDate(b.endDate)}</p>
                                </td>
                                <td className="px-4 py-3.5">{b.numberOfPeople}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 font-medium text-dark">{formatPrice(b.totalPrice)}</td>
                                <td className="px-4 py-3.5"><Pill className={getStatusColor(b.status)}>{readable(b.status)}</Pill></td>
                                <td className="px-4 py-3.5">
                                    <select aria-label={`Status of ${b.bookingNumber}`} value={b.status} onChange={(e) => updateStatus(b.id, e.target.value)} className="rounded-lg border border-border bg-white px-2 py-1.5 text-xs">
                                        {STATUSES.map((s) => <option key={s} value={s}>{readable(s)}</option>)}
                                    </select>
                                </td>
                            </tr>
                            {expanded === b.id && (
                                <tr className="bg-surface">
                                    <td colSpan={8} className="px-6 py-5">
                                        <dl className="grid gap-5 md:grid-cols-3">
                                            <div>
                                                <dt className={heading}>Phone</dt>
                                                <dd><a href={`tel:${b.customerPhone}`} className="font-medium text-dark hover:text-accent">{b.customerPhone}</a></dd>
                                            </div>
                                            <div>
                                                <dt className={heading}>Add-ons</dt>
                                                <dd>{b.addOns?.length ? b.addOns.map(addOnLabel).join(', ') : 'None'}</dd>
                                            </div>
                                            <div>
                                                <dt className={heading}>Special requests</dt>
                                                <dd className="whitespace-pre-line">{b.specialRequests || 'None'}</dd>
                                            </div>
                                        </dl>
                                    </td>
                                </tr>
                            )}
                        </Fragment>
                    ))}
                </TableCard>
            )}
        </div>
    );
}
