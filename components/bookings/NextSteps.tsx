import type { BookingStatus } from '@/types';

type Step = { title: string; description: string };

const UPCOMING: Step[] = [
    { title: 'Check your gear', description: 'Pack warm layers and sturdy footwear. Mountain weather changes quickly.' },
    { title: 'Confirm your pick-up', description: 'Our team will share your meeting point and local contact before departure.' },
];

const STEPS: Record<BookingStatus, Step[]> = {
    PENDING: [
        { title: 'We review your request', description: 'A team member will contact you within 24 hours to confirm availability.' },
        { title: 'Arrange payment', description: 'No payment has been taken. Our team will explain the options.' },
    ],
    CONFIRMED: UPCOMING,
    PREPARING: UPCOMING,
    EXPEDITION_LIVE: [{ title: 'Stay in touch', description: 'Your guide is your first contact. Our team is also reachable by phone and WhatsApp.' }],
    COMPLETED: [{ title: 'Tell us how it went', description: 'Your feedback helps other travellers and our guides.' }],
    CANCELLED: [{ title: 'Plan again', description: 'Contact us if this cancellation was unexpected or you would like new dates.' }],
};

export default function NextSteps({ status }: { status: BookingStatus }) {
    return (
        <section className="rounded-2xl bg-dark p-6 shadow-lg sm:p-8">
            <h3 className="font-display mb-6 text-xl font-bold text-white">What&apos;s next for you?</h3>
            <ol className="space-y-5">
                {(STEPS[status] ?? UPCOMING).map((step, i) => (
                    <li key={step.title} className="flex gap-4">
                        <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 text-sm font-bold text-white">{i + 1}</span>
                        <div>
                            <h4 className="mb-1 font-bold text-white">{step.title}</h4>
                            <p className="text-sm leading-relaxed text-white/75">{step.description}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );
}
