import { Car as CarIcon } from 'lucide-react';
import ListingFilters from '@/components/listing/ListingFilters';
import Results from '@/components/listing/Results';
import { CarCard } from '@/components/shared/cards';
import PageHeader from '@/components/ui/PageHeader';
import { getCars } from '@/lib/data';
import { PRICE_SORTS, matchesText, param, sortByPrice, type SearchParams } from '@/lib/filters';
import { unsplash } from '@/lib/images';

export const metadata = {
    title: 'Car Rentals',
    description: 'Reliable vehicles for mountain terrain — from 4x4 SUVs to comfortable sedans.',
};

export default async function CarsPage({ searchParams }: { searchParams: SearchParams }) {
    const query = await searchParams;
    const search = param(query.search);
    const type = param(query.type);
    const sort = param(query.sort);

    const all = await getCars();
    const types = [...new Set(all.map((c) => c.type))].sort();
    const cars = sortByPrice(
        all.filter((c) => (!type || c.type === type) && matchesText(search, c.name, c.type, c.transmission, c.fuelType, c.features)),
        sort,
        (c) => c.pricePerDay,
    );

    return (
        <>
            <PageHeader
                image={unsplash('photo-1559416523-140ddc3d238c', 2000)}
                eyebrow="Transportation"
                title="Car Rentals"
                description="Reliable vehicles for mountain terrain — from 4x4 SUVs to comfortable sedans."
            />
            <div className="container-max px-4 pb-16 lg:px-8">
                <ListingFilters
                    action="/cars"
                    search={search}
                    placeholder="Search by model or feature"
                    selects={[
                        { name: 'type', label: 'Vehicle type', value: type, options: [{ value: '', label: 'All types' }, ...types.map((t) => ({ value: t, label: t }))] },
                        { name: 'sort', label: 'Sort by', value: sort, options: PRICE_SORTS },
                    ]}
                />
                <section className="pt-8" aria-label="Vehicle results">
                    <Results count={cars.length} total={all.length} noun="vehicles" icon={CarIcon} clearHref="/cars">
                        {cars.map((car) => <CarCard key={car.id} car={car} />)}
                    </Results>
                </section>
            </div>
        </>
    );
}
