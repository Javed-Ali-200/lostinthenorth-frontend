import SmartImage from '@/components/ui/SmartImage';
import SectionHeading from '@/components/ui/SectionHeading';

const PHOTOS = [
    { src: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=600&q=80', alt: 'Night sky', label: 'Night Sky' },
    { src: 'https://images.unsplash.com/photo-1587381420270-3e1a5b9e6904?w=600&q=80', alt: 'Adventure in the mountains', label: 'Adventure' },
    { src: 'https://images.unsplash.com/photo-1614267861476-0d129972a0f4?w=600&q=80', alt: 'Winding Road', label: 'The Journey' },
    { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80', alt: 'Mountain Summit', label: 'Summit' },
    { src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80', alt: 'Mountain Lake', label: 'Serenity' },
    { src: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&q=80', alt: 'Campfire', label: 'Campfire Tales' },
    { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80', alt: 'Snowy Mountain Night', label: 'Starlit Peaks' },
    { src: 'https://images.unsplash.com/photo-1476673160081-cf065607f449?w=600&q=80', alt: 'Wilderness', label: 'Wilderness' },
    { src: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=600&q=80', alt: 'Green Forest', label: 'Into the Wild' },
];

export default function LensSection() {
    return (
        <section className="section-padding" style={{ background: 'var(--color-surface-alt)' }}>
            <div className="container-max">
                <SectionHeading tag="Gallery" title="Through the Lens" centered />

                {/* 3×3 mosaic grid */}
                <div className="grid grid-cols-3 gap-2 md:gap-3">
                    {PHOTOS.map((photo, i) => (
                        <div
                            key={i}
                            className="relative overflow-hidden rounded-xl group bg-white"
                            style={{ paddingBottom: '66.7%' }}
                        >
                            <SmartImage
                                src={photo.src}
                                alt={photo.alt}
                                fill
                                sizes="(min-width: 1280px) 420px, 33vw"
                                className="object-cover group-hover:scale-110 transition-transform duration-700"
                            />
                            {/* Hover overlay with label */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                                <span className="text-white font-display font-semibold text-sm md:text-base opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                                    {photo.label}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
