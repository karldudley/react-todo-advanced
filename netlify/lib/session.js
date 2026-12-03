import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'session';
const MAX_AGE = 60 * 60 * 24 * 90;
const COOKIE_FLAGS = 'Path=/; HttpOnly; Secure; SameSite=Strict';

const sign = (value) => {
    const secret = process.env.SESSION_SECRET;
    if (!secret) throw new Error('SESSION_SECRET is not set');
    return createHmac('sha256', secret).update(value).digest('base64url');
};

// Hashing first gives equal lengths, so the comparison takes the same time
const safeEqual = (a, b) => {
    const hash = (value) => createHmac('sha256', 'compare').update(value).digest();
    return timingSafeEqual(hash(a), hash(b));
};

export const checkPassword = (password) => {
    const appPassword = process.env.APP_PASSWORD;
    return Boolean(appPassword) && typeof password === 'string' && safeEqual(password, appPassword);
};

// The cookie holds its expiry time and a signature of it
export const sessionCookie = () => {
    const expires = String(Date.now() + MAX_AGE * 1000);
    return `${COOKIE_NAME}=${expires}.${sign(expires)}; Max-Age=${MAX_AGE}; ${COOKIE_FLAGS}`;
};

export const clearedCookie = () => `${COOKIE_NAME}=; Max-Age=0; ${COOKIE_FLAGS}`;

export const isSignedIn = (context) => {
    const [expires, signature] = context.cookies.get(COOKIE_NAME)?.split('.') ?? [];
    if (!expires || !signature) return false;
    return safeEqual(signature, sign(expires)) && Number(expires) > Date.now();
};
