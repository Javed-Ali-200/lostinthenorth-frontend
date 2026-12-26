interface Props {
    eyebrow: string;
    price: string;
    unit: string;
    rows: { label: string; value: string }[];
    note?: string;
    children: React.ReactNode;
}

export default function PriceCard({ eyebrow, price, unit, rows, note, children }: Props) {
    return (
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-lg">
            <div className="bg-dark px-6 py-5">
                <p className="mb-1 text-xs uppercase tracking-widest text-white/70">{eyebrow}</p>
                <p className="font-display text-3xl font-bold text-white">{price}</p>
                <p className="mt-1 text-xs text-white/70">{unit}</p>
            </div>
            <div className="p-6">
                <dl className="mb-6 text-sm">
                    {rows.map(({ label, value }) => (
                        <div key={label} className="flex justify-between gap-4 border-b border-border py-2.5">
                            <dt className="text-text-muted">{label}</dt>
                            <dd className="text-right font-medium text-dark">{value}</dd>
                        </div>
                    ))}
                </dl>
                {children}
                {note && <p className="mt-3 text-center text-xs text-text-muted">{note}</p>}
            </div>
        </div>
    );
}
