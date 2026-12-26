import SmartImage from './SmartImage';

interface Props {
    image: string;
    eyebrow: string;
    title: React.ReactNode;
    description?: string;
    children?: React.ReactNode;
}

export default function PageHeader({ image, eyebrow, title, description, children }: Props) {
    return (
        <header className="relative isolate flex min-h-[260px] items-center overflow-hidden bg-dark md:min-h-[360px]">
            <SmartImage src={image} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/50 to-black/25" />
            <div className="container-max px-6 py-12 lg:px-8">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-white/80">{eyebrow}</p>
                <h1 className="font-display mb-3 text-3xl font-bold text-white md:text-5xl">{title}</h1>
                {description && <p className="max-w-xl leading-relaxed text-white/90">{description}</p>}
                {children}
            </div>
        </header>
    );
}
