import Link from 'next/link';
import { ArrowRight, Calendar, Gauge, Star, Users } from 'lucide-react';
import BookButton from '@/components/booking/BookButton';
import SmartImage from '@/components/ui/SmartImage';
import WishlistButton from '@/components/shared/WishlistButton';
import { primaryImage } from '@/lib/images';
import { formatPrice } from '@/lib/utils';
import type { Trekking } from '@/types';

const POPULAR_REVIEWS = 60;

export default function TrekkingCard({ trek }: { trek: Trekking }) {
    const badge = !trek.available ? 'Sold out' : trek.featured ? 'Featured' : trek.reviewsCount > POPULAR_REVIEWS ? 'Popular' : null;
    const facts = [
        { icon: Calendar, text: `${trek.duration} days` },
        { icon: Users, text: `Up to ${trek.maxGroupSize} people` },
        { icon: Gauge, text: trek.difficulty },
        { icon: Star, text: `${trek.rating} (${trek.reviewsCount})` },
    ];

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover">
            <div className="relative h-56 overflow-hidden bg-surface-alt">
                <SmartImage src={primaryImage(trek)} alt={trek.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                {badge && <span className="badge absolute left-3 top-3 bg-dark text-white">{badge}</span>}
                <div className="absolute right-3 top-3">
                    <WishlistButton itemKey={`trekking:${trek.id}`} title={trek.title} />
                </div>
                <p className="absolute bottom-3 right-3 rounded-full bg-accent px-3 py-1 text-sm font-bold text-white shadow-lg">{formatPrice(trek.price)}</p>
            </div>

            <div className="flex flex-grow flex-col p-5">
                <h3 className="font-display mb-4 line-clamp-2 min-h-[3.5rem] text-xl font-bold">
                    <Link href={`/trekking/${trek.id}`} className="hover:text-accent">{trek.title}</Link>
                </h3>
                <ul className="mb-5 grid grid-cols-2 gap-3 text-xs text-text-muted">
                    {facts.map(({ icon: Icon, text }) => (
                        <li key={text} className="flex items-center gap-2"><Icon size={14} className="shrink-0 text-accent" aria-hidden /> {text}</li>
                    ))}
                </ul>
                <div className="mt-auto grid grid-cols-2 gap-2 border-t border-border pt-4">
                    <Link href={`/trekking/${trek.id}`} className="btn btn-primary !px-3">
                        Details <ArrowRight size={14} aria-hidden />
                    </Link>
                    <BookButton
                        disabled={!trek.available}
                        className="btn btn-outline !px-3"
                        subject={{ serviceId: trek.id, serviceType: 'TREKKING', serviceTitle: trek.title, pricePerUnit: trek.price, maxPeople: trek.maxGroupSize, durationDays: trek.duration }}
                    >
                        Quick book
                    </BookButton>
                </div>
            </div>
        </article>
    );
}
