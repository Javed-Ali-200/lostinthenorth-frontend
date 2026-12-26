'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import type { BookingSubject } from './BookingModal';

// The form and its libraries download on first use.
const BookingModal = dynamic(() => import('./BookingModal'), { ssr: false });

interface Props {
    subject: BookingSubject;
    children: React.ReactNode;
    disabled?: boolean;
    className?: string;
}

export default function BookButton({ subject, children, disabled, className = 'btn btn-primary btn-full' }: Props) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" disabled={disabled} onClick={() => setOpen(true)} className={className}>
                {children}
            </button>
            {open && <BookingModal {...subject} onClose={() => setOpen(false)} />}
        </>
    );
}
