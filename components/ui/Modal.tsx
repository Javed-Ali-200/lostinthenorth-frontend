'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

interface Props {
    title: string;
    description?: string;
    onClose: () => void;
    children: React.ReactNode;
    size?: 'md' | 'lg';
}

/** Accessible dialog: focus is trapped and restored, Escape closes, the page behind cannot scroll. */
export default function Modal({ title, description, onClose, children, size = 'md' }: Props) {
    return (
        <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm animate-fade-in" />
                <Dialog.Content
                    {...(description ? {} : { 'aria-describedby': undefined })}
                    // A stray click outside must not throw away a half-filled form.
                    onInteractOutside={(e) => e.preventDefault()}
                    className={`fixed left-1/2 top-1/2 z-[81] flex max-h-[92vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-2xl bg-white shadow-xl ${
                        size === 'lg' ? 'max-w-3xl' : 'max-w-lg'
                    }`}
                >
                    <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
                        <div>
                            <Dialog.Title className="font-display text-xl font-bold">{title}</Dialog.Title>
                            {description && (
                                <Dialog.Description className="mt-0.5 line-clamp-1 text-xs text-text-muted">
                                    {description}
                                </Dialog.Description>
                            )}
                        </div>
                        <Dialog.Close className="rounded-full p-2 hover:bg-surface-alt" aria-label="Close">
                            <X size={20} />
                        </Dialog.Close>
                    </div>
                    <div className="overflow-y-auto p-6">{children}</div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
