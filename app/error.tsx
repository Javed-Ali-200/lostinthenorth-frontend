'use client';

import { useEffect } from 'react';
import { CloudOff } from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => { console.error(error); }, [error]);

    return (
        <div className="container-max px-4 py-16">
            <EmptyState icon={CloudOff} title="Something went wrong" message="We could not load this page. Please try again in a moment.">
                <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
            </EmptyState>
        </div>
    );
}
