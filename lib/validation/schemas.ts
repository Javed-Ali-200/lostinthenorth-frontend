import { z } from 'zod';
import { CAR_ADD_ON_IDS } from '../pricing';

// Fields arrive as strings from multipart forms and as native types from JSON.
const emptyTo = (replacement: null | undefined) => (v: unknown) => (v === '' ? replacement : v);

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const number = <T extends z.ZodType>(schema: T) => z.preprocess((v) => (v === '' || v === null ? undefined : v), schema);
const money = number(z.coerce.number().min(0).max(1_000_000_000));
const integer = (min: number, max: number) => number(z.coerce.number().int().min(min).max(max));
const rating = number(z.coerce.number().min(0).max(5));
const bool = z.preprocess((v) => (v === 'true' ? true : v === 'false' ? false : v), z.boolean());
const nullableText = (max: number) => z.preprocess(emptyTo(null), z.string().trim().max(max).nullable());
const optionalText = (max: number) => z.preprocess(emptyTo(undefined), z.string().trim().max(max).optional());

/**
 * Accepts an array, a JSON array string, or newline/comma separated text.
 * Array items are never split on commas.
 */
const toList = (value: unknown): unknown => {
    let items = value;
    if (typeof value === 'string') {
        try {
            const parsed: unknown = JSON.parse(value);
            if (Array.isArray(parsed)) items = parsed;
        } catch { /* plain text */ }
        if (typeof items === 'string') items = items.split(items.includes('\n') ? /\r?\n/ : ',');
    }
    if (!Array.isArray(items)) return items;
    return items
        .flatMap((item) => (typeof item === 'string' ? item.split(/\r?\n/) : [item]))
        .map((item) => (typeof item === 'string' ? item.trim() : item))
        .filter((item) => item !== '');
};
const list = z.preprocess(toList, z.array(z.string().max(2000)).max(100));

const email = z.string().trim().max(254).pipe(z.email('Enter a valid email address'));
const phone = z.string().trim().min(7, 'Enter a valid phone number').max(30);

// ─── Catalogue ────────────────────────────────────────────────────────────────
const tour = z.object({
    title: text(3, 200),
    description: text(10, 20_000),
    price: money,
    duration: integer(1, 365),
    location: text(1, 200),
    image: nullableText(2000).optional(),
    images: list.optional(),
    featured: bool.optional(),
    itinerary: nullableText(50_000).optional(),
    included: list.optional(),
    excluded: list.optional(),
    maxGroupSize: integer(1, 1000).optional(),
    available: bool.optional(),
});

const trekking = tour.extend({
    difficulty: z.preprocess(emptyTo(undefined), z.enum(['Easy', 'Moderate', 'Challenging', 'Extreme']).optional()),
    rating: rating.optional(),
    reviewsCount: integer(0, 1_000_000).optional(),
    highlights: list.optional(),
    locationTags: list.optional(),
});

const hotel = z.object({
    name: text(2, 200),
    location: text(1, 200),
    description: text(10, 20_000),
    pricePerNight: money,
    image: nullableText(2000).optional(),
    images: list.optional(),
    amenities: list.optional(),
    rating: rating.optional(),
    roomTypes: list.optional(),
    available: bool.optional(),
    address: nullableText(500).optional(),
    phone: nullableText(50).optional(),
    email: nullableText(254).optional(),
});

const car = z.object({
    name: text(2, 200),
    type: text(1, 100),
    pricePerDay: money,
    seats: integer(1, 100),
    transmission: text(1, 50),
    fuelType: text(1, 50),
    image: z.string().trim().max(2000).optional(),
    images: list.optional(),
    features: list.optional(),
    available: bool.optional(),
});

export const tourSchemas = { create: tour, update: tour.partial() };
export const trekkingSchemas = { create: trekking, update: trekking.partial() };
export const hotelSchemas = { create: hotel, update: hotel.partial() };
export const carSchemas = { create: car, update: car.partial() };

// ─── Bookings ─────────────────────────────────────────────────────────────────
const dateString = z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Enter a valid date');

export const createBookingSchema = z.object({
    customerName: text(2, 120),
    customerEmail: email,
    customerPhone: phone,
    serviceType: z.enum(['TOUR', 'CAR', 'HOTEL', 'OFFER', 'TREKKING']),
    serviceId: text(1, 64),
    startDate: dateString,
    endDate: dateString,
    numberOfPeople: z.preprocess(emptyTo(undefined), z.coerce.number().int().min(1).max(50).default(1)),
    specialRequests: z.string().trim().max(2000).nullish(),
    addOns: z.array(z.enum(CAR_ADD_ON_IDS)).max(20).default([]).transform((a) => [...new Set(a)]),
});

export const bookingStatusSchema = z.object({
    status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'EXPEDITION_LIVE', 'COMPLETED', 'CANCELLED']),
});

export const bookingFilterSchema = z.object({
    status: bookingStatusSchema.shape.status.optional(),
    serviceType: z.enum(['TOUR', 'CAR', 'HOTEL', 'OFFER', 'CUSTOM', 'TREKKING']).optional(),
});

export const trackBookingSchema = z.object({ bookingNumber: text(1, 40), email });

// ─── Custom trips ─────────────────────────────────────────────────────────────
const tripStatus = z.enum(['PENDING', 'APPROVED', 'REJECTED', 'MODIFIED']);

export const createCustomTripSchema = z.object({
    customerName: text(2, 120),
    customerEmail: email,
    customerPhone: phone,
    destination: text(2, 200),
    days: integer(1, 365),
    activities: text(3, 5000),
    numberOfPeople: z.preprocess(emptyTo(undefined), z.coerce.number().int().min(1).max(500).default(1)),
    startDate: z.preprocess(emptyTo(undefined), dateString.optional()),
    hotelId: optionalText(64),
    carId: optionalText(64),
});

export const updateCustomTripSchema = z.object({
    status: tripStatus.optional(),
    adminNotes: nullableText(5000).optional(),
    totalPrice: money.optional(),
    image: optionalText(2000),
    posterImage: optionalText(2000),
    hotelId: nullableText(64).optional(),
    carId: nullableText(64).optional(),
});

export const customTripFilterSchema = z.object({ status: tripStatus.optional() });

// ─── Admin auth ───────────────────────────────────────────────────────────────
export const loginSchema = z.object({ email, password: z.string().min(6).max(200) });
export const refreshSchema = z.object({ refreshToken: z.string().min(1).max(2000) });
export const changePasswordSchema = z.object({
    oldPassword: z.string().min(1).max(200),
    newPassword: z.string().min(8, 'New password must be at least 8 characters').max(72),
});
