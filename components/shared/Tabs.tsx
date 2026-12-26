'use client';

import { useId, useState, type KeyboardEvent } from 'react';

export interface Tab {
    label: string;
    content: React.ReactNode;
}

export default function Tabs({ tabs }: { tabs: Tab[] }) {
    const [active, setActive] = useState(0);
    const id = useId();

    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const next = (active + step + tabs.length) % tabs.length;
        setActive(next);
        e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
    };

    return (
        <div>
            <div role="tablist" onKeyDown={onKeyDown} className="mb-6 flex overflow-x-auto overflow-y-hidden border-b border-border">
                {tabs.map((tab, i) => (
                    <button
                        key={tab.label}
                        type="button"
                        role="tab"
                        id={`${id}-tab-${i}`}
                        aria-selected={i === active}
                        aria-controls={`${id}-panel-${i}`}
                        tabIndex={i === active ? 0 : -1}
                        onClick={() => setActive(i)}
                        className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                            i === active ? 'border-accent text-dark' : 'border-transparent text-text-muted hover:text-dark'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            {/* All panels stay in the HTML so search engines see the full content. */}
            {tabs.map((tab, i) => (
                <div
                    key={tab.label}
                    role="tabpanel"
                    id={`${id}-panel-${i}`}
                    aria-labelledby={`${id}-tab-${i}`}
                    hidden={i !== active}
                    className="animate-fade-in"
                >
                    {tab.content}
                </div>
            ))}
        </div>
    );
}
