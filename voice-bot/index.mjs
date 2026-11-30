import "dotenv/config";
import { spawn } from "node:child_process";
import {
  Client,
  GatewayIntentBits,
  ChannelType,
  Events
} from "discord.js";
import {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
  VoiceConnectionStatus,
  StreamType,
  entersState
} from "@discordjs/voice";

const token = process.env.DISCORD_BOT_TOKEN;
const guildId = process.env.GUILD_ID;
const channelId = process.env.VOICE_CHANNEL_ID;
const streamUrl = "https://mugenradio.com/hls/live.m3u8";

if (!token || !guildId || !channelId) {
  console.error("Missing DISCORD_BOT_TOKEN, GUILD_ID, or VOICE_CHANNEL_ID in .env");
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates]
});

const player = createAudioPlayer();
let connection;
let ffmpeg;
let restartTimer;
let shuttingDown = false;

function stopStream() {
  if (ffmpeg && !ffmpeg.killed) ffmpeg.kill("SIGTERM");
  ffmpeg = undefined;
}

function startStream() {
  if (shuttingDown) return;
  stopStream();

  console.log("Starting the MUGEN Radio stream...");
  ffmpeg = spawn("ffmpeg", [
    "-hide_banner",
    "-loglevel", "warning",
    "-reconnect", "1",
    "-reconnect_streamed", "1",
    "-reconnect_delay_max", "10",
    "-i", streamUrl,
    "-vn",
    "-f", "s16le",
    "-ar", "48000",
    "-ac", "2",
    "pipe:1"
  ], { stdio: ["ignore", "pipe", "inherit"] });

  ffmpeg.on("error", (error) => {
    console.error("Could not start FFmpeg. Install FFmpeg and ensure it is on PATH.", error.message);
  });
  ffmpeg.on("close", (code) => {
    if (!shuttingDown) console.warn(`FFmpeg ended (code ${code}); playback will retry.`);
  });

  const resource = createAudioResource(ffmpeg.stdout, {
    inputType: StreamType.Raw
  });
  player.play(resource);
}

async function connectAndPlay() {
  const guild = await client.guilds.fetch(guildId);
  const channel = await guild.channels.fetch(channelId);

  if (!channel || channel.type !== ChannelType.GuildVoice) {
    throw new Error("The configured channel ID is not a standard voice channel.");
  }

  connection = joinVoiceChannel({
    channelId: channel.id,
    guildId: guild.id,
    adapterCreator: guild.voiceAdapterCreator,
    selfDeaf: true,
    selfMute: false
  });

  connection.subscribe(player);
  connection.on(VoiceConnectionStatus.Disconnected, async () => {
    try {
      await Promise.race([
        entersState(connection, VoiceConnectionStatus.Signalling, 5_000),
        entersState(connection, VoiceConnectionStatus.Connecting, 5_000)
      ]);
    } catch {
      if (!shuttingDown) {
        console.warn("Voice connection dropped; attempting to reconnect...");
        try { connection.destroy(); } catch {}
        setTimeout(() => connectAndPlay().catch(console.error), 3_000);
      }
    }
  });

  await entersState(connection, VoiceConnectionStatus.Ready, 30_000);
  console.log(`Connected to #${channel.name} in ${guild.name}.`);
  startStream();
}

player.on(AudioPlayerStatus.Idle, () => {
  if (!shuttingDown) {
    clearTimeout(restartTimer);
    restartTimer = setTimeout(startStream, 2_000);
  }
});
player.on("error", (error) => {
  console.error("Audio playback error:", error.message);
  clearTimeout(restartTimer);
  restartTimer = setTimeout(startStream, 3_000);
});

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag}.`);
  try {
    await connectAndPlay();
  } catch (error) {
    console.error("Could not join the configured voice channel:", error);
    process.exitCode = 1;
  }
});

async function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  clearTimeout(restartTimer);
  stopStream();
  try { player.stop(); } catch {}
  try { connection?.destroy(); } catch {}
  client.destroy();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

client.login(token).catch((error) => {
  console.error("Discord login failed. Check the local bot token and bot configuration.", error.message);
  process.exit(1);
});
