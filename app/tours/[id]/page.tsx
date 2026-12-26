import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Clock, MapPin, Users } from 'lucide-react';
import BookButton from '@/components/booking/BookButton';
import { Highlights, Inclusions, Itinerary } from '@/components/detail/content';
import DetailLayout from '@/components/detail/DetailLayout';
import PriceCard from '@/components/detail/PriceCard';
import Tabs from '@/components/shared/Tabs';
import { getTour } from '@/lib/data';
import { isDateInput } from '@/lib/date';
import { galleryOf, primaryImage } from '@/lib/images';
import { pageMetadata } from '@/lib/seo';
import { formatPrice } from '@/lib/utils';

interface Props {
    params: Promise<{ id: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const tour = await getTour((await params).id);
    return tour ? pageMetadata(tour.title, tour.description, primaryImage(tour)) : {};
}

export default async function TourDetailPage({ params, searchParams }: Props) {
    const tour = await getTour((await params).id);
    if (!tour) notFound();
    const { startDate, endDate } = await searchParams;

    return (
        <DetailLayout
            backHref="/tours"
            backLabel="Back to tours"
            itemKey={`tour:${tour.id}`}
            title={tour.title}
            images={galleryOf(tour)}
            badges={
                <>
                    {tour.featured && <span className="badge badge-featured">Featured</span>}
                    {!tour.available && <span className="badge badge-error">Unavailable</span>}
                </>
            }
            meta={[
                { icon: MapPin, text: tour.location },
                { icon: Clock, text: `${tour.duration} days` },
                { icon: Users, text: `Max ${tour.maxGroupSize} people` },
            ]}
            aside={
                <PriceCard
                    eyebrow="Price per person"
                    price={formatPrice(tour.price)}
                    unit={`${tour.duration} day trip`}
                    rows={[
                        { label: 'Duration', value: `${tour.duration} days` },
                        { label: 'Group size', value: `Max ${tour.maxGroupSize}` },
                        { label: 'Availability', value: tour.available ? 'Available' : 'Unavailable' },
                    ]}
                    note="Free cancellation up to 48 hrs before"
                >
                    <BookButton
                        disabled={!tour.available}
                        subject={{
                            serviceId: tour.id,
                            serviceType: 'TOUR',
                            serviceTitle: tour.title,
                            pricePerUnit: tour.price,
                            maxPeople: tour.maxGroupSize,
                            durationDays: tour.duration,
                            initialDates: {
                                startDate: isDateInput(startDate) ? startDate : undefined,
                                endDate: isDateInput(endDate) ? endDate : undefined,
                            },
                        }}
                    >
                        Book this tour
                    </BookButton>
                </PriceCard>
            }
        >
            <Tabs
                tabs={[
                    {
                        label: 'Overview',
                        content: (
                            <>
                                <h2 className="font-display mb-3 text-xl font-bold">About this tour</h2>
                                <p className="whitespace-pre-line leading-relaxed">{tour.description}</p>
                                <Highlights
                                    items={[
                                        { label: 'Free cancellation', sub: 'Up to 48 hrs before' },
                                        { label: 'Quick confirmation', sub: 'Within 24 hours' },
                                        { label: 'Expert guides', sub: 'Local certified' },
                                    ]}
                                />
                            </>
                        ),
                    },
                    { label: 'Itinerary', content: <Itinerary raw={tour.itinerary} /> },
                    { label: "What's included", content: <Inclusions included={tour.included} excluded={tour.excluded} /> },
                ]}
            />
        </DetailLayout>
    );
}
