'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar, MapPin, Search } from 'lucide-react';
import SmartImage from '@/components/ui/SmartImage';
import { nextDay, toDateInput } from '@/lib/date';
import { unsplash } from '@/lib/images';

const SLIDES = [
    { image: unsplash('photo-1527668752968-14dc70a27c95', 2000), title: 'Last minute deals' },
    { image: unsplash('photo-1464822759023-fed622ff2c3b', 2000), title: 'Discover Hunza Valley' },
    { image: unsplash('photo-1501555088652-021faa106b9b', 2000), title: 'Unforgettable Journeys' },
];

const INTERVAL_MS = 6000;

export default function HeroSection() {
    const router = useRouter();
    const [current, setCurrent] = useState(0);
    // Later slides download only once they are about to be shown.
    const [loaded, setLoaded] = useState(1);
    const [paused, setPaused] = useState(false);
    const [search, setSearch] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const today = toDateInput();

    const goTo = (index: number) => {
        const next = (index + SLIDES.length) % SLIDES.length;
        setLoaded((count) => Math.max(count, next + 1));
        setCurrent(next);
    };

    useEffect(() => {
        if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const timer = setTimeout(() => {
            const next = (current + 1) % SLIDES.length;
            setLoaded((count) => Math.max(count, next + 1));
            setCurrent(next);
        }, INTERVAL_MS);
        return () => clearTimeout(timer);
    }, [current, paused]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (startDate) params.set('startDate', startDate);
        if (endDate) params.set('endDate', endDate);
        router.push(params.size ? `/tours?${params}` : '/tours');
    };

    const field = 'flex min-w-0 items-center gap-3 px-3 py-2';
    const input = 'w-full min-w-0 bg-transparent text-sm font-medium text-dark outline-none placeholder:text-text-muted';
    const label = 'block text-[10px] font-bold uppercase tracking-wider text-text-muted';
    const arrow = 'absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-dark shadow-lg transition hover:bg-white';

    return (
        <section className="container-max flex flex-col gap-4 px-3 py-4 md:px-4">
            <form onSubmit={submit} role="search" className="mx-auto grid w-full max-w-4xl grid-cols-2 rounded-2xl border border-border bg-white p-2 shadow-lg focus-within:border-border-strong md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-center md:rounded-full">
                <label className={`${field} col-span-2 border-b border-border md:col-span-1 md:border-b-0 md:border-r`}>
                    <MapPin size={20} className="shrink-0" aria-hidden />
                    <span className="w-full">
                        <span className={label}>Destination</span>
                        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Pakistan" className={input} />
                    </span>
                </label>
                <label className={`${field} md:border-r md:border-border`}>
                    <Calendar size={18} className="hidden shrink-0 sm:block" aria-hidden />
                    <span className="w-full">
                        <span className={label}>Start date</span>
                        <input type="date" min={today} value={startDate} onChange={(e) => { setStartDate(e.target.value); if (endDate && endDate <= e.target.value) setEndDate(''); }} className={input} />
                    </span>
                </label>
                <label className={field}>
                    <Calendar size={18} className="hidden shrink-0 sm:block" aria-hidden />
                    <span className="w-full">
                        <span className={label}>End date</span>
                        <input type="date" min={startDate ? nextDay(startDate) : today} value={endDate} onChange={(e) => setEndDate(e.target.value)} className={input} />
                    </span>
                </label>
                <button type="submit" className="btn btn-primary col-span-2 h-12 md:col-span-1">
                    Search <Search size={16} aria-hidden />
                </button>
            </form>

            <div
                className="relative h-[380px] overflow-hidden rounded-2xl bg-dark shadow-xl sm:h-[440px] lg:h-[clamp(440px,calc(100vh-250px),640px)]"
                role="region"
                aria-roledescription="carousel"
                aria-label="Featured trips"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
            >
                {SLIDES.slice(0, loaded).map((slide, i) => (
                    <div key={slide.image} aria-hidden={i !== current} className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100' : 'opacity-0'}`}>
                        <SmartImage src={slide.image} alt="" fill priority={i === 0} sizes="(min-width: 1280px) 1280px, 100vw" className="object-cover" />
                    </div>
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-8 left-6 right-6 sm:bottom-12 sm:left-20">
                    <h1 key={current} className="animate-slide-up mb-4 font-sans text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                        {SLIDES[current].title}
                    </h1>
                    <Link href="/tours" className="btn btn-primary">Explore trips</Link>
                </div>
                <button type="button" onClick={() => goTo(current - 1)} aria-label="Previous slide" className={`${arrow} left-3 hidden sm:flex`}><ArrowLeft size={18} /></button>
                <button type="button" onClick={() => goTo(current + 1)} aria-label="Next slide" className={`${arrow} right-3 hidden sm:flex`}><ArrowRight size={18} /></button>
                <div className="absolute bottom-2 right-4 z-10 flex">
                    {SLIDES.map((slide, i) => (
                        <button key={slide.image} type="button" onClick={() => goTo(i)} aria-label={`Show slide ${i + 1}`} aria-current={i === current} className="p-2">
                            <span className={`block h-2 rounded-full transition-all ${i === current ? 'w-6 bg-white' : 'w-2 bg-white/50'}`} />
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}
