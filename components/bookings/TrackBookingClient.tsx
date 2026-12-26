'use client';

import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import AdventureAddOns from './AdventureAddOns';
import BookingProgress from './BookingProgress';
import BookingSummary from './BookingSummary';
import NextSteps from './NextSteps';
import ShareTheVision from './ShareTheVision';
import TrackingForm from './TrackingForm';
import { bookingApi } from '@/services/api';
import { getErrorMessage } from '@/services/errors';
import type { Booking } from '@/types';

export default function TrackBookingClient({ initialReference }: { initialReference: string }) {
    const [booking, setBooking] = useState<Booking | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleTrack = async (reference: string, email: string) => {
        setIsLoading(true);
        setError('');
        try {
            setBooking((await bookingApi.track(reference, email)).data.data);
            toast.success('Booking found');
        } catch (err) {
            setError(getErrorMessage(err, 'Could not look up your booking. Please try again.'));
        } finally {
            setIsLoading(false);
        }
    };

    if (!booking) {
        return <TrackingForm onTrack={handleTrack} isLoading={isLoading} error={error} initialReference={initialReference} />;
    }

    return (
        <div className="animate-fade-in pt-10">
            <div className="mb-8 text-center">
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-text-muted">Booking reference</p>
                <h2 className="font-display text-2xl font-bold">{booking.bookingNumber}</h2>
            </div>

            <BookingProgress status={booking.status} />

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <BookingSummary booking={booking} />
                    <NextSteps status={booking.status} />
                </div>
                <div className="space-y-6">
                    <AdventureAddOns addOns={booking.addOns} />
                    <ShareTheVision bookingNumber={booking.bookingNumber} />
                </div>
            </div>

            <div className="mt-8 flex justify-center">
                <button type="button" onClick={() => setBooking(null)} className="btn btn-outline">
                    <ArrowLeft size={16} aria-hidden /> Track another booking
                </button>
            </div>
        </div>
    );
}
