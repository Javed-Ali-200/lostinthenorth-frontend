export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const param = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() ?? '';

/** Every word of the query must appear somewhere in the given fields. */
export function matchesText(query: string, ...fields: (string | string[])[]) {
    const haystack = fields.flat().join(' ').toLowerCase();
    return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}

export const PRICE_SORTS = [
    { value: '', label: 'Newest first' },
    { value: 'price-asc', label: 'Price: low to high' },
    { value: 'price-desc', label: 'Price: high to low' },
];

/** Input is newest-first already, so only price sorts reorder. */
export function sortByPrice<T>(items: T[], sort: string, price: (item: T) => number): T[] {
    if (sort !== 'price-asc' && sort !== 'price-desc') return items;
    const direction = sort === 'price-asc' ? 1 : -1;
    return [...items].sort((a, b) => (price(a) - price(b)) * direction);
}
