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

    if (url.pathname === '/api/communities' && (request.method === 'GET' || request.method === 'POST')) {
      const session = await auth.api.getSession({ headers: request.headers });
      if (!session) {
        return Response.json({ error: 'UNAUTHORIZED' }, { status: 401, headers: { 'cache-control': 'no-store' } });
      }

      if (request.method === 'GET') {
        const result = await env.DB.prepare(
          `SELECT c.id, c.name, c.slug, c.description, c.owner_id, cm.role, c.created_at
           FROM communities c
           INNER JOIN community_members cm ON cm.community_id = c.id
           WHERE cm.user_id = ?
           ORDER BY c.created_at DESC`,
        ).bind(session.user.id).all();
        return Response.json({ communities: result.results }, { headers: { 'cache-control': 'no-store' } });
      }

      let payload: { name?: unknown; description?: unknown };
      try {
        payload = await request.json() as { name?: unknown; description?: unknown };
      } catch {
        return Response.json({ error: 'INVALID_JSON' }, { status: 400 });
      }
      const name = typeof payload.name === 'string' ? payload.name.trim() : '';
      const description = typeof payload.description === 'string' ? payload.description.trim() : '';
      if (name.length < 2 || name.length > 60 || description.length > 280) {
        return Response.json({ error: 'INVALID_COMMUNITY_DETAILS', message: 'Name must be 2–60 characters and description 280 characters or fewer.' }, { status: 400 });
      }

      const id = crypto.randomUUID();
      const slugBase = name.toLowerCase().normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'community';
      const slug = `${slugBase}-${id.slice(0, 8)}`;
      await env.DB.batch([
        env.DB.prepare('INSERT INTO communities (id, name, slug, description, owner_id) VALUES (?, ?, ?, ?, ?)').bind(id, name, slug, description, session.user.id),
        env.DB.prepare("INSERT INTO community_members (community_id, user_id, role) VALUES (?, ?, 'owner')").bind(id, session.user.id),
        env.DB.prepare("INSERT INTO channels (id, community_id, name, description, channel_type, position) VALUES (?, ?, 'general', 'A place to start the conversation', 'text', 0)").bind(crypto.randomUUID(), id),
      ]);
      return Response.json({
        community: { id, name, slug, description, owner_id: session.user.id, role: 'owner' },
      }, { status: 201, headers: { 'cache-control': 'no-store' } });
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
