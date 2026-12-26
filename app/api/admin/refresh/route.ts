import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { ApiError } from '@/lib/errors';
import { generateRefreshToken, generateToken, hashToken, tokenMatchesHash, verifyRefreshToken } from '@/lib/jwt';
import prisma from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { parse, readBody } from '@/lib/request';
import { refreshSchema } from '@/lib/validation/schemas';

export async function POST(req: NextRequest) {
    try {
        rateLimit(req, 'refresh', 60, 15 * 60_000);
        const { data } = await readBody(req);
        const { refreshToken: presented } = parse(refreshSchema, data);

        const { id } = verifyRefreshToken(presented);
        const user = await prisma.user.findUnique({ where: { id } });
        if (!user?.refreshToken || user.role !== 'ADMIN' || !tokenMatchesHash(presented, user.refreshToken)) {
            throw new ApiError(401, 'Invalid refresh token.');
        }

        const payload = { id: user.id, email: user.email, role: user.role };
        const token = generateToken(payload);
        const refreshToken = generateRefreshToken(payload);
        await prisma.user.update({ where: { id: user.id }, data: { refreshToken: hashToken(refreshToken) } });

        return successResponse({ token, refreshToken }, 'Token refreshed');
    } catch (error) {
        return handleError(error, 'refresh token');
    }
}
