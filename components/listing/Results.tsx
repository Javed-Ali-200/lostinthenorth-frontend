import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';

interface Props {
    count: number;
    total: number;
    noun: string;
    icon: LucideIcon;
    clearHref: string;
    columns?: string;
    children: React.ReactNode;
}

export default function Results({ count, total, noun, icon, clearHref, columns = 'sm:grid-cols-2 lg:grid-cols-3', children }: Props) {
    if (count === 0) {
        const filtered = total > 0;
        return (
            <EmptyState
                icon={icon}
                title={filtered ? `No ${noun} match your search` : `No ${noun} listed yet`}
                message={filtered ? 'Try different words or clear the filters.' : 'Check back soon, or tell us what you have in mind.'}
            >
                {filtered && <Link href={clearHref} className="btn btn-outline">Clear filters</Link>}
                <Link href="/custom-trip" className="btn btn-primary">Plan a custom trip</Link>
            </EmptyState>
        );
    }
    return (
        <>
            <p className="mb-6 text-sm text-text-muted" role="status">
                Showing <span className="font-semibold text-dark">{count}</span>
                {count !== total && ` of ${total}`} {noun}
            </p>
            <div className={`grid grid-cols-1 gap-6 ${columns}`}>{children}</div>
        </>
    );
}
