import Link from 'next/link';
import { Compass } from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
    return (
        <div className="container-max px-4 py-16">
            <EmptyState icon={Compass} title="This trail leads nowhere" message="The page you were looking for does not exist or is no longer available.">
                <Link href="/" className="btn btn-outline">Back to home</Link>
                <Link href="/tours" className="btn btn-primary">Browse tours</Link>
            </EmptyState>
        </div>
    );
}
