import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, MapPin, Mountain, Star, Users } from 'lucide-react';
import BookButton from '@/components/booking/BookButton';
import { Inclusions, Itinerary } from '@/components/detail/content';
import DetailLayout from '@/components/detail/DetailLayout';
import PriceCard from '@/components/detail/PriceCard';
import Tabs from '@/components/shared/Tabs';
import { getTrekking } from '@/lib/data';
import { galleryOf, primaryImage } from '@/lib/images';
import { pageMetadata } from '@/lib/seo';
import { whatsappUrl } from '@/lib/site';
import { formatPrice, toLines } from '@/lib/utils';

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const trek = await getTrekking((await params).id);
    return trek ? pageMetadata(trek.title, trek.description, primaryImage(trek)) : {};
}

export default async function TrekkingDetailPage({ params }: Props) {
    const trek = await getTrekking((await params).id);
    if (!trek) notFound();
    const highlights = toLines(trek.highlights);
    const tags = toLines(trek.locationTags);

    return (
        <DetailLayout
            backHref="/trekking"
            backLabel="Back to all trekkings"
            itemKey={`trekking:${trek.id}`}
            title={trek.title}
            images={galleryOf(trek)}
            badges={
                <>
                    <span className="badge bg-dark text-white">{trek.difficulty}</span>
                    {trek.featured && <span className="badge badge-featured">Featured</span>}
                    {!trek.available && <span className="badge badge-error">Sold out</span>}
                </>
            }
            meta={[
                { icon: MapPin, text: trek.location },
                { icon: Calendar, text: `${trek.duration} day expedition` },
                { icon: Users, text: `Max ${trek.maxGroupSize} people` },
                { icon: Star, text: `${trek.rating} (${trek.reviewsCount} reviews)` },
            ]}
            aside={
                <>
                    <PriceCard
                        eyebrow="Starting from"
                        price={formatPrice(trek.price)}
                        unit="per person, all taxes included"
                        rows={[
                            { label: 'Duration', value: `${trek.duration} days` },
                            { label: 'Difficulty', value: trek.difficulty },
                            { label: 'Group size', value: `Max ${trek.maxGroupSize}` },
                        ]}
                        note="Payment is arranged after your briefing"
                    >
                        <BookButton
                            disabled={!trek.available}
                            subject={{
                                serviceId: trek.id,
                                serviceType: 'TREKKING',
                                serviceTitle: trek.title,
                                pricePerUnit: trek.price,
                                maxPeople: trek.maxGroupSize,
                                durationDays: trek.duration,
                            }}
                        >
                            {trek.available ? 'Reserve your spot' : 'Sold out'}
                        </BookButton>
                        <a
                            href={whatsappUrl(`Hello, please send me the brochure for "${trek.title}".`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline btn-full mt-3"
                        >
                            Request brochure on WhatsApp
                        </a>
                    </PriceCard>
                    {tags.length > 0 && (
                        <div className="rounded-2xl border border-border p-5">
                            <h2 className="mb-3 text-sm font-bold">Related locations</h2>
                            <ul className="flex flex-wrap gap-2">
                                {tags.map((tag) => (
                                    <li key={tag}>
                                        <Link href={`/trekking?tag=${encodeURIComponent(tag)}`} className="inline-block rounded-lg bg-surface-alt px-3 py-1 text-xs font-medium hover:bg-dark hover:text-white">
                                            #{tag}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </>
            }
        >
            <Tabs
                tabs={[
                    {
                        label: 'Overview',
                        content: (
                            <>
                                <h2 className="font-display mb-3 text-xl font-bold">Expedition overview</h2>
                                <p className="whitespace-pre-line leading-relaxed">{trek.description}</p>
                                {highlights.length > 0 && (
                                    <div className="mt-8 rounded-2xl bg-dark p-6">
                                        <h2 className="font-display mb-4 flex items-center gap-2 text-xl font-bold text-white">
                                            <Mountain size={22} className="text-accent" aria-hidden /> Highlights
                                        </h2>
                                        <ul className="space-y-3">
                                            {highlights.map((h, i) => (
                                                <li key={i} className="flex gap-3 text-sm leading-relaxed text-white/90">
                                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> {h}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </>
                        ),
                    },
                    { label: 'Itinerary', content: <Itinerary raw={trek.itinerary} /> },
                    { label: "What's included", content: <Inclusions included={trek.included} excluded={trek.excluded} /> },
                ]}
            />
        </DetailLayout>
    );
}
