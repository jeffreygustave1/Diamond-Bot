# Diamond Bot

An independent public community platform with its own website, account system, database, and backend. Diamond Bot is designed to support third-party website integrations and platform adapters such as Discord.

## Current build

- Responsive React + TypeScript web shell.
- Dedicated Cloudflare Worker API scaffold.
- Better Auth email/password account foundation with database-backed sessions.
- Cloudflare D1 migration for authentication, profiles, communities, memberships, channels, and messages.
- The original animated Diamond GIF copied from Diamond Lounge into this repository as `public/diamond.gif`.

See [the architecture](docs/ARCHITECTURE.md), [multi-platform integration plan](docs/PLATFORM-INTEGRATIONS.md), [Discord integration](docs/DISCORD-INTEGRATION.md), and [API setup](worker/README.md).

**Important:** the backend is scaffolded but has not been deployed or runtime-tested. The public multi-tenant website widget and API are not implemented yet. Email verification and password-reset delivery must be configured before public launch. No Cloudflare resources or paid services have been created or enabled.
