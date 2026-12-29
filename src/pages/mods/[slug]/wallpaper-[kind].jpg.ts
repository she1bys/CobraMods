import type { APIRoute } from 'astro';
import { getMods, type Mod } from '../../../lib/mods';
import { wallpaper, wallpapers, type Wallpaper } from '../../../lib/pictures';

export async function getStaticPaths() {
  return (await getMods()).flatMap((mod) =>
    Object.keys(wallpapers).map((kind) => ({ params: { slug: mod.id, kind }, props: { mod } })),
  );
}

export const GET: APIRoute<{ mod: Mod }> = async ({ props: { mod }, params }) =>
  new Response(new Uint8Array(await wallpaper(mod, params.kind as Wallpaper)), { headers: { 'Content-Type': 'image/jpeg' } });
