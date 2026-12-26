import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { requireAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';

/** GET /api/admin/stats — record counts for the dashboard. */
export async function GET(req: NextRequest) {
    try {
        await requireAdmin(req);
        const [tours, trekkings, hotels, cars, bookings, pendingBookings, customTrips] = await Promise.all([
            prisma.tour.count(),
            prisma.trekking.count(),
            prisma.hotel.count(),
            prisma.car.count(),
            prisma.booking.count(),
            prisma.booking.count({ where: { status: 'PENDING' } }),
            prisma.customTrip.count(),
        ]);
        return successResponse(
            { tours, trekkings, hotels, cars, bookings, pendingBookings, customTrips },
            'Statistics retrieved',
        );
    } catch (error) {
        return handleError(error, 'admin stats');
    }
}
