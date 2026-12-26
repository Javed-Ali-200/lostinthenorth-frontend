'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminSidebar from './AdminSidebar';
import { Spinner } from './ui';
import { clearSession, refreshSession } from '@/services/api';

function isUsable(token: string | null) {
    if (!token) return false;
    try {
        const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        return !payload.exp || Date.now() < payload.exp * 1000;
    } catch {
        return false;
    }
}

/** Keeps signed-out visitors off admin screens. The API enforces access on its own. */
export default function AdminShell({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const isLogin = pathname === '/admin/login';
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (isLogin) return;
        let active = true;
        const session = isUsable(localStorage.getItem('admin_token')) ? Promise.resolve() : refreshSession();
        session.then(
            () => active && setReady(true),
            () => {
                if (!active) return;
                clearSession();
                setReady(false);
                router.replace('/admin/login');
            },
        );
        return () => { active = false; };
    }, [isLogin, pathname, router]);

    if (isLogin) return <>{children}</>;
    if (!ready) return <div className="min-h-screen bg-surface"><Spinner /></div>;

    return (
        <div className="min-h-screen bg-surface md:flex">
            <AdminSidebar />
            <div className="min-w-0 flex-1 p-4 md:p-8">{children}</div>
        </div>
    );
}
