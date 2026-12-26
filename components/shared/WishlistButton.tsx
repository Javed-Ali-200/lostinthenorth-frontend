'use client';

import { Heart } from 'lucide-react';
import { toggleSaved, useSaved } from '@/hooks/useSaved';

interface Props {
    itemKey: string;
    title: string;
    /** `icon` sits on card imagery; `labelled` is a text button. */
    variant?: 'icon' | 'labelled';
}

export default function WishlistButton({ itemKey, title, variant = 'icon' }: Props) {
    const saved = useSaved(itemKey);
    const label = saved ? `Remove ${title} from saved` : `Save ${title}`;
    const heart = <Heart size={15} className={saved ? 'fill-accent text-accent' : ''} aria-hidden />;

    return (
        <button
            type="button"
            onClick={() => toggleSaved(itemKey)}
            aria-pressed={saved}
            aria-label={label}
            className={
                variant === 'icon'
                    ? 'flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-gray-600 shadow-md transition hover:bg-white'
                    : 'btn btn-sm border border-border bg-white text-text-body hover:border-accent hover:text-accent'
            }
        >
            {heart}
            {variant === 'labelled' && (saved ? 'Saved' : 'Save')}
        </button>
    );
}
