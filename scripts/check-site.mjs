// Checks the live site: pages, pictures for sharing, 3D models, the PDF and the Discord invite.
// Runs every week (.github/workflows/check-site.yml). When something is wrong, the run fails
// and GitHub emails the owner. Run it yourself with:  node scripts/check-site.mjs
import { readFileSync } from 'node:fs';

const SITE = process.env.SITE ?? 'https://cobramods.com';
const problems = [];
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

/** Tries three times, so a short hiccup doesn't raise the alarm. */
async function get(url) {
  let last;
  for (let i = 0; i < 3; i++) {
    if (i) await wait(Number(process.env.WAIT ?? 10));
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (res.ok) return res;
      last = `answered ${res.status}`;
      if (res.status === 404) break;
    } catch (e) {
      last = e.name === 'TimeoutError' ? 'took too long' : 'could not be reached';
    }
  }
  problems.push(`${url} ${last}`);
}

const pages = ['/', '/mods/', '/whats-new/', '/ar/', '/install-guide/', '/about/', '/admin/', '/cobra-mods-installation-guide.pdf', '/sitemap-index.xml'];
for (const p of pages) await get(SITE + p);

const mods = await (await get(`${SITE}/mods.json`))?.json();
for (const m of mods ?? []) {
  const html = await (await get(m.url))?.text();
  await get(m.image);
  const model = html?.match(/data-src="([^"]+model\.glb[^"]*)"/)?.[1];
  if (model) await get(new URL(model.replaceAll('&amp;', '&'), SITE).href);
}

// Invites can expire or be deleted. Discord says so at this public address.
const { discord } = JSON.parse(readFileSync(new URL('../src/links.json', import.meta.url), 'utf8'));
const code = discord?.match(/(?:discord\.gg|discord\.com\/invite)\/([\w-]+)/)?.[1];
if (code) {
  const api = process.env.DISCORD_API ?? 'https://discord.com/api/v10';
  const res = await fetch(`${api}/invites/${code}`, { signal: AbortSignal.timeout(20_000) }).catch(() => undefined);
  // Only a clear "unknown invite" counts. Discord may refuse automatic visitors for other reasons.
  if (res?.status === 404) problems.push(`The Discord invite ${discord} no longer works. Make a new one that never expires, then change it in the admin panel under Site links.`);
  else console.log(`Discord invite: ${res?.ok ? 'works' : 'could not be checked this time'}`);
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s) on ${SITE}:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Everything works: ${pages.length} pages and ${mods.length} mod(s) checked.`);
