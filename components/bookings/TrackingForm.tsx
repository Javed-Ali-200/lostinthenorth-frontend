'use client';

import { useState } from 'react';
import { Loader2, Search } from 'lucide-react';

interface Props {
    onTrack: (reference: string, email: string) => void;
    isLoading: boolean;
    error: string;
    initialReference: string;
}

export default function TrackingForm({ onTrack, isLoading, error, initialReference }: Props) {
    const [reference, setReference] = useState(initialReference);
    const [email, setEmail] = useState('');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        onTrack(reference.trim(), email.trim());
    };

    return (
        <div className="relative z-10 mx-auto -mt-8 w-full max-w-2xl rounded-2xl border border-border bg-white p-6 shadow-xl sm:p-8">
            <p className="mb-6 text-center text-sm text-text-muted">Both values are in your confirmation email.</p>
            <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
                <label>
                    <span className="input-label">Booking reference</span>
                    <input type="text" required placeholder="e.g. LIN-2026-0001" value={reference} onChange={(e) => setReference(e.target.value)} className="input uppercase placeholder:normal-case" />
                </label>
                <label>
                    <span className="input-label">Email address</span>
                    <input type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
                </label>
                {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 md:col-span-2">{error}</p>}
                <button type="submit" disabled={isLoading} className="btn btn-primary btn-full md:col-span-2">
                    {isLoading ? <><Loader2 size={16} className="animate-spin" aria-hidden /> Searching…</> : <><Search size={16} aria-hidden /> Track my booking</>}
                </button>
            </form>
        </div>
    );
}
