import type { APIRoute } from 'astro';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { getMods, type Mod } from '../../../lib/mods';

// The picture shown when a mod's page is shared on Discord and elsewhere: its cover with the Cobra Mods logo.
export async function getStaticPaths() {
  return (await getMods()).map((mod) => ({ params: { slug: mod.id }, props: { mod } }));
}

const W = 1200;
const H = 630;

/** The cover as written in index.md, because the processed one has no file path. */
const coverPath = (mod: Mod) => {
  const name = readFileSync(mod.filePath!, 'utf8').match(/^coverImage:\s*["']?(.+?)["']?\s*$/m)![1];
  return join(dirname(mod.filePath!), name);
};

export const GET: APIRoute<{ mod: Mod }> = async ({ props: { mod } }) => {
  const logo = await sharp('src/assets/brand/logo-head.webp').resize({ height: 84 }).png().toBuffer();
  const shade = Buffer.from(
    `<svg width="${W}" height="${H}"><defs><linearGradient id="a" x1="0" y1="1" x2=".5" y2=".35"><stop stop-color="#0a0b0a" stop-opacity=".85"/><stop offset="1" stop-color="#0a0b0a" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#a)"/></svg>`,
  );
  const picture = await sharp(coverPath(mod))
    .rotate()
    .resize(W, H, { fit: 'cover' })
    .composite([{ input: shade }, { input: logo, left: 40, top: H - 84 - 38 }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(picture), { headers: { 'Content-Type': 'image/jpeg' } });
};
