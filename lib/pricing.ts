// Single source of truth for prices. The server charges with it; forms preview with it.

export const CAR_ADD_ONS = [
    { id: 'gps', label: 'Satellite GPS', price: 250 },
    { id: 'child', label: 'Child Seat', price: 150 },
    { id: 'wifi', label: 'Portable Wi-Fi', price: 175 },
    { id: 'ski', label: 'Ski Rack', price: 300 },
] as const;

export const CAR_ADD_ON_IDS = CAR_ADD_ONS.map((a) => a.id) as [string, ...string[]];
export const CAR_TAX_RATE = 0.12;

const DAY_MS = 24 * 60 * 60 * 1000;

export function countDays(start: string | Date, end: string | Date): number {
    const diff = new Date(end).getTime() - new Date(start).getTime();
    return Math.max(1, Math.ceil(diff / DAY_MS) || 1);
}

export function quoteCar(pricePerDay: number, days: number, addOnIds: readonly string[] = []) {
    const base = pricePerDay * days;
    const addOns = CAR_ADD_ONS.filter((a) => addOnIds.includes(a.id)).reduce((sum, a) => sum + a.price * days, 0);
    const tax = Math.round((base + addOns) * CAR_TAX_RATE);
    return { base, addOns, tax, total: base + addOns + tax };
}

export interface PriceInput {
    serviceType: 'TOUR' | 'TREKKING' | 'HOTEL' | 'CAR' | 'OFFER';
    unitPrice: number;
    days: number;
    people: number;
    addOns?: readonly string[];
    discountPercent?: number;
}

export function calculateTotal({ serviceType, unitPrice, days, people, addOns, discountPercent = 0 }: PriceInput): number {
    switch (serviceType) {
        case 'TOUR':
        case 'TREKKING':
            return unitPrice * people;
        case 'HOTEL':
            return unitPrice * days * people;
        case 'CAR':
            return quoteCar(unitPrice, days, addOns).total;
        case 'OFFER':
            return (unitPrice - (unitPrice * discountPercent) / 100) * people;
    }
}
