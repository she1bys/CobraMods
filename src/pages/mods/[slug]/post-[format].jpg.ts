import type { APIRoute } from 'astro';
import { getMods, type Mod } from '../../../lib/mods';
import { formats, postPicture, type Format } from '../../../lib/pictures';

// Pictures for Discord, Instagram and TikTok. They are listed on /share-kit/.
export async function getStaticPaths() {
  return (await getMods()).flatMap((mod) =>
    Object.keys(formats).map((format) => ({ params: { slug: mod.id, format }, props: { mod } })),
  );
}

export const GET: APIRoute<{ mod: Mod }> = async ({ props: { mod }, params }) =>
  new Response(new Uint8Array(await postPicture(mod, params.format as Format)), { headers: { 'Content-Type': 'image/jpeg' } });
