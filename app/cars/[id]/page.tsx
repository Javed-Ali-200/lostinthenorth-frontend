import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Fuel, Phone, Settings, Shield, Snowflake, Users } from 'lucide-react';
import CarBookingPanel from '@/components/booking/CarBookingPanel';
import { ChipList } from '@/components/detail/content';
import DetailLayout from '@/components/detail/DetailLayout';
import PriceCard from '@/components/detail/PriceCard';
import { getCar } from '@/lib/data';
import { galleryOf, primaryImage } from '@/lib/images';
import { pageMetadata } from '@/lib/seo';
import { formatPrice } from '@/lib/utils';

interface Props { params: Promise<{ id: string }> }

const TRUST = [
    { icon: Shield, title: 'Zero-Deductible Cover', desc: 'Drive with complete peace of mind. Our premium insurance covers gravel, sand, and salt damage.' },
    { icon: Phone, title: '24/7 Roadside Assist', desc: 'No matter how deep into the wilderness you venture, our support teams are a call away.' },
    { icon: Snowflake, title: 'Winter Ready Gear', desc: 'Vehicles come fitted with winter tyres and emergency removal kits during winter months.' },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const car = await getCar((await params).id);
    if (!car) return {};
    return pageMetadata(car.name, `Rent the ${car.name}: ${car.type}, ${car.transmission}, ${car.fuelType}.`, primaryImage(car));
}

export default async function CarDetailPage({ params }: Props) {
    const car = await getCar((await params).id);
    if (!car) notFound();

    return (
        <DetailLayout
            backHref="/cars"
            backLabel="Back to fleet"
            itemKey={`car:${car.id}`}
            title={car.name}
            images={galleryOf(car)}
            badges={car.available ? <span className="badge badge-success">Available</span> : <span className="badge badge-error">Unavailable</span>}
            meta={[
                { icon: Users, text: `${car.seats} seats` },
                { icon: Settings, text: car.transmission },
                { icon: Fuel, text: car.fuelType },
            ]}
            aside={
                <PriceCard
                    eyebrow="Daily rate"
                    price={formatPrice(car.pricePerDay)}
                    unit="per day, before tax"
                    rows={[
                        { label: 'Type', value: car.type },
                        { label: 'Seats', value: String(car.seats) },
                        { label: 'Transmission', value: car.transmission },
                        { label: 'Fuel', value: car.fuelType },
                    ]}
                    note="Free cancellation up to 48 hrs before pickup"
                >
                    <a href="#book" className="btn btn-primary btn-full">Book this vehicle</a>
                </PriceCard>
            }
        >
            <div className="space-y-10">
                {car.features.length > 0 && (
                    <section>
                        <h2 className="font-display mb-3 text-xl font-bold">What&apos;s included</h2>
                        <ChipList items={car.features} empty="" />
                    </section>
                )}
                <CarBookingPanel carId={car.id} name={car.name} pricePerDay={car.pricePerDay} seats={car.seats} available={car.available} />
                <ul className="grid gap-6 sm:grid-cols-3">
                    {TRUST.map(({ icon: Icon, title, desc }) => (
                        <li key={title} className="text-center">
                            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent-10">
                                <Icon size={22} className="text-accent" aria-hidden />
                            </span>
                            <h3 className="mb-1 font-bold">{title}</h3>
                            <p className="text-sm leading-relaxed text-text-muted">{desc}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </DetailLayout>
    );
}
