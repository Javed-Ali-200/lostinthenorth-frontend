'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { PLACEHOLDER_IMAGE, canOptimize, safeImageSrc } from '@/lib/images';

type Props = Omit<ImageProps, 'src'> & { src: string | null | undefined };

/** `next/image` with a placeholder for missing or broken sources. */
export default function SmartImage({ src, alt, ...props }: Props) {
    const [failed, setFailed] = useState<string | null>(null);
    const wanted = safeImageSrc(src);
    const shown = failed === wanted ? PLACEHOLDER_IMAGE : wanted;

    return (
        <Image
            {...props}
            src={shown}
            alt={alt}
            unoptimized={!canOptimize(shown)}
            onError={() => setFailed(wanted)}
        />
    );
}
