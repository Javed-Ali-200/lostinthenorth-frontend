import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { requireAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { parse } from '@/lib/request';
import { customTripFilterSchema } from '@/lib/validation/schemas';

/** GET /api/custom-trips/admin */
export async function GET(req: NextRequest) {
    try {
        await requireAdmin(req);
        const where = parse(customTripFilterSchema, { status: req.nextUrl.searchParams.get('status') || undefined });
        const trips = await prisma.customTrip.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: { hotel: true, car: true },
        });
        return successResponse(trips, 'Custom trip requests retrieved successfully');
    } catch (error) {
        return handleError(error, 'list custom trips');
    }
}
