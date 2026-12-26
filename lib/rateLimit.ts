import type { NextRequest } from 'next/server';
import { ApiError } from './errors';

/**
 * Fixed-window, in-memory rate limiter. Limits are per server instance, so on a
 * multi-instance or serverless host treat it as a first line of defence only.
 * The client address comes from the proxy headers set by the hosting platform.
 */
const hits = new Map<string, { count: number; resetAt: number }>();
const MAX_KEYS = 10_000;

export function rateLimit(req: NextRequest, bucket: string, limit: number, windowMs: number) {
    const ip = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
    const key = `${bucket}:${ip}`;
    const now = Date.now();

    if (hits.size >= MAX_KEYS) {
        for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
        if (hits.size >= MAX_KEYS) hits.clear();
    }

    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
        hits.set(key, { count: 1, resetAt: now + windowMs });
        return;
    }
    if (++entry.count > limit) {
        throw new ApiError(429, 'Too many requests. Please wait a few minutes and try again.');
    }
}
