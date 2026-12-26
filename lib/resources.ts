import prisma from './prisma';
import { CACHE_TAGS } from './data';
import type { Delegate, Resource } from './crud';
import { carSchemas, hotelSchemas, tourSchemas, trekkingSchemas } from './validation/schemas';

type Where = Record<string, unknown>;

const contains = (value: string) => ({ contains: value, mode: 'insensitive' });

const range = (query: URLSearchParams, min: string, max: string) => {
    const bounds: { gte?: number; lte?: number } = {};
    const from = parseFloat(query.get(min) ?? '');
    const to = parseFloat(query.get(max) ?? '');
    if (Number.isFinite(from)) bounds.gte = from;
    if (Number.isFinite(to)) bounds.lte = to;
    return Object.keys(bounds).length ? bounds : undefined;
};

/** Filters shared by every catalogue list. */
const baseWhere = (query: URLSearchParams): Where =>
    query.has('available') ? { available: query.get('available') === 'true' } : {};

const tripWhere = (query: URLSearchParams): Where => {
    const where = baseWhere(query);
    if (query.get('featured') === 'true') where.featured = true;
    const location = query.get('location');
    if (location) where.location = contains(location);
    const search = query.get('search');
    if (search) where.OR = [{ title: contains(search) }, { description: contains(search) }];
    const price = range(query, 'minPrice', 'maxPrice');
    if (price) where.price = price;
    return where;
};

export const tours: Resource = {
    delegate: prisma.tour as unknown as Delegate,
    label: 'Tour',
    pluralLabel: 'Tours',
    tag: CACHE_TAGS.tours,
    bucket: 'tours',
    createSchema: tourSchemas.create,
    updateSchema: tourSchemas.update,
    buildWhere: (query) => {
        const where = tripWhere(query);
        const duration = range(query, 'minDuration', 'maxDuration');
        if (duration) where.duration = duration;
        return where;
    },
};

export const trekkings: Resource = {
    delegate: prisma.trekking as unknown as Delegate,
    label: 'Trekking',
    pluralLabel: 'Trekkings',
    notFoundMessage: 'Trekking expedition not found.',
    tag: CACHE_TAGS.trekkings,
    bucket: 'trekkings',
    createSchema: trekkingSchemas.create,
    updateSchema: trekkingSchemas.update,
    buildWhere: (query) => {
        const where = tripWhere(query);
        const difficulty = query.get('difficulty');
        if (difficulty) where.difficulty = difficulty;
        const tag = query.get('locationTag');
        if (tag) where.locationTags = { has: tag };
        return where;
    },
};

export const hotels: Resource = {
    delegate: prisma.hotel as unknown as Delegate,
    label: 'Hotel',
    pluralLabel: 'Hotels',
    tag: CACHE_TAGS.hotels,
    bucket: 'hotels',
    createSchema: hotelSchemas.create,
    updateSchema: hotelSchemas.update,
    posterFromGallery: true,
    buildWhere: (query) => {
        const where = baseWhere(query);
        const location = query.get('location');
        if (location) where.location = contains(location);
        return where;
    },
};

export const cars: Resource = {
    delegate: prisma.car as unknown as Delegate,
    label: 'Car',
    pluralLabel: 'Cars',
    tag: CACHE_TAGS.cars,
    bucket: 'cars',
    createSchema: carSchemas.create,
    updateSchema: carSchemas.update,
    createDefaults: { image: '' },
    buildWhere: (query) => {
        const where = baseWhere(query);
        const type = query.get('type');
        if (type) where.type = contains(type);
        return where;
    },
};
