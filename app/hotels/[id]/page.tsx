import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Mail, MapPin, Phone, Star } from 'lucide-react';
import BookButton from '@/components/booking/BookButton';
import { ChipList, Highlights } from '@/components/detail/content';
import DetailLayout from '@/components/detail/DetailLayout';
import PriceCard from '@/components/detail/PriceCard';
import Tabs from '@/components/shared/Tabs';
import { getHotel } from '@/lib/data';
import { galleryOf, primaryImage } from '@/lib/images';
import { pageMetadata } from '@/lib/seo';
import { formatPrice } from '@/lib/utils';

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const hotel = await getHotel((await params).id);
    return hotel ? pageMetadata(hotel.name, hotel.description, primaryImage(hotel)) : {};
}

export default async function HotelDetailPage({ params }: Props) {
    const hotel = await getHotel((await params).id);
    if (!hotel) notFound();

    const contacts = [
        { icon: MapPin, value: hotel.address, href: undefined },
        { icon: Phone, value: hotel.phone, href: `tel:${hotel.phone}` },
        { icon: Mail, value: hotel.email, href: `mailto:${hotel.email}` },
    ].filter((c) => c.value);

    return (
        <DetailLayout
            backHref="/hotels"
            backLabel="Back to hotels"
            itemKey={`hotel:${hotel.id}`}
            title={hotel.name}
            images={galleryOf(hotel)}
            badges={!hotel.available && <span className="badge badge-error">Unavailable</span>}
            meta={[
                { icon: MapPin, text: hotel.location },
                ...(hotel.rating > 0 ? [{ icon: Star, text: `${hotel.rating.toFixed(1)} / 5 rating` }] : []),
            ]}
            aside={
                <PriceCard
                    eyebrow="Starting from"
                    price={formatPrice(hotel.pricePerNight)}
                    unit="per night, per person"
                    rows={[{ label: 'Availability', value: hotel.available ? 'Available' : 'Unavailable' }]}
                    note="Free cancellation with 24 hrs notice"
                >
                    <BookButton
                        disabled={!hotel.available}
                        subject={{ serviceId: hotel.id, serviceType: 'HOTEL', serviceTitle: hotel.name, pricePerUnit: hotel.pricePerNight }}
                    >
                        Reserve a room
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
                                <p className="whitespace-pre-line leading-relaxed">{hotel.description}</p>
                                <Highlights
                                    items={[
                                        { label: 'Free cancellation', sub: '24 hrs notice' },
                                        { label: 'Quick confirmation', sub: 'Within 24 hours' },
                                        { label: '24/7 support', sub: 'Always here' },
                                    ]}
                                />
                            </>
                        ),
                    },
                    { label: 'Amenities', content: <ChipList items={hotel.amenities} empty="No amenities listed." /> },
                    { label: 'Room types', content: <ChipList items={hotel.roomTypes} empty="No room types listed." /> },
                    {
                        label: 'Contact',
                        content: contacts.length ? (
                            <ul className="space-y-3 rounded-2xl bg-surface-alt p-5 text-sm">
                                {contacts.map(({ icon: Icon, value, href }) => (
                                    <li key={value} className="flex items-center gap-2">
                                        <Icon size={14} className="shrink-0 text-accent" aria-hidden />
                                        {href ? <a href={href} className="hover:text-accent">{value}</a> : value}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-text-muted">Contact information not available.</p>
                        ),
                    },
                ]}
            />
        </DetailLayout>
    );
}
