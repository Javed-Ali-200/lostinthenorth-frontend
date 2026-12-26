'use client';

import { useSyncExternalStore } from 'react';

// Saved items live in this browser only; there are no visitor accounts.
const STORAGE_KEY = 'litn_saved';
const EVENT = 'litn-saved-change';

function read(): string[] {
    try {
        const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
        return Array.isArray(value) ? (value as string[]) : [];
    } catch {
        return [];
    }
}

function subscribe(onChange: () => void) {
    window.addEventListener(EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
        window.removeEventListener(EVENT, onChange);
        window.removeEventListener('storage', onChange);
    };
}

export const useSaved = (key: string) =>
    useSyncExternalStore(subscribe, () => read().includes(key), () => false);

export function toggleSaved(key: string) {
    const items = read();
    const next = items.includes(key) ? items.filter((k) => k !== key) : [...items, key];
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch { /* storage full or blocked */ }
    window.dispatchEvent(new Event(EVENT));
}
