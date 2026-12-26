import { Suspense } from 'react';
import Link from 'next/link';
import { Award, Check, MapPin, Mountain, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import ListingFilters from '@/components/listing/ListingFilters';
import Results from '@/components/listing/Results';
import TrekkingCard from '@/components/trekking/TrekkingCard';
import PageHeader from '@/components/ui/PageHeader';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { getTrekkings } from '@/lib/data';
import { PRICE_SORTS, matchesText, param, sortByPrice, type SearchParams } from '@/lib/filters';
import { unsplash } from '@/lib/images';
import { toLines } from '@/lib/utils';

export const metadata = {
    title: 'Trekking Expeditions',
    description: "Trekking expeditions through Pakistan's Karakoram, Himalayas and Hindukush.",
};

const DIFFICULTIES = ['Easy', 'Moderate', 'Challenging', 'Extreme'];

const LOCATION_TAGS = ['Karakoram', 'Himalayas', 'Hindukush', 'Baltistan', 'Gilgit', 'Chitral', 'Skardu', 'Nagar'];

const HIGHLIGHTS = [
    { title: 'K2 Base Camp & Concordia', desc: 'Trek to the base of the world\'s second-highest mountain, surrounded by a breathtaking amphitheater of 8,000-meter peaks at Concordia.' },
    { title: 'Nanga Parbat Circuits', desc: 'Experience the majestic \'Killer Mountain\' from its formidable Rupal Face, the serene Fairy Meadows, or via the challenging Mazeno Pass.' },
    { title: 'Snow Lake & Glacial Traverse', desc: 'Undertake one of the longest continuous glacier traverses outside the polar regions, reaching the vast glacial basin of Snow Lake.' },
    { title: 'Hindukush Exploration', desc: 'Discover the less-traveled Chitral region, with treks to Tirich Mir Base Camp and over high passes, engaging with unique Kalasha and Wakhi cultures.' },
];

const INCLUSIONS = [
    'Assistance upon arrival/departure.',
    'Briefing/Debriefing at Tourism Department.',
    'Hotel accommodation with full board meals.',
    'All meals during trek as per itinerary.',
    'Porterage of 16 kg per person.',
    'Road transfers between airport/hotel and within city as per itinerary.',
    'Sleeping tents, mattresses, mess, kitchen and toilet tent with tables/field stools and camping ground fees.',
    'Kitchen equipment, crockery, cutlery, fuel and related community gear.',
    'Wages of English speaking guide, sardar, cook and assistant (s).',
    'Insurance of our field staff and low altitude porters (except helicopter rescue).',
    'Porterage at airports, hotels, toll taxes and parking fee etc.',
];

const STATS = [
    { label: 'Success Rate', value: '98%', icon: TrendingUp },
    { label: 'Happy Travelers', value: '1,200+', icon: Users },
    { label: 'Years Experience', value: '30+', icon: Award },
    { label: 'Expert Guides', value: '25+', icon: ShieldCheck },
];

interface Filters { search: string; tag: string; difficulty: string; sort: string }

async function TrekResults({ search, tag, difficulty, sort }: Filters) {
    const all = await getTrekkings();
    const wanted = tag.toLowerCase();
    const treks = sortByPrice(
        all.filter(
            (t) =>
                (!difficulty || t.difficulty === difficulty) &&
                (!wanted || toLines(t.locationTags).some((x) => x.toLowerCase().includes(wanted))) &&
                matchesText(search, t.title, t.location, t.description, t.locationTags),
        ),
        sort,
        (t) => t.price,
    );
    return (
        <Results count={treks.length} total={all.length} noun="expeditions" icon={Mountain} clearHref="/trekking" columns="md:grid-cols-2">
            {treks.map((trek) => <TrekkingCard key={trek.id} trek={trek} />)}
        </Results>
    );
}

export default async function TrekkingPage({ searchParams }: { searchParams: SearchParams }) {
    const query = await searchParams;
    const search = param(query.search);
    const tag = param(query.tag);
    const difficulty = param(query.difficulty);
    const sort = param(query.sort);

    return (
        <>
            <PageHeader
                image={unsplash('photo-1464822759023-fed622ff2c3b', 2000)}
                eyebrow="Active expeditions"
                title={<>Trekking Expeditions <span className="text-accent">in Pakistan</span></>}
                description="Embark on an epic adventure through Pakistan's legendary mountain ranges: the Karakoram, Himalayas, and Hindukush."
            >
                <ul className="mt-5 flex flex-wrap gap-2 pb-4">
                    {LOCATION_TAGS.map((name) => (
                        <li key={name}>
                            <Link
                                href={name === tag ? '/trekking' : `/trekking?tag=${name}`}
                                aria-current={name === tag ? 'true' : undefined}
                                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${name === tag ? 'bg-accent text-white' : 'bg-white/95 text-dark hover:bg-white'}`}
                            >
                                <MapPin size={12} aria-hidden /> {name}
                            </Link>
                        </li>
                    ))}
                </ul>
            </PageHeader>

            <div className="container-max px-4 pb-16 lg:px-8">
                <ListingFilters
                    action="/trekking"
                    search={search}
                    placeholder="Search by trek name"
                    selects={[
                        { name: 'difficulty', label: 'Difficulty', value: difficulty, options: [{ value: '', label: 'Any difficulty' }, ...DIFFICULTIES.map((d) => ({ value: d, label: d }))] },
                        { name: 'sort', label: 'Sort by', value: sort, options: PRICE_SORTS },
                    ]}
                    hidden={{ tag }}
                />

                <div className="flex flex-col gap-10 pt-8 lg:flex-row">
                    <section className="lg:w-2/3">
                        <h2 className="font-display mb-4 text-2xl font-bold">
                            Available Trekkings{tag && <span className="text-accent"> in {tag}</span>}
                        </h2>
                        <Suspense key={`${search}|${tag}|${difficulty}|${sort}`} fallback={<CardGridSkeleton count={4} columns="md:grid-cols-2" />}>
                            <TrekResults search={search} tag={tag} difficulty={difficulty} sort={sort} />
                        </Suspense>
                    </section>

                    <aside className="space-y-6 lg:w-1/3">
                        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
                            <h2 className="font-display mb-5 flex items-center gap-3 text-xl font-bold">
                                <Award className="text-accent" aria-hidden /> Trek Highlights
                            </h2>
                            <ul className="space-y-5">
                                {HIGHLIGHTS.map((h) => (
                                    <li key={h.title} className="flex gap-3">
                                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-dark" />
                                        <div>
                                            <h3 className="mb-1 text-sm font-bold">{h.title}</h3>
                                            <p className="text-xs leading-relaxed">{h.desc}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <details className="rounded-2xl border border-border bg-white p-6 shadow-card">
                            <summary className="font-display text-xl font-bold">What our treks include</summary>
                            <ul className="mt-4 space-y-3">
                                {INCLUSIONS.map((item) => (
                                    <li key={item} className="flex gap-3 text-xs leading-relaxed">
                                        <Check className="mt-0.5 shrink-0 text-accent" size={14} aria-hidden /> {item}
                                    </li>
                                ))}
                            </ul>
                        </details>

                        <div className="rounded-2xl bg-dark p-6 text-white">
                            <h2 className="font-display mb-5 text-xl font-bold text-white">Quick Stats</h2>
                            <dl className="space-y-4">
                                {STATS.map(({ label, value, icon: Icon }) => (
                                    <div key={label} className="flex items-center justify-between">
                                        <dt className="flex items-center gap-3 text-sm text-white/90">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10"><Icon size={20} aria-hidden /></span>
                                            {label}
                                        </dt>
                                        <dd className="text-xl font-bold">{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
}
