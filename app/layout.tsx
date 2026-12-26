import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import SiteChrome from '@/components/layout/SiteChrome';
import TopBar from '@/components/layout/TopBar';
import WhatsAppButton from '@/components/shared/WhatsAppButton';
import { SITE } from '@/lib/site';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });

const DESCRIPTION = 'Discover the magic of Northern Pakistan. Book tours, hotels, and cars with The Lost in the North.';

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: { default: `${SITE.name} – Premium Travel Pakistan`, template: `%s – ${SITE.name}` },
    description: DESCRIPTION,
    keywords: ['Pakistan travel', 'Northern Pakistan tours', 'Gilgit Baltistan', 'Hunza', 'Skardu'],
    openGraph: { title: SITE.name, description: 'Premium travel experiences in Northern Pakistan', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${playfair.variable}`}>
            <body>
                <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-dark focus:px-4 focus:py-2 focus:text-white">
                    Skip to content
                </a>
                <SiteChrome>
                    <TopBar />
                    <Navbar />
                </SiteChrome>
                <main id="main">{children}</main>
                <SiteChrome>
                    <Footer />
                    <WhatsAppButton />
                </SiteChrome>
                <Toaster
                    position="top-right"
                    toastOptions={{ duration: 4000, style: { background: '#111111', color: '#fff', borderRadius: '12px', padding: '12px 20px' } }}
                />
            </body>
        </html>
    );
}
