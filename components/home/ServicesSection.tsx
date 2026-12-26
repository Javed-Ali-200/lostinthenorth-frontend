import { CarCard, HotelCard, TourCard } from '@/components/shared/cards';
import SectionHeading from '@/components/ui/SectionHeading';
import type { Car, Hotel, Tour } from '@/types';

interface Props {
    tours: Tour[];
    hotels: Hotel[];
    cars: Car[];
}

function Section({ id, children, ...heading }: { id: string; children: React.ReactNode } & React.ComponentProps<typeof SectionHeading>) {
    return (
        <section className="section-padding" id={id}>
            <div className="container-max">
                <SectionHeading {...heading} />
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
            </div>
        </section>
    );
}

export default function ServicesSection({ tours, hotels, cars }: Props) {
    return (
        <>
            {tours.length > 0 && (
                <Section id="tours" tag="Adventures Await" title="Featured Expeditions" subtitle="Carefully crafted journeys through the most breathtaking landscapes of Northern Pakistan." href="/tours" cta="View All →">
                    {tours.map((tour) => <TourCard key={tour.id} tour={tour} />)}
                </Section>
            )}
            {hotels.length > 0 && (
                <Section id="hotels" tag="Rest in Comfort" title="Handpicked Hotels" subtitle="From mountain lodges to luxury resorts, find your perfect stay in Northern Pakistan." href="/hotels" cta="All Hotels →">
                    {hotels.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} />)}
                </Section>
            )}
            {cars.length > 0 && (
                <Section id="cars" tag="Travel Your Way" title="Rental Vehicles" subtitle="Reliable, comfortable vehicles for every terrain in the Northern highlands." href="/cars" cta="All Cars →">
                    {cars.map((car) => <CarCard key={car.id} car={car} />)}
                </Section>
            )}
        </>
    );
}
