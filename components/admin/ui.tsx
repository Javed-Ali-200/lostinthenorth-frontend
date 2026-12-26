import { Loader2 } from 'lucide-react';

export function PageTitle({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
    return (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
                <h1 className="font-display text-2xl font-bold">{title}</h1>
                {subtitle && <p className="text-sm text-text-muted">{subtitle}</p>}
            </div>
            {children}
        </div>
    );
}

export function Spinner() {
    return (
        <div role="status" aria-label="Loading" className="flex items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-accent" aria-hidden />
        </div>
    );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="mb-3 text-sm text-red-700">{message}</p>
            <button type="button" onClick={onRetry} className="btn btn-outline btn-sm">Try again</button>
        </div>
    );
}

export function TableCard({ headers, empty, isEmpty, children }: { headers: string[]; empty: string; isEmpty: boolean; children: React.ReactNode }) {
    return (
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="border-b border-border bg-surface-alt">
                        <tr>
                            {headers.map((h) => (
                                <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {isEmpty ? <tr><td colSpan={headers.length} className="py-12 text-center text-text-muted">{empty}</td></tr> : children}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export function Pill({ className, children }: { className: string; children: React.ReactNode }) {
    return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{children}</span>;
}
