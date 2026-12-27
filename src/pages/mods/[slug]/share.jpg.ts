import type { APIRoute } from 'astro';
import { getMods, type Mod } from '../../../lib/mods';
import { sharePicture } from '../../../lib/pictures';

// The picture shown when a mod's page is shared on Discord and elsewhere: its cover with the Cobra Mods logo.
export async function getStaticPaths() {
  return (await getMods()).map((mod) => ({ params: { slug: mod.id }, props: { mod } }));
}

export const GET: APIRoute<{ mod: Mod }> = async ({ props: { mod } }) =>
  new Response(new Uint8Array(await sharePicture(mod)), { headers: { 'Content-Type': 'image/jpeg' } });
