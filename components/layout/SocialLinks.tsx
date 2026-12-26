import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import { SOCIAL_LINKS } from '@/lib/site';

const ICONS = { facebook: Facebook, instagram: Instagram, youtube: Youtube, twitter: Twitter };

export default function SocialLinks({ className }: { className: string }) {
    const links = Object.entries(SOCIAL_LINKS) as [keyof typeof ICONS, string][];
    if (!links.length) return null;
    return (
        <ul className="flex items-center gap-3">
            {links.map(([name, href]) => {
                const Icon = ICONS[name];
                return (
                    <li key={name}>
                        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className={className}>
                            <Icon size={15} />
                        </a>
                    </li>
                );
            })}
        </ul>
    );
}
