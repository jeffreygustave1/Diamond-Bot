# Diamond Bot — Architecture

## Product shape
Diamond Bot is a standalone public community platform. Its own website is the primary product. A separate integration API/package can later let other websites embed or connect to Diamond Bot.

## First release
1. Public landing page and sign-in entry point.
2. Authenticated member shell.
3. Create or join a community.
4. Community sidebar and text channels.
5. Real-time text messages and online presence.
6. Basic owner dashboard and role/permission model.

Music, video rooms, and advanced automation follow after identity, communities, and permissions are stable.

## Proposed stack
- Frontend: React + TypeScript + Vite.
- API: Cloudflare Workers using TypeScript.
- Durable data: Cloudflare D1 with checked-in migrations.
- Real-time coordination: Durable Objects and WebSockets.
- Voice/video prototype: WebRTC only after chat and permissions work. Peer-to-peer mesh is suitable only for small rooms; larger rooms generally need an SFU and may incur usage-based costs.
- Static frontend: Cloudflare Workers static assets.

## Music and watch parties
The first music experience can be a user-controlled browser player with a synchronized queue and playback state. This is not the same as a server-side music bot broadcasting audio into a room. Support only sources and playback methods that are technically supported and legally permitted. Watch parties should synchronize supported players or links rather than redistribute copyrighted streams.

## Security baseline
- Never commit API keys, tokens, passwords, or private credentials.
- Keep secrets in local environment variables or Cloudflare secrets; example files contain placeholders only.
- Every community-scoped operation checks membership and role permissions on the server.
- Owner actions require owner authorization.
- Rate-limit public endpoints and message creation.
- Validate user-generated content and build moderation/reporting workflows before public launch.

## Cost guardrails
- Start with local development and free-tier services where feasible.
- Check current plan limits before enabling databases, Durable Objects, storage, media, or custom domains.
- No billing upgrades, paid add-ons, or paid media providers without explicit approval.
- A free-tier prototype is not a guarantee of permanently free production hosting.

## Separation rule
Diamond Bot has its own repository, database, secrets, and deployments. It does not share Diamond Lounge source code or infrastructure.