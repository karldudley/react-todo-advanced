import { checkPassword, clearedCookie, isSignedIn, sessionCookie } from '../lib/session.js';

export default async (req, context) => {
    if (req.method === 'GET') {
        return Response.json({ signedIn: isSignedIn(context) });
    }

    if (req.method === 'POST') {
        const { password } = await req.json().catch(() => ({}));
        if (!checkPassword(password)) {
            return Response.json({ error: 'Wrong password' }, { status: 401 });
        }
        return Response.json({ signedIn: true }, { headers: { 'Set-Cookie': sessionCookie() } });
    }

    if (req.method === 'DELETE') {
        return Response.json({ signedIn: false }, { headers: { 'Set-Cookie': clearedCookie() } });
    }

    return Response.json({ error: 'Method not allowed' }, { status: 405 });
};

export const config = {
    path: '/api/auth',
    // Slows down password guessing
    rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
