import type { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { handleError, successResponse } from '@/lib/apiResponse';
import { requireAdmin } from '@/lib/auth';
import { ApiError } from '@/lib/errors';
import prisma from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { parse, readBody } from '@/lib/request';
import { changePasswordSchema } from '@/lib/validation/schemas';

export async function PATCH(req: NextRequest) {
    try {
        rateLimit(req, 'change-password', 10, 15 * 60_000);
        const { id } = await requireAdmin(req);
        const { data } = await readBody(req);
        const { oldPassword, newPassword } = parse(changePasswordSchema, data);

        const user = await prisma.user.findUnique({ where: { id } });
        if (!user) throw new ApiError(404, 'Admin not found.');
        if (!(await bcrypt.compare(oldPassword, user.password))) {
            throw new ApiError(400, 'Current password is incorrect.');
        }

        // Changing the password also ends other sessions' ability to refresh.
        await prisma.user.update({
            where: { id },
            data: { password: await bcrypt.hash(newPassword, 10), refreshToken: null },
        });
        return successResponse(null, 'Password updated successfully');
    } catch (error) {
        return handleError(error, 'change password');
    }
}
