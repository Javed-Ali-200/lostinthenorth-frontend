import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { requireAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { parse, readBody } from '@/lib/request';
import { bookingStatusSchema } from '@/lib/validation/schemas';

/** PATCH /api/bookings/admin/[id]/status */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        await requireAdmin(req);
        const { id } = await params;
        const { data } = await readBody(req);
        // A missing record raises Prisma P2025, reported as 404.
        const booking = await prisma.booking.update({ where: { id }, data: parse(bookingStatusSchema, data) });
        return successResponse(booking, 'Booking status updated successfully');
    } catch (error) {
        return handleError(error, 'update booking status');
    }
}
