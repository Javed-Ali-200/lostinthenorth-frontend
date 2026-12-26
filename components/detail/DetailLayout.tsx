import Link from 'next/link';
import { ArrowLeft, type LucideIcon } from 'lucide-react';
import ImageGallery from '@/components/shared/ImageGallery';
import ShareButton from '@/components/shared/ShareButton';
import WishlistButton from '@/components/shared/WishlistButton';

interface Props {
    backHref: string;
    backLabel: string;
    itemKey: string;
    title: string;
    images: string[];
    badges?: React.ReactNode;
    meta: { icon: LucideIcon; text: string }[];
    aside: React.ReactNode;
    children: React.ReactNode;
}

/** Shared frame of every detail page: gallery, title block, content column and booking sidebar. */
export default function DetailLayout({ backHref, backLabel, itemKey, title, images, badges, meta, aside, children }: Props) {
    return (
        <div className="container-max px-4 pb-16 pt-6 lg:px-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-semibold hover:text-accent">
                    <ArrowLeft size={16} aria-hidden /> {backLabel}
                </Link>
                <div className="flex gap-2">
                    <WishlistButton itemKey={itemKey} title={title} variant="labelled" />
                    <ShareButton title={title} />
                </div>
            </div>

            <ImageGallery images={images} title={title} />

            <div className="mt-8 grid gap-10 lg:grid-cols-3">
                <div className="min-w-0 lg:col-span-2">
                    {badges && <div className="mb-3 flex flex-wrap gap-2">{badges}</div>}
                    <h1 className="font-display mb-3 text-3xl font-bold md:text-4xl">{title}</h1>
                    <ul className="mb-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-text-muted">
                        {meta.map(({ icon: Icon, text }) => (
                            <li key={text} className="flex items-center gap-1.5">
                                <Icon size={15} className="text-accent" aria-hidden /> {text}
                            </li>
                        ))}
                    </ul>
                    {children}
                </div>
                <aside>
                    <div className="space-y-4 lg:sticky lg:top-24">{aside}</div>
                </aside>
            </div>
        </div>
    );
}
