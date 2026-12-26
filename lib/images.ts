export const PLACEHOLDER_IMAGE = '/placeholder.svg';

/**
 * Hosts that go through the Next.js image optimiser (also listed in next.config.ts).
 * Images from other hosts still display, but are loaded directly by the browser,
 * so the server is never an open image proxy.
 */
export const OPTIMIZED_IMAGE_HOSTS = ['images.unsplash.com', '*.supabase.co'];

export function canOptimize(src: string): boolean {
    if (src.startsWith('/')) return !src.endsWith('.svg');
    try {
        const { protocol, hostname } = new URL(src);
        return (
            protocol === 'https:' &&
            OPTIMIZED_IMAGE_HOSTS.some((h) => (h.startsWith('*.') ? hostname.endsWith(h.slice(1)) : hostname === h))
        );
    } catch {
        return false;
    }
}

/** `next/image` accepts only root-relative or http(s) sources. */
export const safeImageSrc = (src: string | null | undefined): string =>
    src && /^(\/|https?:\/\/)/.test(src) ? src : PLACEHOLDER_IMAGE;

export function galleryOf(item: { image?: string | null; images?: string[] | null }): string[] {
    return [...new Set([item.image, ...(item.images ?? [])].filter((s): s is string => Boolean(s)))];
}

export const primaryImage = (item: { image?: string | null; images?: string[] | null }) => galleryOf(item)[0] ?? '';

export const unsplash = (id: string, width = 1600) =>
    `https://images.unsplash.com/${id}?q=75&w=${width}&auto=format&fit=crop`;
