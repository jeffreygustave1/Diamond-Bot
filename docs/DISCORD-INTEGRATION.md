# Discord server installation

The API currently has a signed Discord interactions endpoint and a basic `/diamond` slash command. The Discord application itself still needs to be created/configured and the live handshake verified. Once that one-time setup is complete, server owners can install Diamond Bot using an OAuth2 invite link.

## One-time application setup

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and create an application named **Diamond Bot** (or select the existing Diamond Bot application if one already exists).
2. In **General Information**, copy the **Application ID** and **Public Key**.
3. In **Bot**, add a bot user and reset/copy its token. Treat the token like a password: never paste it into ChatGPT, source code, screenshots, or frontend environment variables.
4. Under **Installation**, enable **Guild Install** and add the `bot` and `applications.commands` scopes. The initial slash-command-only version needs no Administrator permission and no message-content, members, or presence privileged intents.
5. Configure the production Worker variable `DISCORD_PUBLIC_KEY` with the application's Public Key. Keep the production API endpoint as:
   `https://diamond-bot-api.jeffreygustave1.workers.dev/api/discord/interactions`
6. In **General Information → Interactions Endpoint URL**, enter that URL and save. Discord must accept its signed PING/PONG validation.
7. Register the global slash command by running the repository helper from a secure local shell:
   ```sh
   DISCORD_APPLICATION_ID="YOUR_APPLICATION_ID" DISCORD_BOT_TOKEN="YOUR_BOT_TOKEN" node scripts/register-discord-commands.mjs
   ```
   Do not commit a `.env` file containing the token. The helper replaces the global `/diamond` command definition.

## Server invite link

After the application exists, replace `APPLICATION_ID` in this URL with its numeric Application ID:

```
https://discord.com/oauth2/authorize?client_id=APPLICATION_ID&scope=bot%20applications.commands&permissions=0
```

Open the resulting link, choose the target server, review the requested scopes, and authorize. The first version responds to `/diamond help`, `/diamond status`, and `/diamond website`.

## Current boundaries

This first Discord release is a slash-command integration only. It does not yet relay server chat messages, synchronize Discord membership with Diamond Bot accounts, or support voice/video. Do not request Administrator or privileged gateway intents for the current feature set. Verify the application endpoint and command registration before inviting external servers.

## Automated tests

GitHub Actions tests signed PING, the slash-command replies, invalid signatures, and stale timestamps using temporary test keys. These tests do not substitute for creating and validating the real Discord application.

## Official references

- https://discord.com/developers/applications
- https://docs.discord.com/developers/platform/oauth2-and-permissions
- https://docs.discord.com/developers/interactions/receiving-and-responding
- https://docs.discord.com/developers/interactions/application-commands


## Diamond Bot profile images

The repository's `public/diamond.gif` is used for the animated bot avatar. The profile-image workflow prepares a square animated GIF for the bot avatar and a square PNG from the GIF's first frame for the application icon, then updates both through Discord's authenticated API using the `DISCORD_BOT_TOKEN` GitHub Actions secret. It verifies the returned bot avatar hash is animated and that the application icon was saved. The token is never written to logs or repository files.
