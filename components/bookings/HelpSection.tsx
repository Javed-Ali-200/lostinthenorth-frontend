import { Mail, MessageSquare, PhoneCall } from 'lucide-react';
import { SITE, mailtoUrl, whatsappUrl } from '@/lib/site';

const ITEMS = [
    { icon: MessageSquare, title: 'Live Chat', sub: 'On WhatsApp', href: whatsappUrl('Hello, I need help with my booking.') },
    { icon: Mail, title: 'Email Support', sub: 'Same day reply', href: mailtoUrl('Booking support') },
    { icon: PhoneCall, title: 'Emergency Line', sub: SITE.phone, href: SITE.phoneHref },
];

export default function HelpSection() {
    return (
        <section className="mt-12 flex flex-col items-center justify-between gap-6 rounded-2xl bg-surface-alt px-6 py-8 lg:flex-row">
            <div className="text-center lg:text-left">
                <h2 className="font-display mb-1 text-2xl font-bold">Need help?</h2>
                <p className="text-sm text-text-muted">Our expedition desk is available 24/7 for active travellers.</p>
            </div>
            <ul className="grid w-full gap-3 sm:grid-cols-3 lg:w-auto">
                {ITEMS.map(({ icon: Icon, title, sub, href }) => (
                    <li key={title}>
                        <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="card flex h-full items-center gap-3 px-4 py-4">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-10"><Icon size={18} className="text-accent" aria-hidden /></span>
                            <span>
                                <span className="block text-sm font-bold text-dark">{title}</span>
                                <span className="block text-xs text-text-muted">{sub}</span>
                            </span>
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
}
