import { Prisma } from '@prisma/client';
import type { z } from 'zod';
import { ApiError } from './errors';
import prisma from './prisma';
import { calculateTotal, countDays } from './pricing';
import type { createBookingSchema } from './validation/schemas';

type NewBooking = z.output<typeof createBookingSchema>;
type Tx = Prisma.TransactionClient;

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_NUMBER_ATTEMPTS = 8;

function assertBookable<T extends { available: boolean }>(record: T | null, label: string): T {
    if (!record) throw new ApiError(404, `${label} not found.`);
    if (!record.available) throw new ApiError(400, `${label} is not available.`);
    return record;
}

function assertGroupSize(people: number, max: number) {
    if (people > max) throw new ApiError(400, `This trip takes at most ${max} people.`);
}

async function priceBooking(tx: Tx, input: NewBooking) {
    const { serviceType, serviceId: id, numberOfPeople: people, addOns } = input;
    const days = countDays(input.startDate, input.endDate);
    const quote = (unitPrice: number, discountPercent?: number) =>
        calculateTotal({ serviceType, unitPrice, days, people, addOns, discountPercent });

    switch (serviceType) {
        case 'TOUR': {
            const tour = assertBookable(await tx.tour.findUnique({ where: { id } }), 'Tour');
            assertGroupSize(people, tour.maxGroupSize);
            return { totalPrice: quote(tour.price), relation: { tourId: id } };
        }
        case 'TREKKING': {
            const trek = assertBookable(await tx.trekking.findUnique({ where: { id } }), 'Trekking');
            assertGroupSize(people, trek.maxGroupSize);
            return { totalPrice: quote(trek.price), relation: { trekkingId: id } };
        }
        case 'HOTEL': {
            const hotel = assertBookable(await tx.hotel.findUnique({ where: { id } }), 'Hotel');
            return { totalPrice: quote(hotel.pricePerNight), relation: { hotelId: id } };
        }
        case 'CAR': {
            const car = assertBookable(await tx.car.findUnique({ where: { id } }), 'Car');
            return { totalPrice: quote(car.pricePerDay), relation: { carId: id } };
        }
        case 'OFFER': {
            const offer = await tx.offer.findUnique({ where: { id } });
            if (!offer) throw new ApiError(404, 'Offer not found.');
            if (!offer.active || (offer.validUntil && offer.validUntil.getTime() < Date.now())) {
                throw new ApiError(400, 'Offer is no longer active.');
            }
            return { totalPrice: quote(offer.price, offer.discount), relation: { offerId: id } };
        }
    }
}

async function nextBookingNumber(tx: Tx, attempt: number) {
    const prefix = `LIN-${new Date().getFullYear()}-`;
    const latest = await tx.booking.findFirst({
        where: { bookingNumber: { startsWith: prefix } },
        orderBy: [{ createdAt: 'desc' }, { bookingNumber: 'desc' }],
        select: { bookingNumber: true },
    });
    const last = latest ? parseInt(latest.bookingNumber.slice(prefix.length), 10) || 0 : 0;
    return `${prefix}${String(last + 1 + attempt).padStart(4, '0')}`;
}

const isDuplicateNumber = (error: unknown) =>
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

export async function createBooking(input: NewBooking) {
    const startDate = new Date(input.startDate);
    const endDate = new Date(input.endDate);
    // One day of slack: visitors west of UTC are still on "yesterday".
    const earliest = new Date().setUTCHours(0, 0, 0, 0) - DAY_MS;
    if (startDate.getTime() < earliest) throw new ApiError(400, 'Start date cannot be in the past.');
    if (endDate <= startDate) throw new ApiError(400, 'End date must be after start date.');

    // Booking numbers are unique; if a concurrent request takes one, try the next.
    for (let attempt = 0; ; attempt++) {
        try {
            return await prisma.$transaction(async (tx) => {
                const { totalPrice, relation } = await priceBooking(tx, input);
                return tx.booking.create({
                    data: {
                        bookingNumber: await nextBookingNumber(tx, attempt),
                        customerName: input.customerName,
                        customerEmail: input.customerEmail,
                        customerPhone: input.customerPhone,
                        serviceType: input.serviceType,
                        serviceId: input.serviceId,
                        startDate,
                        endDate,
                        totalPrice,
                        numberOfPeople: input.numberOfPeople,
                        specialRequests: input.specialRequests || null,
                        addOns: input.serviceType === 'CAR' ? input.addOns : [],
                        ...relation,
                    },
                });
            });
        } catch (error) {
            if (!isDuplicateNumber(error) || attempt >= MAX_NUMBER_ATTEMPTS) throw error;
        }
    }
}
