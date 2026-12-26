import Link from 'next/link';
import { CheckCircle } from 'lucide-react';

interface Props {
    bookingNumber: string;
    emailSent: boolean;
    children?: React.ReactNode;
}

export default function BookingConfirmation({ bookingNumber, emailSent, children }: Props) {
    return (
        <div className="animate-scale-in py-6 text-center" role="status">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
                <CheckCircle size={34} className="text-green-600" aria-hidden />
            </div>
            <h3 className="font-display mb-2 text-2xl font-bold text-dark">Booking request received</h3>
            <p className="mb-2 text-sm text-text-body">Your booking reference:</p>
            <p className="mb-4 inline-block rounded-xl bg-primary-10 px-5 py-2.5 text-lg font-bold tracking-wider text-dark">
                {bookingNumber}
            </p>
            <p className="mx-auto mb-6 max-w-xs text-sm text-text-muted">
                {emailSent
                    ? 'We have emailed you the details. Our team will contact you within 24 hours.'
                    : 'Please note down your reference: the confirmation email could not be sent. Our team will contact you within 24 hours.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
                <Link href={`/track-booking?ref=${encodeURIComponent(bookingNumber)}`} className="btn btn-outline">
                    Track booking
                </Link>
                {children}
            </div>
        </div>
    );
}
