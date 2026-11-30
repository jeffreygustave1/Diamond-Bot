# Diamond Bot API

This Worker owns Diamond Bot authentication and application APIs. It is separate from Diamond Lounge.

## Local setup

1. Install dependencies from the repository root: `npm install`.
2. Copy `worker/.dev.vars.example` to `worker/.dev.vars` and replace the placeholder with a long random secret.
3. Create a local D1 database and apply migrations:
   `npx wrangler d1 migrations apply diamond-bot-db --local --config worker/wrangler.toml`
4. Start the API: `npm run dev:api` (default: http://localhost:8787).
5. In another terminal, start the web app: `npm run dev`. Set `VITE_API_URL=http://localhost:8787` in the root `.env`.

The health endpoint is `GET /api/health`. Better Auth endpoints are mounted at `/api/auth/*`; the signed-in account endpoint is `GET /api/me`.

## Website installation API (source implemented; not deployed)

Apply migration `0008_multi_tenant_sites.sql` before using these routes. All `/api/sites` management routes require a signed-in Diamond Bot account and are scoped to that account:

- `POST /api/sites` with `{ "name": "My site", "origin": "https://example.com" }` creates an installation. The response includes `public_site_key` exactly once; copy it immediately.
- `GET /api/sites` lists only the current account's installations and never returns full keys.
- `PATCH /api/sites/:siteId` updates the name, origin, welcome message, theme color, or enabled state.
- `DELETE /api/sites/:siteId` disables the installation.
- `POST /api/sites/:siteId/rotate-key` invalidates the old key and returns a replacement once.
- `GET /api/widget/config?site_key=...` returns public display settings only when the browser `Origin` exactly matches the registered origin.

Public site keys are not private credentials. Only their SHA-256 hashes are stored. The current configuration endpoint is read-only; chat conversations, message sending, the embeddable widget, domain verification, rate limits/quotas, and AI replies are not implemented yet. Do not deploy this as a public chat service until those controls are complete and the API is tested.

## Before deployment

- Create a dedicated D1 database named `diamond-bot-db` in the Cloudflare account that will host Diamond Bot. Do not reuse Diamond Lounge's database.
- Configure the GitHub repository's Actions variables: `CLOUDFLARE_ACCOUNT_ID`, `DIAMOND_BOT_D1_DATABASE_ID`, and `DIAMOND_BOT_APP_ORIGIN` (the final HTTPS website origin).
- Configure GitHub Actions secrets: `CLOUDFLARE_API_TOKEN` (scoped to Workers Scripts and D1 for this account) and `DIAMOND_BOT_BETTER_AUTH_SECRET` (a fresh random secret, at least 32 bytes).
- Run the manual workflow `.github/workflows/deploy-worker.yml` and type `DEPLOY` only after confirming the D1 ID and app origin. It applies the reviewed remote migrations, sets the auth secret, and deploys the API Worker.
- Configure `DISCORD_PUBLIC_KEY` as a repository Actions variable only after the Discord application has been created. It is public-key material, not a bot token.
- Configure a transactional email provider and email verification/password-reset delivery before public launch.
- Do not deploy or enable paid services without explicit approval.

## Account security

Better Auth handles password hashing and session management. Passwords must be at least 12 characters. The initial scaffold intentionally does not send verification or password-reset emails yet; the UI tells users this. Do not treat this as production-ready account recovery.
