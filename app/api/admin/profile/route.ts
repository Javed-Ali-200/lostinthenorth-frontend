import type { NextRequest } from 'next/server';
import { handleError, successResponse } from '@/lib/apiResponse';
import { requireAdmin } from '@/lib/auth';
import { ApiError } from '@/lib/errors';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
    try {
        const { id } = await requireAdmin(req);
        const admin = await prisma.user.findUnique({
            where: { id },
            select: { id: true, email: true, name: true, role: true, createdAt: true },
        });
        if (!admin) throw new ApiError(404, 'Admin not found.');
        return successResponse(admin, 'Profile retrieved');
    } catch (error) {
        return handleError(error, 'admin profile');
    }
}
