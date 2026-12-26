import type { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { handleError, successResponse } from '@/lib/apiResponse';
import { ApiError } from '@/lib/errors';
import { generateRefreshToken, generateToken, hashToken } from '@/lib/jwt';
import prisma from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { parse, readBody } from '@/lib/request';
import { loginSchema } from '@/lib/validation/schemas';

// Compared against when the e-mail is unknown, so response time does not reveal which accounts exist.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', 10);

export async function POST(req: NextRequest) {
    try {
        rateLimit(req, 'login', 10, 15 * 60_000);
        const { data } = await readBody(req);
        const { email, password } = parse(loginSchema, data);

        const user = await prisma.user.findUnique({ where: { email } });
        const passwordOk = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
        if (!user || !passwordOk) throw new ApiError(401, 'Invalid email or password.');
        if (user.role !== 'ADMIN') throw new ApiError(403, 'Access denied. Admin privileges required.');

        const payload = { id: user.id, email: user.email, role: user.role };
        const token = generateToken(payload);
        const refreshToken = generateRefreshToken(payload);
        await prisma.user.update({ where: { id: user.id }, data: { refreshToken: hashToken(refreshToken) } });

        const admin = { id: user.id, email: user.email, name: user.name, role: user.role };
        return successResponse({ token, refreshToken, admin }, 'Login successful');
    } catch (error) {
        return handleError(error, 'admin login');
    }
}
