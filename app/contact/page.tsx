import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import CustomTripBanner from '@/components/home/CustomTripBanner';
import PageHeader from '@/components/ui/PageHeader';
import { unsplash } from '@/lib/images';
import { SITE, mailtoUrl, whatsappUrl } from '@/lib/site';

export const metadata = {
    title: 'Contact Us',
    description: 'Reach the Lost in the North team by WhatsApp, phone or email.',
};

const CHANNELS = [
    { icon: MessageCircle, title: 'WhatsApp', value: 'Chat with our team', href: whatsappUrl('Hello, I would like help planning a trip.') },
    { icon: Phone, title: 'Phone', value: SITE.phone, href: SITE.phoneHref },
    { icon: Mail, title: 'Email', value: SITE.email, href: mailtoUrl('Travel enquiry') },
    { icon: MapPin, title: 'Based in', value: SITE.location },
];

export default function ContactPage() {
    return (
        <>
            <PageHeader image={unsplash('photo-1501555088652-021faa106b9b', 2000)} eyebrow="Get in touch" title="Contact Us" description="Questions about a trip, a booking or a route? We are happy to help." />
            <section className="section-padding">
                <ul className="container-max grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {CHANNELS.map(({ icon: Icon, title, value, href }) => {
                        const body = (
                            <>
                                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent-10"><Icon size={22} className="text-accent" aria-hidden /></span>
                                <h2 className="mb-1 text-lg font-bold">{title}</h2>
                                <p className="break-words text-sm">{value}</p>
                            </>
                        );
                        return (
                            <li key={title}>
                                {href ? (
                                    <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="card block h-full p-6">{body}</a>
                                ) : (
                                    <div className="card-flat h-full p-6">{body}</div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </section>
            <CustomTripBanner />
        </>
    );
}
