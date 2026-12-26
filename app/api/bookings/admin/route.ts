import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { requireAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { parse } from '@/lib/request';
import { bookingFilterSchema } from '@/lib/validation/schemas';

const serviceName = { select: { id: true, name: true } } as const;
const serviceTitle = { select: { id: true, title: true } } as const;

/** GET /api/bookings/admin — all bookings. `page`/`limit` paginate. */
export async function GET(req: NextRequest) {
    try {
        await requireAdmin(req);
        const query = req.nextUrl.searchParams;
        const where = parse(bookingFilterSchema, {
            status: query.get('status') || undefined,
            serviceType: query.get('serviceType') || undefined,
        });
        const paginate = query.has('page') || query.has('limit');
        const page = Math.max(1, Math.trunc(Number(query.get('page'))) || 1);
        const limit = Math.min(100, Math.max(1, Math.trunc(Number(query.get('limit'))) || 20));

        const [bookings, total] = await Promise.all([
            prisma.booking.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                // The list only needs service names; GET /[id] returns full records.
                include: {
                    tour: serviceTitle,
                    trekking: serviceTitle,
                    offer: serviceTitle,
                    hotel: serviceName,
                    car: serviceName,
                },
                ...(paginate ? { skip: (page - 1) * limit, take: limit } : {}),
            }),
            paginate ? prisma.booking.count({ where }) : 0,
        ]);

        return successResponse(
            bookings,
            'Bookings retrieved successfully',
            200,
            paginate ? { pagination: { page, limit, total, pages: Math.ceil(total / limit) } } : {},
        );
    } catch (error) {
        return handleError(error, 'list bookings');
    }
}
