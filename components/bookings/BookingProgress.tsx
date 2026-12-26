import { Check, Clock, Flag, MapPin, Package, XCircle } from 'lucide-react';
import type { BookingStatus } from '@/types';

const STEPS = [
    { id: 'PENDING', label: 'Requested', icon: Clock },
    { id: 'CONFIRMED', label: 'Confirmed', icon: Check },
    { id: 'PREPARING', label: 'Preparing', icon: Package },
    { id: 'EXPEDITION_LIVE', label: 'Live', icon: MapPin },
    { id: 'COMPLETED', label: 'Completed', icon: Flag },
];

export default function BookingProgress({ status }: { status: BookingStatus }) {
    if (status === 'CANCELLED') {
        return (
            <p role="status" className="mx-auto mb-8 flex max-w-2xl items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-4 text-sm font-semibold text-red-700">
                <XCircle size={18} aria-hidden /> This booking has been cancelled.
            </p>
        );
    }

    const current = Math.max(0, STEPS.findIndex((s) => s.id === status));

    return (
        <ol className="mx-auto mb-10 flex max-w-4xl items-start" aria-label="Booking progress">
            {STEPS.map(({ id, label, icon: Icon }, i) => (
                <li key={id} aria-current={i === current ? 'step' : undefined} className="relative flex flex-1 flex-col items-center gap-2">
                    {i > 0 && <span className={`absolute right-1/2 top-5 h-0.5 w-full ${i <= current ? 'bg-dark' : 'bg-border'}`} />}
                    <span className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 ${i <= current ? 'border-dark bg-dark text-white' : 'border-border bg-white text-text-muted'} ${i === current ? 'ring-4 ring-accent-15' : ''}`}>
                        <Icon size={17} aria-hidden />
                    </span>
                    <span className={`text-center text-[10px] font-bold uppercase tracking-wider sm:text-xs ${i <= current ? 'text-dark' : 'text-text-muted'}`}>{label}</span>
                </li>
            ))}
        </ol>
    );
}
