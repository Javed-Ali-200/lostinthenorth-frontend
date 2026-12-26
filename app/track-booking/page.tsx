import TrackBookingClient from '@/components/bookings/TrackBookingClient';
import HelpSection from '@/components/bookings/HelpSection';
import PageHeader from '@/components/ui/PageHeader';
import { param, type SearchParams } from '@/lib/filters';
import { unsplash } from '@/lib/images';

export const metadata = {
    title: 'Track Booking',
    description: 'Check the status of your Lost in the North booking with your reference and email.',
};

export default async function TrackBookingPage({ searchParams }: { searchParams: SearchParams }) {
    const reference = param((await searchParams).ref);

    return (
        <div className="bg-surface pb-16">
            <PageHeader
                image={unsplash('photo-1464822759023-fed622ff2c3b', 2000)}
                eyebrow="Live Tracking"
                title="Track Your Booking"
                description="Retrieve your expedition details with your booking reference and email."
            />
            <div className="container-max px-4 sm:px-6">
                <TrackBookingClient initialReference={reference} />
                <HelpSection />
            </div>
        </div>
    );
}
