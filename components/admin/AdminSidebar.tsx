'use client';

import * as Dialog from '@radix-ui/react-dialog';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { CalendarCheck, Car, FileText, Hotel, LayoutDashboard, LogOut, Map, Menu, Mountain, X } from 'lucide-react';
import { adminApi, clearSession } from '@/services/api';

const NAV = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Tours', href: '/admin/tours', icon: Map },
    { label: 'Trekkings', href: '/admin/trekking', icon: Mountain },
    { label: 'Hotels', href: '/admin/hotels', icon: Hotel },
    { label: 'Cars', href: '/admin/cars', icon: Car },
    { label: 'Bookings', href: '/admin/bookings', icon: CalendarCheck },
    { label: 'Custom Trips', href: '/admin/custom-trips', icon: FileText },
];

function Brand() {
    return (
        <div className="flex items-center gap-3">
            <span className="rounded-lg bg-white/10 p-2"><Mountain size={18} className="text-white" aria-hidden /></span>
            <div>
                <p className="text-sm font-semibold text-white">Admin Panel</p>
                <p className="text-xs text-white/60">Lost in the North</p>
            </div>
        </div>
    );
}

function Menuitems({ onNavigate }: { onNavigate?: () => void }) {
    const pathname = usePathname();
    const router = useRouter();

    const logout = async () => {
        const refreshToken = localStorage.getItem('admin_refresh_token');
        // Revoke on the server when possible; sign out locally either way.
        if (refreshToken) await adminApi.logout(refreshToken).catch(() => undefined);
        clearSession();
        router.replace('/admin/login');
    };

    return (
        <>
            <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto p-4">
                {NAV.map(({ label, href, icon: Icon }) => {
                    const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
                    return (
                        <Link
                            key={href}
                            href={href}
                            onClick={onNavigate}
                            aria-current={active ? 'page' : undefined}
                            className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${active ? 'bg-accent text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}
                        >
                            <Icon size={18} aria-hidden /> {label}
                        </Link>
                    );
                })}
            </nav>
            <div className="border-t border-white/10 p-4">
                <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-red-300 transition hover:bg-red-500/15">
                    <LogOut size={18} aria-hidden /> Log out
                </button>
            </div>
        </>
    );
}

export default function AdminSidebar() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-dark md:flex">
                <div className="border-b border-white/10 p-5"><Brand /></div>
                <Menuitems />
            </aside>

            <header className="sticky top-0 z-40 flex items-center justify-between bg-dark px-4 py-3 md:hidden">
                <Brand />
                <Dialog.Root open={open} onOpenChange={setOpen}>
                    <Dialog.Trigger aria-label="Open admin menu" className="rounded-lg p-2 text-white hover:bg-white/10"><Menu size={22} /></Dialog.Trigger>
                    <Dialog.Portal>
                        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
                        <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-dark">
                            <Dialog.Title className="sr-only">Admin menu</Dialog.Title>
                            <div className="flex items-center justify-between border-b border-white/10 p-4">
                                <Brand />
                                <Dialog.Close aria-label="Close menu" className="rounded-lg p-1.5 text-white hover:bg-white/10"><X size={18} /></Dialog.Close>
                            </div>
                            <Menuitems onNavigate={() => setOpen(false)} />
                        </Dialog.Content>
                    </Dialog.Portal>
                </Dialog.Root>
            </header>
        </>
    );
}
