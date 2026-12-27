import { getCollection, type CollectionEntry } from 'astro:content';

export type Mod = CollectionEntry<'mods'>;

const MIN_COVER_WIDTH = 1200;

/** Every visible mod, newest first. Drafts only show while running `npm run dev`. */
export async function getMods(): Promise<Mod[]> {
  const mods = (await getCollection('mods', ({ data }) => import.meta.env.DEV || !data.draft)).sort(
    (a, b) => b.data.releaseDate.getTime() - a.data.releaseDate.getTime() || a.data.title.localeCompare(b.data.title),
  );
  checkCovers(mods);
  matchSpelling(mods, 'game');
  matchSpelling(mods, 'category');
  return mods;
}

/** The newest mod marked `featured: true`, or simply the newest mod. */
export const getFeatured = (mods: Mod[]): Mod | undefined => mods.find((m) => m.data.featured) ?? mods[0];

/** Newest mods without the one already in the hero, unless it is the only mod. */
export function getLatest(mods: Mod[], featured?: Mod, max = 3): Mod[] {
  if (mods.length < 2) return mods;
  return mods.filter((m) => m.id !== featured?.id).slice(0, max);
}

/** Other mods, closest match first: same category, then same game, then newest. */
export function getRelated(mods: Mod[], current: Mod, max = 2): Mod[] {
  const score = (m: Mod) =>
    (m.data.category === current.data.category ? 2 : 0) + (m.data.game === current.data.game ? 1 : 0);
  return mods
    .filter((m) => m.id !== current.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, max);
}

/** The preview for Discord and other sites. The code at the end changes with the cover, so they fetch it again. */
export const shareImage = (mod: Mod) =>
  `/mods/${mod.id}/share.jpg?v=${mod.data.coverImage.src.match(/\.([\w-]+)\.\w+$/)?.[1] ?? '1'}`;

export const modUrl = (mod: Mod) => `/mods/${mod.id}/`;

export const coverAlt = ({ data }: Mod) =>
  data.coverAlt ?? `${data.title}, a ${data.category.toLowerCase()} mod for ${data.game}`;

export const uniqueValues = (mods: Mod[], key: 'game' | 'category') =>
  [...new Set(mods.map((m) => m.data[key]))].sort((a, b) => a.localeCompare(b));

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

function checkCovers(mods: Mod[]) {
  for (const { id, data } of mods) {
    if (!data.draft && data.coverImage.width < MIN_COVER_WIDTH) {
      console.warn(`[mods] The cover of "${id}" is only ${data.coverImage.width} px wide and may look blurry. 1920 x 1080 is ideal.`);
    }
  }
}

/** "Car" and "car " should be one filter, so later mods take over the first spelling. */
function matchSpelling(mods: Mod[], key: 'game' | 'category') {
  const seen = new Map<string, string>();
  for (const { data } of mods) {
    const id = data[key].toLowerCase();
    if (!seen.has(id)) seen.set(id, data[key]);
    data[key] = seen.get(id)!;
  }
}
