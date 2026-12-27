import type { APIRoute } from 'astro';
import { getModel } from '../../../lib/model';
import { getMods, type Mod } from '../../../lib/mods';

// Publishes the 3D file of each visible mod. Models of drafts stay off the site.
export async function getStaticPaths() {
  return (await getMods()).filter((mod) => mod.data.model).map((mod) => ({ params: { slug: mod.id }, props: { mod } }));
}

export const GET: APIRoute<{ mod: Mod }> = ({ props }) =>
  new Response(new Uint8Array(getModel(props.mod)!.file), { headers: { 'Content-Type': 'model/gltf-binary' } });
