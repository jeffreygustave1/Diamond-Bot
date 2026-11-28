import { betterAuth } from 'better-auth';

interface Env {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  APP_ORIGIN: string;
}

function createAuth(env: Env) {
  return betterAuth({
    database: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.APP_ORIGIN,
    trustedOrigins: [env.APP_ORIGIN],
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ['cf-connecting-ip'],
      },
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/health') {
      return Response.json({ ok: true, service: 'diamond-bot-api' }, {
        headers: { 'cache-control': 'no-store' },
      });
    }

    const auth = createAuth(env);
    if (url.pathname.startsWith('/api/auth/')) {
      return auth.handler(request);
    }

    if (url.pathname === '/api/me' && request.method === 'GET') {
      const session = await auth.api.getSession({ headers: request.headers });
      if (!session) {
        return Response.json({ error: 'UNAUTHORIZED' }, { status: 401, headers: { 'cache-control': 'no-store' } });
      }
      await env.DB.prepare(
        'INSERT OR IGNORE INTO profiles (user_id, display_name) VALUES (?, ?)',
      ).bind(session.user.id, session.user.name).run();
      const profile = await env.DB.prepare(
        'SELECT user_id, display_name, avatar_url, bio FROM profiles WHERE user_id = ?',
      ).bind(session.user.id).first();
      return Response.json({ user: session.user, profile }, { headers: { 'cache-control': 'no-store' } });
    }

    return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
