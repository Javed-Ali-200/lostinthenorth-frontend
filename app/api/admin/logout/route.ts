import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { hashToken, verifyRefreshToken } from '@/lib/jwt';
import prisma from '@/lib/prisma';
import { parse, readBody } from '@/lib/request';
import { refreshSchema } from '@/lib/validation/schemas';

/** POST /api/admin/logout — revoke the stored refresh token. Works after the access token expires. */
export async function POST(req: NextRequest) {
    try {
        const { data } = await readBody(req);
        const { refreshToken } = parse(refreshSchema, data);
        const { id } = verifyRefreshToken(refreshToken);
        await prisma.user.updateMany({
            where: { id, refreshToken: hashToken(refreshToken) },
            data: { refreshToken: null },
        });
        return successResponse(null, 'Logged out');
    } catch (error) {
        return handleError(error, 'admin logout');
    }
}
