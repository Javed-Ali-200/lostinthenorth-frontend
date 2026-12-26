import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { ApiError } from './errors';

export const successResponse = (
    data: unknown = null,
    message = 'Success',
    statusCode = 200,
    extra: Record<string, unknown> = {},
) => NextResponse.json({ success: true, message, data, ...extra }, { status: statusCode });

export const errorResponse = (message = 'Error', statusCode = 500, errors: unknown = null) =>
    NextResponse.json(
        { success: false, message, ...(errors ? { errors } : {}) },
        { status: statusCode },
    );

/**
 * Map any thrown value to an HTTP response. Only `ApiError` messages reach the client;
 * everything unexpected is logged server-side and replaced with a generic message.
 */
export const handleError = (error: unknown, context: string) => {
    if (error instanceof ApiError) {
        return errorResponse(error.message, error.status, error.errors);
    }
    if (error instanceof TokenExpiredError) return errorResponse('jwt expired', 401);
    if (error instanceof JsonWebTokenError) return errorResponse('Invalid token', 401);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') return errorResponse('Record not found.', 404);
        if (error.code === 'P2003') return errorResponse('A referenced record does not exist.', 400);
    }

    console.error(`[api] ${context}`, error);
    return errorResponse('Something went wrong. Please try again.', 500);
};
