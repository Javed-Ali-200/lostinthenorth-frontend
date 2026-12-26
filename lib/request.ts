import type { NextRequest } from 'next/server';
import type { z } from 'zod';
import { ApiError } from './errors';

export function parse<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
    const result = schema.safeParse(data);
    if (result.success) return result.data;
    throw new ApiError(
        422,
        'Validation failed',
        result.error.issues.map((i) => ({ field: `body.${i.path.join('.')}`, message: i.message })),
    );
}

export interface RequestBody {
    data: Record<string, unknown>;
    /** Non-empty uploaded files, by field name. */
    files: Record<string, File[]>;
}

const invalid = (message: string) => () => {
    throw new ApiError(400, message);
};

/** Read a JSON or multipart body. Nothing is uploaded here, so validation can run first. */
export async function readBody(req: NextRequest): Promise<RequestBody> {
    if (!req.headers.get('content-type')?.includes('multipart/form-data')) {
        const data: unknown = await req.json().catch(invalid('Invalid JSON body.'));
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new ApiError(400, 'Invalid JSON body.');
        return { data: data as Record<string, unknown>, files: {} };
    }

    const form = (await req.formData().catch(invalid('Invalid form data.'))) as FormData;
    const data: Record<string, unknown> = {};
    const files: Record<string, File[]> = {};
    for (const key of new Set(form.keys())) {
        const values = form.getAll(key);
        const strings = values.filter((v): v is string => typeof v === 'string');
        const uploads = values.filter((v): v is File => typeof v !== 'string' && v.size > 0);
        if (strings.length) data[key] = strings.length === 1 ? strings[0] : strings;
        if (uploads.length) files[key] = uploads;
    }
    return { data, files };
}
