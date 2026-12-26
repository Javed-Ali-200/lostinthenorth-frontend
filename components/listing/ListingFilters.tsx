import Form from 'next/form';
import Link from 'next/link';
import { Search } from 'lucide-react';

export interface SelectFilter {
    name: string;
    label: string;
    value: string;
    options: { value: string; label: string }[];
}

interface Props {
    action: string;
    search: string;
    placeholder: string;
    selects: SelectFilter[];
    /** Extra values to keep across a new search. */
    hidden?: Record<string, string>;
}

/** A plain GET form: works without JavaScript and every result set has a shareable URL. */
export default function ListingFilters({ action, search, placeholder, selects, hidden = {} }: Props) {
    const active = Boolean(search || selects.some((s) => s.value));
    const control = 'input h-12';

    return (
        <Form action={action} className="relative z-10 -mt-8 flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 shadow-lg md:flex-row md:items-center">
            {/* Remount when the URL changes so the fields always show the applied filters. */}
            <label className="relative flex-1">
                <span className="sr-only">Search</span>
                <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden />
                <input key={search} name="search" type="search" defaultValue={search} placeholder={placeholder} className={`${control} !pl-11`} />
            </label>
            {selects.map((select) => (
                <label key={select.name} className="md:w-52">
                    <span className="sr-only">{select.label}</span>
                    <select key={select.value} name={select.name} defaultValue={select.value} className={control}>
                        {select.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                </label>
            ))}
            {Object.entries(hidden).filter(([, v]) => v).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
            <button type="submit" className="btn btn-primary h-12">
                <Search size={16} aria-hidden /> Search
            </button>
            {active && <Link href={action} className="btn btn-ghost h-12">Clear</Link>}
        </Form>
    );
}
