import type { NextRequest } from 'next/server';
import { ApiError } from './errors';
import { verifyToken } from './jwt';
import prisma from './prisma';

export interface AuthenticatedUser {
    id: string;
    email: string;
    name: string | null;
    role: string;
}

export const authenticate = async (req: NextRequest): Promise<AuthenticatedUser> => {
    const [scheme, token] = (req.headers.get('authorization') ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Authentication token is required');

    const { id } = verifyToken(token);

    // Fetch fresh so that deleted or demoted users lose access immediately.
    const user = await prisma.user.findUnique({
        where: { id },
        select: { id: true, email: true, name: true, role: true },
    });
    if (!user) throw new ApiError(401, 'User not found. Token may be invalid.');
    return user;
};

export const requireAdmin = async (req: NextRequest): Promise<AuthenticatedUser> => {
    const user = await authenticate(req);
    if (user.role !== 'ADMIN') throw new ApiError(403, 'Access denied. Admin privileges required.');
    return user;
};
