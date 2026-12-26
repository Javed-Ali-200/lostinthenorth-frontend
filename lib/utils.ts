export function formatPrice(price: number): string {
    return `PKR ${Math.round(price ?? 0).toLocaleString('en-US')}`;
}

export function formatDate(value: string | Date): string {
    // Travel dates are stored as UTC midnight; formatting in UTC keeps the chosen day.
    return new Date(value).toLocaleDateString('en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
    });
}

/** Older admin saves stored a whole list as one newline-separated item. */
export function toLines(items: readonly string[] | null | undefined): string[] {
    return (items ?? []).flatMap((item) => item.split(/\r?\n/)).map((s) => s.trim()).filter(Boolean);
}

export function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        PENDING: 'bg-yellow-100 text-yellow-800',
        CONFIRMED: 'bg-green-100 text-green-800',
        CANCELLED: 'bg-red-100 text-red-800',
        COMPLETED: 'bg-blue-100 text-blue-800',
        PREPARING: 'bg-indigo-100 text-indigo-800',
        EXPEDITION_LIVE: 'bg-teal-100 text-teal-800',
        APPROVED: 'bg-green-100 text-green-800',
        REJECTED: 'bg-red-100 text-red-800',
        MODIFIED: 'bg-purple-100 text-purple-800',
    };
    return colors[status] ?? 'bg-gray-100 text-gray-800';
}
