import Link from 'next/link';
import { Mountain, Sun } from 'lucide-react';

export default function Logo({ compact = false }: { compact?: boolean }) {
    return (
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <span className="relative" aria-hidden>
                <Sun className="absolute -left-1 -top-3 text-accent opacity-80 transition-transform duration-500 group-hover:rotate-45" size={compact ? 22 : 26} />
                <Mountain className="text-primary" size={compact ? 30 : 36} />
            </span>
            <span className={`font-display font-black leading-none tracking-tighter text-dark ${compact ? 'text-lg' : 'text-lg sm:text-2xl'}`}>
                Lost in the <span className="italic text-accent">North</span>
            </span>
        </Link>
    );
}
