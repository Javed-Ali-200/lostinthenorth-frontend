import { createHash, randomUUID, timingSafeEqual } from 'crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { ApiError } from './errors';

export interface TokenPayload {
    id: string;
    email: string;
    role: string;
}

type TokenType = 'access' | 'refresh';

const REFRESH_EXPIRES_IN = '7d';

// Read lazily so that `next build` does not require the secret.
const getSecret = (): string => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not configured.');
    return secret;
};

const sign = (payload: TokenPayload, type: TokenType, options: SignOptions) =>
    jwt.sign({ ...payload, type }, getSecret(), { ...options, jwtid: randomUUID() });

const verify = (token: string, type: TokenType): TokenPayload => {
    const decoded = jwt.verify(token, getSecret(), { algorithms: ['HS256'] }) as TokenPayload & { type?: TokenType };
    if (decoded.type !== type) throw new ApiError(401, 'Invalid token');
    return decoded;
};

export const generateToken = (payload: TokenPayload) =>
    sign(payload, 'access', { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'] });

export const generateRefreshToken = (payload: TokenPayload) =>
    sign(payload, 'refresh', { expiresIn: REFRESH_EXPIRES_IN });

export const verifyToken = (token: string) => verify(token, 'access');
export const verifyRefreshToken = (token: string) => verify(token, 'refresh');

// SHA-256, not bcrypt: bcrypt ignores everything after 72 bytes, which all of a user's JWTs share.
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export const tokenMatchesHash = (token: string, hash: string) => {
    const actual = Buffer.from(hashToken(token));
    const expected = Buffer.from(hash);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
};
