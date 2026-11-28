const applicationId = process.env.DISCORD_APPLICATION_ID;
const botToken = process.env.DISCORD_BOT_TOKEN;
if (!applicationId || !/^\\d{17,20}$/.test(applicationId)) throw new Error('Set DISCORD_APPLICATION_ID from the Discord Developer Portal.');
if (!botToken) throw new Error('Set DISCORD_BOT_TOKEN in a secure shell environment. Never commit or paste it into chat.');
const command = { name: 'diamond', description: 'Connect to the Diamond Bot platform', type: 1, options: [
  { type: 1, name: 'help', description: 'Show Diamond Bot commands' },
  { type: 1, name: 'status', description: 'Check the Diamond Bot Discord connection' },
  { type: 1, name: 'website', description: 'Get the Diamond Bot website link' },
] };
const response = await fetch('https://discord.com/api/v10/applications/' + applicationId + '/commands', { method: 'PUT', headers: { authorization: 'Bot ' + botToken, 'content-type': 'application/json' }, body: JSON.stringify([command]) });
if (!response.ok) throw new Error('Discord command registration failed (' + response.status + '): ' + await response.text());
const commands = await response.json();
console.log('Registered ' + commands.length + ' Diamond Bot slash command(s): ' + commands.map((item) => '/' + item.name).join(', ') + '.');