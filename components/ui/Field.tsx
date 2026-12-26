'use client';

import { cloneElement, useId, type ReactElement } from 'react';

interface Props {
    label: string;
    error?: string;
    hint?: string;
    required?: boolean;
    className?: string;
    /** A single form control; it receives the id and ARIA wiring. */
    children: ReactElement<{ id?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }>;
}

export default function Field({ label, error, hint, required, className = '', children }: Props) {
    const id = useId();
    const noteId = `${id}-note`;
    return (
        <div className={className}>
            <label htmlFor={id} className="input-label">
                {label}
                {required && <span aria-hidden className="text-accent"> *</span>}
            </label>
            {cloneElement(children, {
                id,
                'aria-invalid': error ? true : undefined,
                'aria-describedby': error || hint ? noteId : undefined,
            })}
            {error ? (
                <p id={noteId} role="alert" className="input-error">{error}</p>
            ) : hint ? (
                <p id={noteId} className="mt-1 text-xs text-text-muted">{hint}</p>
            ) : null}
        </div>
    );
}
