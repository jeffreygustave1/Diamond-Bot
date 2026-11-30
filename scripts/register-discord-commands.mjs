const applicationId = process.env.DISCORD_APPLICATION_ID;
const botToken = process.env.DISCORD_BOT_TOKEN;
if (!applicationId || !/^\\d{17,20}$/.test(applicationId)) throw new Error('Set DISCORD_APPLICATION_ID from the Discord Developer Portal.');
if (!botToken) throw new Error('Set DISCORD_BOT_TOKEN in a secure shell environment. Never commit or paste it into chat.');

const command = {
  name: 'diamond',
  description: 'DIAMOND community bot and platform',
  type: 1,
  options: [
    { type: 1, name: 'help', description: 'Show available DIAMOND commands' },
    { type: 1, name: 'status', description: 'Check the DIAMOND bot API status' },
    { type: 1, name: 'website', description: 'Get the DIAMOND platform link' },
    { type: 1, name: 'watch-catalog', description: 'Show seasonal movie collections and celebrations' },
  ],
};
const response = await fetch('https://discord.com/api/v10/applications/' + applicationId + '/commands', {
  method: 'PUT',
  headers: { authorization: 'Bot ' + botToken, 'content-type': 'application/json' },
  body: JSON.stringify([command]),
});
if (!response.ok) throw new Error('Discord command registration failed (' + response.status + '): ' + await response.text());
const commands = await response.json();
console.log('Registered ' + commands.length + ' DIAMOND slash command(s): ' + commands.map((item) => '/' + item.name).join(', '));
console.log('Subcommands: ' + (commands[0]?.options ?? []).map((item) => '/diamond ' + item.name).join(', '));
