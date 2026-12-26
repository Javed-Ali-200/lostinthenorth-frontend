import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { requireAdmin } from '@/lib/auth';
import { ApiError } from '@/lib/errors';
import prisma from '@/lib/prisma';

/** GET /api/bookings/admin/[id] */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        await requireAdmin(req);
        const { id } = await params;
        const booking = await prisma.booking.findUnique({
            where: { id },
            include: { tour: true, hotel: true, car: true, offer: true, payment: true, trekking: true },
        });
        if (!booking) throw new ApiError(404, 'Booking not found.');
        return successResponse(booking, 'Booking retrieved successfully');
    } catch (error) {
        return handleError(error, 'get booking');
    }
}
