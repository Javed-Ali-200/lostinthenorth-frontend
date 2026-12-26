import { Suspense } from 'react';
import { Map } from 'lucide-react';
import ListingFilters from '@/components/listing/ListingFilters';
import Results from '@/components/listing/Results';
import { TourCard } from '@/components/shared/cards';
import PageHeader from '@/components/ui/PageHeader';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { getTours } from '@/lib/data';
import { isDateInput } from '@/lib/date';
import { PRICE_SORTS, matchesText, param, sortByPrice, type SearchParams } from '@/lib/filters';
import { unsplash } from '@/lib/images';
import { formatDate } from '@/lib/utils';

export const metadata = {
    title: 'Tours',
    description: 'Discover handcrafted adventures through the most stunning landscapes of Northern Pakistan.',
};

const DURATIONS = [
    { value: '', label: 'Any duration', test: () => true },
    { value: 'short', label: '1–3 days', test: (d: number) => d <= 3 },
    { value: 'week', label: '4–7 days', test: (d: number) => d >= 4 && d <= 7 },
    { value: 'long', label: '8+ days', test: (d: number) => d >= 8 },
];

interface Filters { search: string; duration: string; sort: string; dates: Record<string, string> }

async function TourResults({ search, duration, sort, dates }: Filters) {
    const all = await getTours();
    const inRange = DURATIONS.find((d) => d.value === duration)?.test ?? (() => true);
    const tours = sortByPrice(
        all.filter((t) => matchesText(search, t.title, t.location, t.description) && inRange(t.duration)),
        sort,
        (t) => t.price,
    );
    const query = new URLSearchParams(Object.entries(dates).filter(([, v]) => v)).toString();

    return (
        <Results count={tours.length} total={all.length} noun="tours" icon={Map} clearHref="/tours">
            {tours.map((tour) => <TourCard key={tour.id} tour={tour} query={query && `?${query}`} />)}
        </Results>
    );
}

export default async function ToursPage({ searchParams }: { searchParams: SearchParams }) {
    const query = await searchParams;
    const search = param(query.search);
    const duration = param(query.duration);
    const sort = param(query.sort);
    const startDate = isDateInput(query.startDate) ? query.startDate : '';
    const endDate = isDateInput(query.endDate) ? query.endDate : '';

    return (
        <>
            <PageHeader
                image={unsplash('photo-1527668752968-14dc70a27c95', 2000)}
                eyebrow="Explore"
                title="Our Tours"
                description="Discover handcrafted adventures through the most stunning landscapes of Northern Pakistan."
            />
            <div className="container-max px-4 pb-16 lg:px-8">
                <ListingFilters
                    action="/tours"
                    search={search}
                    placeholder="Search by destination or tour name"
                    selects={[
                        { name: 'duration', label: 'Duration', value: duration, options: DURATIONS },
                        { name: 'sort', label: 'Sort by', value: sort, options: PRICE_SORTS },
                    ]}
                    hidden={{ startDate, endDate }}
                />
                <section className="pt-8" aria-label="Tour results">
                    {startDate && endDate && (
                        <p className="mb-4 rounded-xl bg-surface-alt px-4 py-3 text-sm">
                            Travel dates <strong>{formatDate(startDate)} – {formatDate(endDate)}</strong> will be filled in when you book.
                        </p>
                    )}
                    <Suspense key={`${search}|${duration}|${sort}`} fallback={<CardGridSkeleton />}>
                        <TourResults search={search} duration={duration} sort={sort} dates={{ startDate, endDate }} />
                    </Suspense>
                </section>
            </div>
        </>
    );
}
