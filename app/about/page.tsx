import AboutSection from '@/components/home/AboutSection';
import CustomTripBanner from '@/components/home/CustomTripBanner';
import RoadToNorth from '@/components/home/RoadToNorth';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import PageHeader from '@/components/ui/PageHeader';
import { unsplash } from '@/lib/images';

export const metadata = {
    title: 'About Us',
    description: 'Meet the mountaineers and travel planners behind Lost in the North, guiding travellers since 2014.',
};

export default function AboutPage() {
    return (
        <>
            <PageHeader image={unsplash('photo-1506905925346-21bda4d32df4', 2000)} eyebrow="Who we are" title="About Lost in the North" description="A local team planning journeys through Northern Pakistan since 2014." />
            <AboutSection />
            <WhyChooseUs />
            <RoadToNorth />
            <CustomTripBanner />
        </>
    );
}
