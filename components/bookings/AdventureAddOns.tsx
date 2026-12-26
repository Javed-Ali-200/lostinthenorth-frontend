import { CheckCircle } from 'lucide-react';
import { CAR_ADD_ONS } from '@/lib/pricing';

export default function AdventureAddOns({ addOns }: { addOns?: string[] }) {
    if (!addOns?.length) return null;
    return (
        <section className="rounded-2xl border border-border bg-white p-6 shadow-card">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-text-muted">Adventure add-ons</h3>
            <ul className="space-y-3">
                {addOns.map((id) => (
                    <li key={id} className="flex items-center gap-2 text-sm font-medium text-dark">
                        <CheckCircle size={16} className="text-green-600" aria-hidden />
                        {CAR_ADD_ONS.find((a) => a.id === id)?.label ?? id}
                    </li>
                ))}
            </ul>
        </section>
    );
}
