import { readFile } from "node:fs/promises";

const token = process.env.DISCORD_BOT_TOKEN;
if (!token) throw new Error("DISCORD_BOT_TOKEN is not configured.");

const avatarBytes = await readFile("/tmp/diamond-bot-avatar.gif");
const iconBytes = await readFile("/tmp/diamond-bot-app-icon.png");

async function discord(path, method, body) {
  const response = await fetch(`https://discord.com/api/v10${path}`, {
    method,
    headers: {
      Authorization: `Bot ${token}`,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    const message = payload?.message || response.statusText;
    throw new Error(`Discord API ${method} ${path} failed (${response.status}): ${message}`);
  }
  return payload;
}

const avatarUpdate = await discord("/users/@me", "PATCH", {
  avatar: `data:image/gif;base64,${avatarBytes.toString("base64")}`,
});
const avatarCheck = await discord("/users/@me", "GET");
if (!avatarCheck?.avatar) throw new Error("Discord did not return a bot avatar after the update.");

const appUpdate = await discord("/applications/@me", "PATCH", {
  icon: `data:image/png;base64,${iconBytes.toString("base64")}`,
});
const appCheck = await discord("/applications/@me", "GET");
if (!appCheck?.icon) throw new Error("Discord did not return an application icon after the update.");

const animated = avatarCheck.avatar.startsWith("a_");
console.log(JSON.stringify({
  botUsername: avatarCheck.username,
  botAvatarUpdated: true,
  botAvatarAnimated: animated,
  botAvatarHash: avatarCheck.avatar,
  applicationName: appCheck.name,
  applicationIconUpdated: true,
  applicationIconHash: appCheck.icon,
}, null, 2));

if (!animated) {
  throw new Error("Discord accepted the avatar but returned a non-animated avatar hash. The live avatar may not be animated.");
}
