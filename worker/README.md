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

## Before deployment

- Create a new D1 database specifically for Diamond Bot and replace the placeholder `database_id` in this file with its ID.
- Set the production `APP_ORIGIN` to the final Diamond Bot origin.
- Set `BETTER_AUTH_SECRET` with `npx wrangler secret put BETTER_AUTH_SECRET --config worker/wrangler.toml`.
- Apply remote migrations only after reviewing the target database: `npx wrangler d1 migrations apply diamond-bot-db --remote --config worker/wrangler.toml`.
- Configure a transactional email provider and email verification/password-reset delivery before public launch.
- Do not deploy or enable paid services without explicit approval.

## Account security

Better Auth handles password hashing and session management. Passwords must be at least 12 characters. The initial scaffold intentionally does not send verification or password-reset emails yet; the UI tells users this. Do not treat this as production-ready account recovery.
