import type { APIRoute } from 'astro';
import { getImage } from 'astro:assets';
import { getMods, modUrl } from '../lib/mods';

// A small public list of the published mods. The deploy workflow compares the old and
// new list to find out which mods to announce on Discord (scripts/announce.mjs).
export const GET: APIRoute = async ({ site }) => {
  const mods = await Promise.all(
    (await getMods()).map(async (mod) => {
      const { title, tagline, category, game, version, fileSize, coverImage } = mod.data;
      const image = await getImage({ src: coverImage, format: 'jpg', width: 1200, height: 630, fit: 'cover', quality: 82 });
      return {
        id: mod.id, title, tagline, category, game, version, fileSize,
        url: new URL(modUrl(mod), site).href,
        image: new URL(image.src, site).href,
      };
    }),
  );
  return new Response(JSON.stringify(mods), { headers: { 'Content-Type': 'application/json' } });
};
