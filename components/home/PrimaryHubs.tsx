import SmartImage from '@/components/ui/SmartImage';
import SectionHeading from '@/components/ui/SectionHeading';
import { MapPin } from 'lucide-react';
import Link from 'next/link';
import { matchesText } from '@/lib/filters';

const HUBS = [
    {
        name: 'Hunza Valley',
        query: 'Hunza',
        country: 'Gilgit-Baltistan',
        img: 'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=600&q=80',
    },
    {
        name: 'Skardu',
        query: 'Skardu',
        country: 'Gilgit-Baltistan',
        img: 'https://images.unsplash.com/photo-1570458436416-b8fcccfe883f?w=600&q=80',
    },
    {
        name: 'Naran Kaghan',
        query: 'Naran',
        country: 'Khyber Pakhtunkhwa',
        img: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=600&q=80',
    },
    {
        name: 'Fairy Meadows',
        query: 'Fairy Meadows',
        country: 'Diamer District',
        img: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80',
    },
];

const STAT_ROW = [
    { value: 'All Inclusive', label: 'Packages' },
    { value: 'All-Seasons', label: 'Availability' },
    { value: '24-Hr', label: 'Support' },
    { value: 'Travel Tips', label: 'Free Guide' },
];

interface Props {
    /** Searchable text of every bookable trip, used to count trips per hub. */
    trips: string[];
}

export default function PrimaryHubs({ trips }: Props) {
    return (
        <section className="section-padding" style={{ background: 'var(--color-surface-alt)' }}>
            <div className="container-max">
                <SectionHeading tag="Top Locations" title="Primary Hubs" href="/tours" cta="View All →" />

                {/* Hub cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                    {HUBS.map((hub) => {
                        const count = trips.filter((text) => matchesText(hub.query, text)).length;
                        return (
                        <Link
                            key={hub.name}
                            href={count ? `/tours?search=${encodeURIComponent(hub.query)}` : '/custom-trip'}
                            className="relative rounded-2xl overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                            style={{ height: 260 }}
                        >
                            <SmartImage
                                src={hub.img}
                                alt=""
                                fill
                                sizes="(min-width: 1024px) 320px, 50vw"
                                className="object-cover group-hover:scale-110 transition-transform duration-700"
                            />
                            {/* Gradient overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                            {/* Content */}
                            <div className="absolute bottom-0 inset-x-0 p-4">
                                <p className="font-display text-lg font-bold text-white leading-tight">{hub.name}</p>
                                <div className="flex items-center gap-1 mt-1">
                                    <MapPin size={11} className="text-[var(--color-accent)]" />
                                    <span className="text-xs text-white/70">{hub.country}</span>
                                </div>
                                <span className="inline-block mt-2 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-dark">
                                    {count ? `${count} ${count === 1 ? 'tour' : 'tours'}` : 'Plan a visit'}
                                </span>
                            </div>
                        </Link>
                        );
                    })}
                </div>

                {/* Bottom stat strip */}
                <div
                    className="rounded-2xl grid grid-cols-2 md:grid-cols-4 divide-x divide-white/10"
                    style={{ background: 'var(--gradient-dark)' }}
                >
                    {STAT_ROW.map(({ value, label }) => (
                        <div key={label} className="py-5 px-6 text-center">
                            <p className="font-display font-bold text-white text-base md:text-lg">{value}</p>
                            <p className="text-xs mt-0.5 text-[var(--color-accent)]">{label}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
