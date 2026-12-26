import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { requireAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { parse, readBody } from '@/lib/request';
import { uploadImages } from '@/lib/storage';
import { updateCustomTripSchema } from '@/lib/validation/schemas';

const relation = (id: string | null | undefined) =>
    id === undefined ? undefined : id ? { connect: { id } } : { disconnect: true };

/** PATCH /api/custom-trips/admin/[id] — status, notes, price and linked services. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        await requireAdmin(req);
        const { id } = await params;
        const { data, files } = await readBody(req);
        const { hotelId, carId, image, posterImage, ...changes } = parse(updateCustomTripSchema, data);
        const [uploaded] = files.image ? await uploadImages(files.image.slice(0, 1), 'custom-trips') : [];

        const trip = await prisma.customTrip.update({
            where: { id },
            data: {
                ...changes,
                image: uploaded ?? image ?? posterImage,
                hotel: relation(hotelId),
                car: relation(carId),
            },
        });
        return successResponse(trip, 'Custom trip updated successfully');
    } catch (error) {
        return handleError(error, 'update custom trip');
    }
}
