import { CheckCircle, XCircle } from 'lucide-react';
import { toLines } from '@/lib/utils';
import type { ItineraryDay } from '@/types';

export function Highlights({ items }: { items: { label: string; sub: string }[] }) {
    return (
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {items.map(({ label, sub }) => (
                <li key={label} className="rounded-xl bg-surface-alt p-4 text-center">
                    <CheckCircle size={18} className="mx-auto mb-1.5 text-accent" aria-hidden />
                    <p className="text-sm font-semibold text-dark">{label}</p>
                    <p className="mt-0.5 text-xs text-text-muted">{sub}</p>
                </li>
            ))}
        </ul>
    );
}

function parseItinerary(raw?: string | null): ItineraryDay[] {
    try {
        const value: unknown = JSON.parse(raw ?? '[]');
        return Array.isArray(value) ? value.filter((d): d is ItineraryDay => Boolean(d?.title)) : [];
    } catch {
        return [];
    }
}

export function Itinerary({ raw }: { raw?: string | null }) {
    const days = parseItinerary(raw);
    if (!days.length) return <p className="text-sm text-text-muted">Ask our team for the day-by-day plan.</p>;
    return (
        <ol className="space-y-3">
            {days.map((day, i) => (
                <li key={i} className="flex gap-4 rounded-xl border border-border p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-dark text-sm font-bold text-white">
                        <span className="sr-only">Day </span>{day.day ?? i + 1}
                    </span>
                    <div>
                        <h3 className="font-semibold">{day.title}</h3>
                        <p className="mt-1 text-sm text-text-muted">{day.description}</p>
                    </div>
                </li>
            ))}
        </ol>
    );
}

export function Inclusions({ included, excluded }: { included: string[]; excluded: string[] }) {
    const columns = [
        { title: 'Included', items: toLines(included), icon: CheckCircle, tone: 'text-green-600' },
        { title: 'Not included', items: toLines(excluded), icon: XCircle, tone: 'text-red-500' },
    ].filter((c) => c.items.length);

    if (!columns.length) return <p className="text-sm text-text-muted">Ask our team what is included.</p>;
    return (
        <div className="grid gap-8 sm:grid-cols-2">
            {columns.map(({ title, items, icon: Icon, tone }) => (
                <div key={title}>
                    <h3 className="mb-3 font-semibold">{title}</h3>
                    <ul className="space-y-2.5">
                        {items.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                                <Icon size={15} className={`mt-0.5 shrink-0 ${tone}`} aria-hidden /> {item}
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

export function ChipList({ items, empty }: { items: string[]; empty: string }) {
    const lines = toLines(items);
    if (!lines.length) return <p className="text-sm text-text-muted">{empty}</p>;
    return (
        <ul className="flex flex-wrap gap-2">
            {lines.map((item, i) => (
                <li key={i} className="flex items-center gap-1.5 rounded-full border border-border bg-surface-alt px-3 py-1.5 text-sm">
                    <CheckCircle size={13} className="text-accent" aria-hidden /> {item}
                </li>
            ))}
        </ul>
    );
}
