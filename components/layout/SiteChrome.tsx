'use client';

import { usePathname } from 'next/navigation';

/** Public header, footer and floating widgets; the admin panel renders without them. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
    return usePathname().startsWith('/admin') ? null : <>{children}</>;
}
