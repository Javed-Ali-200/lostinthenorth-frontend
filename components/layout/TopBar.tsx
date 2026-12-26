import Link from 'next/link';
import { Mail, Phone } from 'lucide-react';
import SocialLinks from './SocialLinks';
import { SITE } from '@/lib/site';

export default function TopBar() {
    const link = 'text-xs font-bold uppercase tracking-widest hover:text-accent-light';
    return (
        <div className="hidden bg-primary-dark px-6 py-2 text-white lg:block">
            <div className="container-max flex items-center justify-between gap-6">
                <p className="hidden text-[13px] font-medium tracking-wide xl:block">
                    Experience the <span className="font-bold uppercase">Great North</span> with the premier expedition team in Pakistan
                </p>
                <div className="ml-auto flex items-center gap-5 text-[13px]">
                    <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 hover:text-accent-light">
                        <Mail size={13} aria-hidden /> {SITE.email}
                    </a>
                    <a href={SITE.phoneHref} className="flex items-center gap-2 font-bold hover:text-accent-light">
                        <Phone size={13} aria-hidden /> {SITE.phone}
                    </a>
                    <span className="h-4 w-px bg-white/25" />
                    <Link href="/about" className={link}>About</Link>
                    <Link href="/contact" className={link}>Contact</Link>
                    <SocialLinks className="hover:text-accent-light" />
                </div>
            </div>
        </div>
    );
}
