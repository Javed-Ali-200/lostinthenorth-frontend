import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import prisma from './prisma';
import type { Car, Hotel, Tour, Trekking } from '@/types';

/** Public catalogue reads. Cached for a minute and invalidated as soon as an admin writes. */
export const CACHE_TAGS = { tours: 'tours', hotels: 'hotels', cars: 'cars', trekkings: 'trekkings' } as const;
export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

const REVALIDATE_SECONDS = 60;
const newestFirst = { createdAt: 'desc' } as const;

function cached<A extends string[], R>(tag: CacheTag, key: string, query: (...args: A) => Promise<R>) {
    return unstable_cache(query, [key], { tags: [tag], revalidate: REVALIDATE_SECONDS });
}

/**
 * A database outage during `next build` must not fail the deploy: render empty and let
 * revalidation fill the page. At request time errors propagate, so the last good page
 * (or the error screen) is shown instead of a misleading "nothing available".
 */
async function list<T>(query: () => Promise<unknown>): Promise<T[]> {
    try {
        return (await query()) as T[];
    } catch (error) {
        if (process.env.NEXT_PHASE !== 'phase-production-build') throw error;
        console.warn('[data] database unavailable during build; rendering an empty list');
        return [];
    }
}

const allTours = cached(CACHE_TAGS.tours, 'tours', () => prisma.tour.findMany({ orderBy: newestFirst }));
const allHotels = cached(CACHE_TAGS.hotels, 'hotels', () => prisma.hotel.findMany({ orderBy: newestFirst }));
const allCars = cached(CACHE_TAGS.cars, 'cars', () => prisma.car.findMany({ orderBy: newestFirst }));
const allTrekkings = cached(CACHE_TAGS.trekkings, 'trekkings', () => prisma.trekking.findMany({ orderBy: newestFirst }));

export const getTours = () => list<Tour>(allTours);
export const getHotels = () => list<Hotel>(allHotels);
export const getCars = () => list<Car>(allCars);
export const getTrekkings = () => list<Trekking>(allTrekkings);

const tourById = cached(CACHE_TAGS.tours, 'tour', (id: string) => prisma.tour.findUnique({ where: { id } }));
const hotelById = cached(CACHE_TAGS.hotels, 'hotel', (id: string) => prisma.hotel.findUnique({ where: { id } }));
const carById = cached(CACHE_TAGS.cars, 'car', (id: string) => prisma.car.findUnique({ where: { id } }));
const trekkingById = cached(CACHE_TAGS.trekkings, 'trekking', (id: string) => prisma.trekking.findUnique({ where: { id } }));

// `cache` shares one lookup between generateMetadata and the page.
export const getTour = cache(async (id: string) => (await tourById(id)) as Tour | null);
export const getHotel = cache(async (id: string) => (await hotelById(id)) as Hotel | null);
export const getCar = cache(async (id: string) => (await carById(id)) as Car | null);
export const getTrekking = cache(async (id: string) => (await trekkingById(id)) as Trekking | null);
