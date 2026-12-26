'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import SmartImage from '@/components/ui/SmartImage';

export default function ImageGallery({ images, title }: { images: string[]; title: string }) {
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);
    const count = images.length;

    if (count === 0) {
        return (
            <div className="relative h-72 overflow-hidden rounded-2xl">
                <SmartImage src={null} alt={`No photos of ${title} yet`} fill className="object-cover" />
            </div>
        );
    }

    const move = (step: number) => setIndex((i) => (i + step + count) % count);
    const show = (i: number) => { setIndex(i); setOpen(true); };
    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'ArrowRight') move(1);
        if (e.key === 'ArrowLeft') move(-1);
    };
    const thumbs = images.slice(1, 5);
    const arrow = 'absolute top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/30';

    return (
        <>
            <div className={`grid gap-2 ${count > 1 ? 'md:grid-cols-4 md:grid-rows-2' : ''}`}>
                <button
                    type="button"
                    onClick={() => show(0)}
                    aria-label={`View photos of ${title}`}
                    className={`group relative h-64 overflow-hidden rounded-2xl md:h-[420px] ${
                        count === 1 ? '' : thumbs.length > 1 ? 'md:col-span-2 md:row-span-2' : 'md:col-span-3 md:row-span-2'
                    }`}
                >
                    <SmartImage src={images[0]} alt={title} fill priority sizes="(min-width: 768px) 66vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    {count > 1 && (
                        <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white">
                            <Images size={14} aria-hidden /> {count} photos
                        </span>
                    )}
                </button>
                {thumbs.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 md:contents">
                        {thumbs.map((src, i) => (
                            <button
                                key={src}
                                type="button"
                                onClick={() => show(i + 1)}
                                aria-label={`View photo ${i + 2} of ${count}`}
                                className={`relative h-16 overflow-hidden rounded-xl md:h-auto ${
                                    thumbs.length === 1 ? 'md:row-span-2' : thumbs.length === 2 ? 'md:col-span-2' : thumbs.length === 3 && i === 2 ? 'md:col-span-2' : ''
                                }`}
                            >
                                <SmartImage src={src} alt="" fill sizes="(min-width: 768px) 25vw, 25vw" className="object-cover transition-opacity hover:opacity-90" />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <Dialog.Root open={open} onOpenChange={setOpen}>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 z-[100] bg-black/95" />
                    <Dialog.Content aria-describedby={undefined} onKeyDown={onKeyDown} className="fixed inset-0 z-[101] flex items-center justify-center p-4">
                        <Dialog.Title className="sr-only">{title} photos</Dialog.Title>
                        <div className="relative h-[80vh] w-full max-w-5xl">
                            <SmartImage src={images[index]} alt={`${title}, photo ${index + 1} of ${count}`} fill sizes="100vw" className="object-contain" />
                        </div>
                        <Dialog.Close aria-label="Close photos" className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/30">
                            <X size={22} />
                        </Dialog.Close>
                        {count > 1 && (
                            <>
                                <button type="button" onClick={() => move(-1)} aria-label="Previous photo" className={`${arrow} left-3`}>
                                    <ChevronLeft size={24} />
                                </button>
                                <button type="button" onClick={() => move(1)} aria-label="Next photo" className={`${arrow} right-3`}>
                                    <ChevronRight size={24} />
                                </button>
                                <p className="absolute bottom-4 text-sm text-white/80" aria-live="polite">{index + 1} / {count}</p>
                            </>
                        )}
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </>
    );
}
