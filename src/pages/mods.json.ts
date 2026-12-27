import type { APIRoute } from 'astro';
import { getMods, modUrl, shareImage } from '../lib/mods';

// A small public list of the published mods. The deploy workflow compares the old and
// new list to find out which mods to announce on Discord (scripts/announce.mjs).
export const GET: APIRoute = async ({ site }) => {
  const mods = (await getMods()).map((mod) => {
    const { title, tagline, category, game, version, fileSize } = mod.data;
    return {
      id: mod.id, title, tagline, category, game, version, fileSize,
      url: new URL(modUrl(mod), site).href,
      image: new URL(shareImage(mod), site).href,
    };
  });
  return new Response(JSON.stringify(mods), { headers: { 'Content-Type': 'application/json' } });
};
