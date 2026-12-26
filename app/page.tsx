import AboutSection from '@/components/home/AboutSection';
import CustomTripBanner from '@/components/home/CustomTripBanner';
import HeroSection from '@/components/home/HeroSection';
import LensSection from '@/components/home/LensSection';
import NewsletterSection from '@/components/home/NewsletterSection';
import PrimaryHubs from '@/components/home/PrimaryHubs';
import RoadToNorth from '@/components/home/RoadToNorth';
import ServicesSection from '@/components/home/ServicesSection';
import StatsCounter from '@/components/home/StatsCounter';
import ExpeditionJournals from '@/components/home/Testimonials';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import { getCars, getHotels, getTours } from '@/lib/data';

export const revalidate = 60;

const PER_SECTION = 6;

export default async function HomePage() {
    const [tours, hotels, cars] = await Promise.all([getTours(), getHotels(), getCars()]);
    const available = <T extends { available: boolean }>(items: T[]) => items.filter((i) => i.available).slice(0, PER_SECTION);

    return (
        <>
            <HeroSection />
            <AboutSection />
            <ServicesSection tours={available(tours.filter((t) => t.featured))} hotels={available(hotels)} cars={available(cars)} />
            <WhyChooseUs />
            <StatsCounter />
            <LensSection />
            <RoadToNorth />
            <ExpeditionJournals />
            <PrimaryHubs trips={tours.map((t) => `${t.title} ${t.location} ${t.description}`)} />
            <NewsletterSection />
            <CustomTripBanner />
        </>
    );
}
