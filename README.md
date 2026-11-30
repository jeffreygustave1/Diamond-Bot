# Diamond Bot

An independent public community platform with its own website, account system, database, and backend. Diamond Bot is designed to support third-party website integrations and platform adapters such as Discord.

## Current build

- Responsive React + TypeScript web shell.
- Dedicated Cloudflare Worker API scaffold.
- Better Auth email/password account foundation with database-backed sessions.
- Cloudflare D1 migrations for authentication, profiles, communities, memberships, channels, messages, and isolated website installations.
- Initial multi-tenant site-management API: owner-scoped site registration/listing, settings updates, disable/key rotation, hashed public site keys, exact-origin public configuration lookup, and a daily configuration-request counter.
- The original animated Diamond GIF copied from Diamond Lounge into this repository as `public/diamond.gif`.

See [the architecture](docs/ARCHITECTURE.md), [multi-platform integration plan](docs/PLATFORM-INTEGRATIONS.md), [Discord integration](docs/DISCORD-INTEGRATION.md), and [API setup](worker/README.md).

**Important:** the new website-installation API is committed but not deployed or runtime-tested. The embeddable chat widget, dashboard UI, conversation/message endpoints, domain verification, rate limiting, and AI response service are not implemented yet. Email verification and password-reset delivery must be configured before public launch. No Cloudflare resources or paid services have been created or enabled.
