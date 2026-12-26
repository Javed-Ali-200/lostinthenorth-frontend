import { Calendar, MapPin, Mountain, Users } from 'lucide-react';
import CustomTripForm from '@/components/custom-trip/CustomTripForm';
import PageHeader from '@/components/ui/PageHeader';
import { unsplash } from '@/lib/images';

export const metadata = {
    title: 'Plan a Custom Trip',
    description: 'Tell us about your dream journey through Northern Pakistan and we will build the itinerary.',
};

const INFO_CARDS = [
    { icon: MapPin, title: 'Any Destination', desc: 'Hunza, Skardu, Fairy Meadows, Naran – we cover every corner of the North.' },
    { icon: Calendar, title: 'Flexible Dates', desc: "Pick any dates that work for you. We'll plan around your schedule." },
    { icon: Users, title: 'Any Group Size', desc: 'Solo travellers, couples, families, or corporate groups – all welcome.' },
    { icon: Mountain, title: 'Custom Itinerary', desc: 'Fully personalised day-by-day plan curated by our local experts.' },
];

export default function CustomTripPage() {
    return (
        <>
            <PageHeader
                image={unsplash('photo-1501555088652-021faa106b9b', 2000)}
                eyebrow="Tailored for You"
                title="Plan Your Custom Trip"
                description="Tell us about your dream journey and we'll build the perfect itinerary — hotels, transport, and activities included."
            />
            <div className="section-padding bg-surface">
                <div className="container-max grid gap-8 lg:grid-cols-3">
                    <div className="lg:order-2 lg:col-span-2">
                        <CustomTripForm />
                    </div>
                    <ul className="grid content-start gap-4 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
                        {INFO_CARDS.map(({ icon: Icon, title, desc }) => (
                            <li key={title} className="flex gap-4 rounded-xl border border-border bg-white p-5">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-10"><Icon size={18} className="text-accent" aria-hidden /></span>
                                <div>
                                    <h2 className="font-sans text-sm font-semibold">{title}</h2>
                                    <p className="mt-0.5 text-xs leading-relaxed text-text-muted">{desc}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </>
    );
}
