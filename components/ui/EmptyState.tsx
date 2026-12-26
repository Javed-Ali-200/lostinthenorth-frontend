import type { LucideIcon } from 'lucide-react';

interface Props {
    icon: LucideIcon;
    title: string;
    message: string;
    children?: React.ReactNode;
}

export default function EmptyState({ icon: Icon, title, message, children }: Props) {
    return (
        <div className="rounded-2xl border border-dashed border-border-strong bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface-alt">
                <Icon size={28} className="text-text-muted" aria-hidden />
            </div>
            <h2 className="mb-1 text-lg font-semibold">{title}</h2>
            <p className="mx-auto mb-6 max-w-md text-sm text-text-muted">{message}</p>
            {children && <div className="flex flex-wrap justify-center gap-3">{children}</div>}
        </div>
    );
}
