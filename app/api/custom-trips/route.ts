import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { ApiError } from '@/lib/errors';
import prisma from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { parse, readBody } from '@/lib/request';
import { uploadImages } from '@/lib/storage';
import { createCustomTripSchema } from '@/lib/validation/schemas';

/** POST /api/custom-trips — guest request. Price and status are set by the team, never the client. */
export async function POST(req: NextRequest) {
    try {
        rateLimit(req, 'custom-trip', 5, 10 * 60_000);
        const { data, files } = await readBody(req);
        const { hotelId, carId, startDate, ...trip } = parse(createCustomTripSchema, data);
        if ((files.image?.length ?? 0) > 1) throw new ApiError(422, 'Attach a single image.');
        const [image] = files.image ? await uploadImages(files.image, 'custom-trips') : [];

        const created = await prisma.customTrip.create({
            data: {
                ...trip,
                startDate: startDate ? new Date(startDate) : null,
                image: image ?? null,
                hotel: hotelId ? { connect: { id: hotelId } } : undefined,
                car: carId ? { connect: { id: carId } } : undefined,
            },
        });
        return successResponse(created, 'Custom trip request submitted successfully', 201);
    } catch (error) {
        return handleError(error, 'create custom trip');
    }
}
