import Link from 'next/link';

interface Props {
    tag: string;
    title: string;
    subtitle?: string;
    href?: string;
    cta?: string;
    centered?: boolean;
    onDark?: boolean;
}

export default function SectionHeading({ tag, title, subtitle, href, cta, centered, onDark }: Props) {
    return (
        <div
            className={`mb-10 flex flex-col gap-4 ${
                centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'
            }`}
        >
            <div>
                <span className={`section-tag ${onDark ? 'text-white/70' : ''}`}>
                    <span className="section-tag-line" />
                    {tag}
                    {centered && <span className="section-tag-line" />}
                </span>
                <h2 className={`font-display text-3xl font-bold md:text-4xl ${onDark ? 'text-white' : 'text-dark'}`}>
                    {title}
                </h2>
                {subtitle && (
                    <p className={`mt-2 max-w-xl ${centered ? 'mx-auto' : ''} ${onDark ? 'text-gray-300' : 'text-text-body'}`}>
                        {subtitle}
                    </p>
                )}
            </div>
            {href && cta && (
                <Link href={href} className="btn btn-outline shrink-0 self-start sm:self-auto">
                    {cta}
                </Link>
            )}
        </div>
    );
}
