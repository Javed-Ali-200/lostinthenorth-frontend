import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { ApiError } from '@/lib/errors';
import prisma from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { parse } from '@/lib/request';
import { trackBookingSchema } from '@/lib/validation/schemas';

/** GET /api/bookings/track — a guest looks up a booking by reference and e-mail. */
export async function GET(req: NextRequest) {
    try {
        rateLimit(req, 'track', 20, 10 * 60_000);
        const query = req.nextUrl.searchParams;
        if (!query.get('bookingNumber') || !query.get('email')) {
            throw new ApiError(400, 'Booking reference and email are required');
        }
        const { bookingNumber, email } = parse(trackBookingSchema, Object.fromEntries(query));

        const booking = await prisma.booking.findFirst({
            where: {
                bookingNumber: bookingNumber.toUpperCase(),
                customerEmail: { equals: email, mode: 'insensitive' },
            },
            include: {
                tour: true,
                hotel: true,
                car: true,
                offer: true,
                trekking: true,
                // Gateway identifiers stay server-side.
                payment: { select: { amount: true, currency: true, status: true, paymentMethod: true } },
            },
        });
        if (!booking) throw new ApiError(404, 'Booking not found with provided reference and email.');

        return successResponse(booking, 'Booking found successfully');
    } catch (error) {
        return handleError(error, 'track booking');
    }
}
