import type { NextRequest } from 'next/server';
import { revalidateTag } from 'next/cache';
import type { z } from 'zod';
import { handleError, successResponse } from './apiResponse';
import { requireAdmin } from './auth';
import type { CacheTag } from './data';
import { ApiError } from './errors';
import { parse, readBody } from './request';
import { uploadImages } from './storage';

type Row = Record<string, unknown>;

/** The subset of a Prisma model delegate these handlers use. */
export interface Delegate {
    findMany(args: Row): Promise<unknown[]>;
    findUnique(args: Row): Promise<unknown>;
    count(args: Row): Promise<number>;
    create(args: Row): Promise<unknown>;
    update(args: Row): Promise<unknown>;
    delete(args: Row): Promise<unknown>;
}

export interface Resource {
    delegate: Delegate;
    /** Singular noun for messages, e.g. "Tour". */
    label: string;
    pluralLabel: string;
    notFoundMessage?: string;
    tag: CacheTag;
    bucket: string;
    createSchema: z.ZodType<Row>;
    updateSchema: z.ZodType<Row>;
    buildWhere: (query: URLSearchParams) => Row;
    /** Applied to new records only. */
    createDefaults?: Row;
    /** Use the first gallery upload as the poster when none is given. */
    posterFromGallery?: boolean;
}

type IdContext = { params: Promise<{ id: string }> };

const MAX_PAGE_SIZE = 100;

async function readInput(req: NextRequest, resource: Resource, schema: z.ZodType<Row>) {
    const { data, files } = await readBody(req);
    const values = parse(schema, data);
    const poster = files.image?.slice(0, 1) ?? [];
    const gallery = files.images ?? [];
    if (poster.length || gallery.length) {
        // One call, so every file is validated before any is stored.
        const urls = await uploadImages([...poster, ...gallery], resource.bucket);
        if (poster.length) values.image = urls[0];
        if (gallery.length) values.images = urls.slice(poster.length);
    }
    if (resource.posterFromGallery && !values.image) {
        const images = values.images as string[] | undefined;
        if (images?.length) values.image = images[0];
    }
    return values;
}

export function collectionHandlers(resource: Resource) {
    return {
        /** List records. Pass `page` and/or `limit` to paginate; without them every match is returned. */
        async GET(req: NextRequest) {
            try {
                const query = req.nextUrl.searchParams;
                const where = resource.buildWhere(query);
                const args: Row = { where, orderBy: { createdAt: 'desc' } };
                const message = `${resource.pluralLabel} retrieved successfully`;

                if (!query.has('page') && !query.has('limit')) {
                    return successResponse(await resource.delegate.findMany(args), message);
                }
                const page = Math.max(1, Math.trunc(Number(query.get('page'))) || 1);
                const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.trunc(Number(query.get('limit'))) || 20));
                const [items, total] = await Promise.all([
                    resource.delegate.findMany({ ...args, skip: (page - 1) * limit, take: limit }),
                    resource.delegate.count({ where }),
                ]);
                return successResponse(items, message, 200, {
                    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
                });
            } catch (error) {
                return handleError(error, `list ${resource.pluralLabel}`);
            }
        },

        async POST(req: NextRequest) {
            try {
                await requireAdmin(req);
                const values = await readInput(req, resource, resource.createSchema);
                const created = await resource.delegate.create({ data: { ...resource.createDefaults, ...values } });
                revalidateTag(resource.tag, { expire: 0 });
                return successResponse(created, `${resource.label} created successfully`, 201);
            } catch (error) {
                return handleError(error, `create ${resource.label}`);
            }
        },
    };
}

export function itemHandlers(resource: Resource) {
    const findOrThrow = async (id: string) => {
        const record = await resource.delegate.findUnique({ where: { id } });
        if (!record) throw new ApiError(404, resource.notFoundMessage ?? `${resource.label} not found.`);
        return record;
    };

    return {
        async GET(_req: NextRequest, { params }: IdContext) {
            try {
                const { id } = await params;
                return successResponse(await findOrThrow(id), `${resource.label} retrieved successfully`);
            } catch (error) {
                return handleError(error, `get ${resource.label}`);
            }
        },

        async PATCH(req: NextRequest, { params }: IdContext) {
            try {
                await requireAdmin(req);
                const { id } = await params;
                await findOrThrow(id);
                const data = await readInput(req, resource, resource.updateSchema);
                const updated = await resource.delegate.update({ where: { id }, data });
                revalidateTag(resource.tag, { expire: 0 });
                return successResponse(updated, `${resource.label} updated successfully`);
            } catch (error) {
                return handleError(error, `update ${resource.label}`);
            }
        },

        async DELETE(req: NextRequest, { params }: IdContext) {
            try {
                await requireAdmin(req);
                const { id } = await params;
                await findOrThrow(id);
                await resource.delegate.delete({ where: { id } });
                revalidateTag(resource.tag, { expire: 0 });
                return successResponse(null, `${resource.label} deleted successfully`);
            } catch (error) {
                return handleError(error, `delete ${resource.label}`);
            }
        },
    };
}
