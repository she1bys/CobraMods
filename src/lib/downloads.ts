import { repository } from '../config';
import type { Mod } from './mods';

// Real download numbers from GitHub Releases, read while the site is built (once a day, see
// deploy.yml). Visitors' browsers never contact GitHub for this. Other hosts, such as ModsFire,
// don't share their numbers, so mods hosted there simply show none.

/** Very small numbers say little about a new mod, so counting shows from here on. */
const SHOW_FROM = 10;

interface Release { tag_name: string; assets: { name: string; download_count: number }[] }
let releases: Promise<Release[]> | undefined;

async function load(): Promise<Release[]> {
  try {
    const token = process.env.GITHUB_TOKEN;
    const res = await fetch(`${process.env.GITHUB_API ?? 'https://api.github.com'}/repos/${repository}/releases?per_page=100`, {
      headers: { Accept: 'application/vnd.github+json', ...(token && { Authorization: `Bearer ${token}` }) },
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return await res.json();
    console.warn(`[downloads] GitHub answered ${res.status}, so no download numbers are shown this time.`);
  } catch {
    console.warn('[downloads] GitHub could not be reached, so no download numbers are shown this time.');
  }
  return [];
}

/** my-car-v7 and my-car-v6 are versions of the same mod. */
const family = (tag: string) => tag.toLowerCase().replace(/[-_.]?v?\d+([._]\d+)*$/, '');

/** Downloads of every version of this mod, or undefined when there is nothing to show. */
export async function getDownloads(mod: Mod): Promise<number | undefined> {
  const link = mod.data.downloadUrl.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/releases\/download\/([^/]+)\//);
  if (!link || link[1].toLowerCase() !== repository.toLowerCase()) return undefined;
  const tag = decodeURIComponent(link[2]);
  const mine = (await (releases ??= load())).filter((r) => r.tag_name === tag || (family(tag) && family(r.tag_name) === family(tag)));
  const total = mine.flatMap((r) => r.assets).reduce((sum, a) => sum + a.download_count, 0);
  return total >= SHOW_FROM ? total : undefined;
}
