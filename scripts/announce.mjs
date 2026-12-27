// Posts new and updated mods to Discord. Run by the deploy workflow:
//   node announce.mjs save       before publishing: remember the mods that are live now
//   node announce.mjs announce   after publishing: post what was added or got a new version
// Does nothing until the repository has a secret called DISCORD_WEBHOOK.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const LIST = process.env.MODS_URL ?? 'https://cobramods.com/mods.json';
const FILE = 'mods-before.json';
const MOST = 5; // never flood the channel, whatever goes wrong
const webhook = process.env.DISCORD_WEBHOOK?.trim();
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

const read = async () => {
  const res = await fetch(`${LIST}?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) return undefined;
  const list = await res.json();
  return Array.isArray(list) ? list : undefined;
};

if (!webhook) {
  console.log('No DISCORD_WEBHOOK secret, so nothing is announced.');
} else if (process.argv[2] === 'save') {
  const list = await read();
  if (list) writeFileSync(FILE, JSON.stringify(list));
  console.log(list ? `${list.length} mods are live now.` : 'There is no list on the live site yet, so this time nothing will be announced.');
} else if (existsSync(FILE)) {
  const old = readFileSync(FILE, 'utf8');
  const before = new Map(JSON.parse(old).map((m) => [m.id, m]));
  // The new version can take a moment to reach visitors, so look again for up to a minute.
  let now;
  for (let i = 0; i < 7; i++) {
    if (i) await wait(Number(process.env.WAIT ?? 10));
    now = await read();
    if (now && JSON.stringify(now) !== old) break;
  }
  const news = (now ?? []).filter((m) => !before.has(m.id) || before.get(m.id).version !== m.version);
  if (!news.length) console.log('No new mods or versions to announce.');
  for (const m of news.slice(0, MOST)) {
    const fresh = !before.has(m.id);
    const res = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: fresh ? `New ${m.category.toLowerCase()} mod: **${m.title}**` : `**${m.title}** is updated to version ${m.version}`,
        allowed_mentions: { parse: [] },
        embeds: [{
          title: m.title, url: m.url, description: m.tagline, color: 0x26b264, image: { url: m.image },
          footer: { text: [m.game, `Version ${m.version}`, m.fileSize].filter(Boolean).join('  |  ') },
        }],
      }),
    });
    // The address is a secret, so only the status is printed.
    console.log(`${m.title}: ${res.ok ? 'announced' : `Discord answered ${res.status}`}`);
    if (!res.ok) process.exitCode = 1;
    await wait(1);
  }
}
