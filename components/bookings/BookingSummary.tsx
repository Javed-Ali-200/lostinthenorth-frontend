import { formatDate, formatPrice } from '@/lib/utils';
import type { Booking } from '@/types';

export default function BookingSummary({ booking }: { booking: Booking }) {
    const service = booking.tour?.title ?? booking.trekking?.title ?? booking.hotel?.name ?? booking.car?.name ?? booking.offer?.title;
    const label = 'mb-1 text-xs font-bold uppercase tracking-widest text-text-muted';
    const value = 'font-bold text-dark';

    return (
        <section className="rounded-2xl border border-border bg-white p-6 shadow-card">
            <h2 className="font-display mb-6 text-xl font-bold">Booking summary</h2>
            <dl className="grid gap-6 sm:grid-cols-2">
                {service && (
                    <div className="sm:col-span-2">
                        <dt className={label}>{booking.serviceType.toLowerCase()}</dt>
                        <dd className={value}>{service}</dd>
                    </div>
                )}
                <div>
                    <dt className={label}>Primary guest</dt>
                    <dd className={value}>{booking.customerName}</dd>
                    <dd className="break-all text-sm text-text-muted">{booking.customerEmail}</dd>
                </div>
                <div>
                    <dt className={label}>Travel dates</dt>
                    <dd className={value}>{formatDate(booking.startDate)} – {formatDate(booking.endDate)}</dd>
                    <dd className="text-sm text-text-muted">{booking.numberOfPeople} {booking.numberOfPeople === 1 ? 'person' : 'people'}</dd>
                </div>
                <div>
                    <dt className={label}>Total amount</dt>
                    <dd className="text-2xl font-bold text-accent">{formatPrice(booking.totalPrice)}</dd>
                </div>
                <div>
                    <dt className={label}>Payment</dt>
                    <dd className={value}>{booking.paymentStatus}</dd>
                </div>
            </dl>
        </section>
    );
}
