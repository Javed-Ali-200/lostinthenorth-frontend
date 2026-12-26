import Link from 'next/link';
import { Clock, MapPin, Star, Users } from 'lucide-react';
import SmartImage from '@/components/ui/SmartImage';
import WishlistButton from './WishlistButton';
import { formatPrice } from '@/lib/utils';

interface Props {
    href: string;
    itemKey: string;
    image: string;
    title: string;
    location?: string;
    description: string;
    price: number;
    priceUnit: 'person' | 'night' | 'day';
    cta: string;
    duration?: number;
    seats?: number;
    rating?: number;
    available?: boolean;
}

export default function ServiceCard({
    href, itemKey, image, title, location, description, price, priceUnit, cta, duration, seats, rating, available = true,
}: Props) {
    const chip = 'flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-gray-800 shadow-sm';

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover">
            <div className="relative h-56 shrink-0 overflow-hidden bg-surface-alt">
                <SmartImage
                    src={image}
                    alt={title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3 flex gap-2">
                    {rating ? (
                        <span className={chip}>
                            <Star size={12} className="fill-accent text-accent" aria-hidden />
                            <span className="sr-only">Rated </span>{rating.toFixed(1)}
                        </span>
                    ) : null}
                    {!available && <span className="badge bg-dark text-white">Unavailable</span>}
                </div>
                <div className="absolute right-3 top-3 z-10">
                    <WishlistButton itemKey={itemKey} title={title} />
                </div>
                <div className="absolute bottom-3 left-3 flex gap-2">
                    {duration ? <span className={chip}><Clock size={12} className="text-accent" aria-hidden />{duration} {duration === 1 ? 'day' : 'days'}</span> : null}
                    {seats ? <span className={chip}><Users size={12} className="text-accent" aria-hidden />{seats} seats</span> : null}
                </div>
            </div>

            <div className="flex flex-grow flex-col p-5">
                <h3 className="font-display mb-1.5 line-clamp-2 text-lg font-bold leading-tight transition-colors group-hover:text-accent">
                    {/* The stretched link makes the whole card clickable. */}
                    <Link href={href} className="after:absolute after:inset-0">{title}</Link>
                </h3>
                <p className="mb-3 flex items-center gap-1.5 text-xs font-medium text-text-muted">
                    <MapPin size={13} className="shrink-0 text-accent" aria-hidden />
                    {location || 'Northern Pakistan'}
                </p>
                <p className="mb-4 line-clamp-2 flex-grow text-sm leading-relaxed">{description}</p>
                <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                    {price > 0 ? (
                        <p>
                            <span className="font-display text-xl font-bold text-accent">{formatPrice(price)}</span>
                            <span className="ml-1 text-xs text-text-muted">/{priceUnit}</span>
                        </p>
                    ) : (
                        <p className="text-sm text-text-muted">Contact for price</p>
                    )}
                    <span aria-hidden className="btn btn-sm btn-primary shrink-0">{cta}</span>
                </div>
            </div>
        </article>
    );
}
