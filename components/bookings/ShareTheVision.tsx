import { Star } from 'lucide-react';
import { whatsappUrl } from '@/lib/site';

export default function ShareTheVision({ bookingNumber }: { bookingNumber: string }) {
    return (
        <section className="rounded-2xl border border-border bg-surface-alt p-6">
            <h3 className="font-display mb-2 text-xl font-bold">Share the Vision</h3>
            <p className="mb-4 text-sm leading-relaxed">Help fellow explorers find their way. Tell us about your booking experience so far.</p>
            <div className="mb-5 flex gap-1" aria-hidden>
                {Array.from({ length: 5 }, (_, i) => <Star key={i} size={16} className="fill-accent text-accent" />)}
            </div>
            <a href={whatsappUrl(`Hello, here is my review for booking ${bookingNumber}: `)} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-full">
                Write a review
            </a>
        </section>
    );
}
