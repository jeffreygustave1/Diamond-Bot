# Diamond Bot — 24/7 Voice Radio

This is a separate Windows-hosted voice process. It does not change the Cloudflare Worker, website widget, inbox, or existing slash commands.

## Stream and attribution

The default stream is MUGEN Radio: https://mugenradio.com/hls/live.m3u8

The station describes its music as lofi ambient (piano, koto, rain), not beat-heavy hip-hop. Its developer/licensing pages state that the live stream is CC BY-NC 4.0, so use it only for non-commercial community listening and retain this attribution:

**Music: MUGEN Radio (AI-generated) — https://mugenradio.com**

If the server is used commercially, obtain permission or choose a stream with a suitable commercial license.

## One-time Windows setup

1. Install Node.js LTS from https://nodejs.org/.
2. Install FFmpeg and make sure the `ffmpeg` command works in Command Prompt.
3. Download this repository, open the `voice-bot` folder in Command Prompt, and run:
   ```powershell
   npm install
   copy .env.example .env
   notepad .env
   ```
4. In the local `.env` file, enter the Discord bot token, server ID, and voice channel ID. Do not paste the token into chat or commit the `.env` file.
5. In Discord Developer Portal, ensure the bot is installed in the server and has **View Channel**, **Connect**, and **Speak** permissions for the target voice channel. The bot needs the Guilds and Guild Voice States gateway intents; these are enabled in this client.
6. Start it:
   ```powershell
   npm start
   ```

Keep the PC awake, connected to the internet, and the process running. Playback stops if the PC sleeps, shuts down, loses internet, or the process exits. To make it start automatically after Windows sign-in, create a Windows Task Scheduler task that runs `npm start` with the working directory set to this folder.

## Security

- Keep `.env` private. Never upload it, commit it, screenshot it, or send the bot token to anyone.
- Use only the bot account's token, never a user account token.
- Grant only the channel permissions listed above; do not grant Administrator.
