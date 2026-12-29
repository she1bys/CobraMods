import { getCollection, type CollectionEntry } from 'astro:content';
import { inArabic, type Lang } from './lang';

export type Mod = CollectionEntry<'mods'>;

const MIN_COVER_WIDTH = 1200;

/** Every visible mod, newest first. Drafts only show while running `npm run dev`. */
export async function getMods(lang: Lang = 'en'): Promise<Mod[]> {
  const mods = (await getCollection('mods', ({ data }) => import.meta.env.DEV || !data.draft)).sort(
    (a, b) => b.data.releaseDate.getTime() - a.data.releaseDate.getTime() || a.data.title.localeCompare(b.data.title),
  );
  checkCovers(mods);
  matchSpelling(mods, 'game');
  matchSpelling(mods, 'category');
  return lang === 'ar' ? mods.map(inArabic) : mods;
}

/** Mods marked `featured: true` first, then the rest, newest first. */
export const featuredFirst = (mods: Mod[]): Mod[] =>
  [...mods].sort((a, b) => Number(b.data.featured ?? false) - Number(a.data.featured ?? false));

/** Other mods, closest match first: same category, then same game, then newest. */
export function getRelated(mods: Mod[], current: Mod, max = 2): Mod[] {
  const score = (m: Mod) =>
    (m.data.category === current.data.category ? 2 : 0) + (m.data.game === current.data.game ? 1 : 0);
  return mods
    .filter((m) => m.id !== current.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, max);
}

export interface News { mod: Mod; kind: 'release' | 'update'; date: Date; version: string; changes: string[] }

/** Every release and dated update, newest first. It comes from the mods themselves, so there is nothing extra to write. */
export function getNews(mods: Mod[]): News[] {
  return mods
    .flatMap((mod): News[] => {
      const { releaseDate, updatedDate, version, changelog = [] } = mod.data;
      const updates: News[] = changelog
        .filter((c) => c.date && c.date > releaseDate)
        .map((c) => ({ mod, kind: 'update', date: c.date!, version: c.version, changes: c.changes }));
      if (updatedDate && updatedDate > releaseDate && !updates.some((u) => u.version === version)) {
        updates.push({ mod, kind: 'update', date: updatedDate, version, changes: changelog.find((c) => c.version === version)?.changes ?? [] });
      }
      return [...updates, { mod, kind: 'release', date: releaseDate, version: updates.length ? '' : version, changes: [] }];
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

/** Wallpapers change with the cover, so their address does too. */
export const wallpaperUrl = (mod: Mod, kind: string) => shareImage(mod).replace('share', `wallpaper-${kind}`);

/** The preview for Discord and other sites. The code at the end changes with the cover, so they fetch it again. */
export const shareImage = (mod: Mod) =>
  `/mods/${mod.id}/share.jpg?v=${mod.data.coverImage.src.match(/\.([\w-]+)\.\w+$/)?.[1] ?? '1'}`;

export const modUrl = (mod: Mod) => `/mods/${mod.id}/`;

export const coverAlt = ({ data }: Mod, t?: (text: string, values: Record<string, string>) => string) => {
  if (data.coverAlt) return data.coverAlt;
  const values = { title: data.title, category: data.category.toLowerCase(), game: data.game };
  return t ? t('{title}, a {category} mod for {game}', values) : `${values.title}, a ${values.category} mod for ${values.game}`;
};

export const uniqueValues = (mods: Mod[], key: 'game' | 'category') =>
  [...new Set(mods.map((m) => m.data[key]))].sort((a, b) => a.localeCompare(b));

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
