'use client';

import { Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ShareButton({ title }: { title: string }) {
    const share = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) await navigator.share({ title, url });
            else {
                await navigator.clipboard.writeText(url);
                toast.success('Link copied');
            }
        } catch (error) {
            if ((error as Error).name !== 'AbortError') toast.error('Could not share this page');
        }
    };

    return (
        <button type="button" onClick={share} className="btn btn-sm border border-border bg-white text-text-body hover:border-border-strong">
            <Share2 size={15} aria-hidden /> Share
        </button>
    );
}
