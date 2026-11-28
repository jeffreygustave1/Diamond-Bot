# Discord integration (slash-command foundation)

Diamond Bot uses Discord's HTTP interactions endpoint for its first integration stage. This avoids a permanent Gateway connection and does not request message-content, member, or presence privileged intents.

## Implemented
- POST /api/discord/interactions validates Discord Ed25519 signatures against the raw request body.
- Missing/invalid signatures and timestamps more than five minutes from now are rejected.
- Signed Discord PING requests receive the required PONG.
- The /diamond command provides help, status, and website subcommands. Replies are ephemeral.
- The runtime handler needs the Discord application public key, not a bot token.
- Community linking, membership synchronization, message relaying, and voice integration are not enabled yet.

## Configure the Discord application later
1. Create an application in the Discord Developer Portal: https://discord.com/developers/applications
2. Copy its Application ID and Public Key. Never share or commit a bot token.
3. Configure DISCORD_PUBLIC_KEY as a Cloudflare Worker variable and set APP_ORIGIN to the eventual Diamond Bot website origin.
4. Set the Interactions Endpoint URL to https://YOUR-API-HOST/api/discord/interactions. Discord sends a signed PING to validate it.
5. When ready to register commands, set DISCORD_APPLICATION_ID and DISCORD_BOT_TOKEN in a secure local environment and run node scripts/register-discord-commands.mjs.
6. Install the application to the target server with only the required command scope. The initial slash-command stage does not need Administrator or channel permissions.

Do not install it in THE AGENTS until the production endpoint is deployed, the Developer Portal handshake succeeds, and command registration is verified.

## Command registration
The helper uses Discord API v10 and replaces the global /diamond command definition. It requires DISCORD_APPLICATION_ID and DISCORD_BOT_TOKEN in the shell environment. Keep the token in a secret manager; never put it in frontend variables, repository files, screenshots, or chat.

## Automated verification
GitHub Actions creates a temporary Ed25519 key pair for each run and tests PING, all three slash-command replies, invalid signatures, and stale timestamps against the local Worker. The private key exists only on the CI runner.

## Official Discord references
- https://docs.discord.com/developers/interactions/overview
- https://docs.discord.com/developers/interactions/receiving-and-responding
- https://docs.discord.com/developers/interactions/application-commands