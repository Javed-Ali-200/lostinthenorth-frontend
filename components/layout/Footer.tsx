import Link from 'next/link';
import { CreditCard, Headphones, Mail, MapPin, Phone, Shield } from 'lucide-react';
import Logo from './Logo';
import SocialLinks from './SocialLinks';
import { SITE, whatsappUrl } from '@/lib/site';

const COLUMNS = [
    {
        title: 'Company',
        links: [
            { label: 'About Us', href: '/about' },
            { label: 'Our Tours', href: '/tours' },
            { label: 'Trekking', href: '/trekking' },
            { label: 'Custom Trip', href: '/custom-trip' },
        ],
    },
    {
        title: 'Destinations',
        links: ['Hunza', 'Skardu', 'Fairy Meadows', 'Naran', 'Deosai'].map((name) => ({
            label: name,
            href: `/tours?search=${encodeURIComponent(name)}`,
        })),
    },
    {
        title: 'Support',
        links: [
            { label: 'Contact Us', href: '/contact' },
            { label: 'Track Booking', href: '/track-booking' },
            { label: 'Car Rental', href: '/cars' },
            { label: 'Ask on WhatsApp', href: whatsappUrl('Hello, I have a question about travelling with you.') },
        ],
    },
];

const TRUST_BADGES = [
    { icon: Shield, label: 'Verified & Trusted' },
    { icon: CreditCard, label: 'Secure Payments' },
    { icon: Headphones, label: '24/7 Support' },
];

export default function Footer() {
    return (
        <footer className="border-t border-border bg-bg-footer">
            <ul className="container-max flex flex-wrap items-center justify-center gap-x-12 gap-y-3 border-b border-border px-6 py-5">
                {TRUST_BADGES.map(({ icon: Icon, label }) => (
                    <li key={label} className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-text-muted">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-10"><Icon size={16} className="text-accent" aria-hidden /></span>
                        {label}
                    </li>
                ))}
            </ul>

            <div className="container-max px-6 pb-8 pt-12">
                <div className="grid grid-cols-2 gap-10 lg:grid-cols-4">
                    <div className="col-span-2 space-y-4 lg:col-span-1">
                        <Logo compact />
                        <p className="max-w-xs text-sm leading-relaxed text-text-muted">
                            Premium travel experiences through the most breathtaking landscapes of Northern Pakistan. Since 2014.
                        </p>
                        <ul className="space-y-2 text-sm text-text-muted">
                            <li><a href={`mailto:${SITE.email}`} className="flex items-center gap-2 break-all hover:text-accent"><Mail size={14} className="shrink-0" aria-hidden />{SITE.email}</a></li>
                            <li><a href={SITE.phoneHref} className="flex items-center gap-2 hover:text-accent"><Phone size={14} aria-hidden />{SITE.phone}</a></li>
                            <li className="flex items-center gap-2"><MapPin size={14} aria-hidden />{SITE.location}</li>
                        </ul>
                        <SocialLinks className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white hover:bg-accent hover:text-white" />
                    </div>

                    {COLUMNS.map(({ title, links }) => (
                        <nav key={title} aria-label={title}>
                            <h2 className="mb-4 text-xs font-bold uppercase tracking-widest">{title}</h2>
                            <ul className="space-y-2.5">
                                {links.map(({ label, href }) => (
                                    <li key={label}><Link href={href} className="text-sm hover:text-accent">{label}</Link></li>
                                ))}
                            </ul>
                        </nav>
                    ))}
                </div>

                <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 md:flex-row">
                    <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-text-muted">
                        <span className="uppercase tracking-widest">Payment methods:</span>
                        {['Visa', 'Mastercard', 'JazzCash', 'EasyPaisa'].map((method) => (
                            <span key={method} className="rounded border border-border bg-white px-2.5 py-1 font-semibold">{method}</span>
                        ))}
                    </div>
                    <p className="text-center text-xs text-text-muted">© {new Date().getFullYear()} Lost in the North Expedition Co. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
