import { Suspense } from 'react';
import { Hotel as HotelIcon } from 'lucide-react';
import ListingFilters from '@/components/listing/ListingFilters';
import Results from '@/components/listing/Results';
import { HotelCard } from '@/components/shared/cards';
import PageHeader from '@/components/ui/PageHeader';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { getHotels } from '@/lib/data';
import { PRICE_SORTS, matchesText, param, sortByPrice, type SearchParams } from '@/lib/filters';
import { unsplash } from '@/lib/images';

export const metadata = {
    title: 'Hotels',
    description: 'Carefully selected hotels and guesthouses in the most beautiful locations of Northern Pakistan.',
};

async function HotelResults({ search, sort }: { search: string; sort: string }) {
    const all = await getHotels();
    const hotels = sortByPrice(
        all.filter((h) => matchesText(search, h.name, h.location, h.amenities)),
        sort,
        (h) => h.pricePerNight,
    );
    return (
        <Results count={hotels.length} total={all.length} noun="hotels" icon={HotelIcon} clearHref="/hotels">
            {hotels.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} />)}
        </Results>
    );
}

export default async function HotelsPage({ searchParams }: { searchParams: SearchParams }) {
    const query = await searchParams;
    const search = param(query.search);
    const sort = param(query.sort);

    return (
        <>
            <PageHeader
                image={unsplash('photo-1566073771259-6a8506099945', 2000)}
                eyebrow="Accommodation"
                title="Our Hotels"
                description="Carefully selected hotels and guesthouses in the most beautiful locations of the North."
            />
            <div className="container-max px-4 pb-16 lg:px-8">
                <ListingFilters
                    action="/hotels"
                    search={search}
                    placeholder="Search by hotel, place or amenity"
                    selects={[{ name: 'sort', label: 'Sort by', value: sort, options: PRICE_SORTS }]}
                />
                <section className="pt-8" aria-label="Hotel results">
                    <Suspense key={`${search}|${sort}`} fallback={<CardGridSkeleton />}>
                        <HotelResults search={search} sort={sort} />
                    </Suspense>
                </section>
            </div>
        </>
    );
}
