'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

const NAV_LINKS = [
    { label: 'Home', href: '/' },
    { label: 'Tours', href: '/tours' },
    { label: 'Trekking', href: '/trekking' },
    { label: 'Car Rental', href: '/cars' },
    { label: 'Hotels', href: '/hotels' },
    { label: 'Track Booking', href: '/track-booking' },
];

const MOBILE_LINKS = [...NAV_LINKS, { label: 'About Us', href: '/about' }, { label: 'Contact', href: '/contact' }];

export default function Navbar() {
    const pathname = usePathname();
    // Remembering where the menu was opened closes it on any navigation.
    const [openedOn, setOpenedOn] = useState<string | null>(null);
    const [scrolled, setScrolled] = useState(false);
    const isOpen = openedOn === pathname;
    const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
    const close = () => setOpenedOn(null);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 30);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenedOn(null);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen]);

    return (
        <nav aria-label="Main" className={`sticky top-0 z-50 border-b border-border bg-bg-navbar py-3 transition-shadow ${scrolled ? 'shadow-md' : ''}`}>
            <div className="container-max flex items-center justify-between gap-4 px-4 sm:px-6">
                <Logo />

                <ul className="ml-auto hidden items-center gap-6 lg:flex">
                    {NAV_LINKS.map((link) => (
                        <li key={link.href}>
                            <Link
                                href={link.href}
                                aria-current={isActive(link.href) ? 'page' : undefined}
                                className={`hover-underline block py-2 text-xs font-bold uppercase tracking-wider ${isActive(link.href) ? 'active text-dark' : 'text-text-body hover:text-accent'}`}
                            >
                                {link.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                <Link href="/custom-trip" className="btn btn-primary btn-sm hidden sm:inline-flex lg:ml-2">Plan My Trip</Link>

                <button
                    type="button"
                    onClick={() => setOpenedOn(isOpen ? null : pathname)}
                    className="rounded-lg bg-dark p-2.5 text-white lg:hidden"
                    aria-label={isOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={isOpen}
                    aria-controls="mobile-menu"
                >
                    {isOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            {isOpen && (
                <ul id="mobile-menu" className="animate-slide-up absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] space-y-1 overflow-y-auto border-b border-border bg-bg-navbar px-4 py-4 shadow-xl lg:hidden">
                    {MOBILE_LINKS.map((link) => (
                        <li key={link.href}>
                            <Link
                                href={link.href}
                                onClick={close}
                                aria-current={isActive(link.href) ? 'page' : undefined}
                                className={`block rounded-xl px-4 py-3 text-sm font-bold uppercase tracking-widest ${isActive(link.href) ? 'bg-dark text-white' : 'hover:bg-surface-alt'}`}
                            >
                                {link.label}
                            </Link>
                        </li>
                    ))}
                    <li className="pt-2">
                        <Link href="/custom-trip" onClick={close} className="btn btn-primary btn-full">Plan My Trip</Link>
                    </li>
                </ul>
            )}
        </nav>
    );
}
