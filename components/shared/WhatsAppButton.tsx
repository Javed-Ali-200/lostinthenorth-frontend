import Image from 'next/image';
import { whatsappUrl } from '@/lib/site';

const GREETING =
    "Welcome to Lost in The North! Discover the breathtaking beauty, rich culture, and vibrant history of Pakistan with us. Let's embark on an unforgettable journey together!";

export default function WhatsAppButton() {
    return (
        <a
            href={whatsappUrl(GREETING)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="group fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] shadow-xl transition-transform hover:scale-110 sm:bottom-6 sm:right-6 sm:h-14 sm:w-14"
        >
            <Image src="/image/whatsapp.png" alt="" width={32} height={32} className="h-7 w-7 object-contain sm:h-8 sm:w-8" />
            <span className="pointer-events-none absolute right-16 hidden whitespace-nowrap rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-dark opacity-0 shadow-xl transition-opacity group-hover:opacity-100 sm:block">
                Chat with us
            </span>
        </a>
    );
}
