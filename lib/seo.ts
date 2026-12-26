import type { Metadata } from 'next';
import { SITE } from './site';

export function pageMetadata(title: string, description: string, image?: string): Metadata {
    const summary = description.replace(/\s+/g, ' ').trim().slice(0, 160);
    return {
        title,
        description: summary,
        openGraph: {
            title: `${title} – ${SITE.name}`,
            description: summary,
            type: 'website',
            ...(image ? { images: [image] } : {}),
        },
    };
}
