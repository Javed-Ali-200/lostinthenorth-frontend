import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { createBooking } from '@/lib/bookings';
import { rateLimit } from '@/lib/rateLimit';
import { parse, readBody } from '@/lib/request';
import { createBookingSchema } from '@/lib/validation/schemas';

/** POST /api/bookings — guest booking, no authentication. */
export async function POST(req: NextRequest) {
    try {
        rateLimit(req, 'booking', 10, 10 * 60_000);
        const { data } = await readBody(req);
        const booking = await createBooking(parse(createBookingSchema, data));
        return successResponse(booking, 'Booking created successfully', 201);
    } catch (error) {
        return handleError(error, 'create booking');
    }
}
