import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp, { type OverlayOptions } from 'sharp';
import type { Mod } from './mods';

// Draws the pictures people see when a mod is shared, and the ones made for posting on social media.

const LOGO = 'src/assets/brand/logo-head.webp';
const FONT = 'src/assets/fonts/pictures.ttf';
const BG = '#0a0b0a';

/** The pictures as written in index.md, because the processed ones have no file path. */
const files = (mod: Mod) => {
  const [, fields] = readFileSync(mod.filePath!, 'utf8').split(/^---\s*$/m);
  const at = (name: string) => join(dirname(mod.filePath!), name);
  const cover = fields.match(/^coverImage:\s*["']?(.+?)["']?\s*$/m)![1];
  const [, list = ''] = fields.match(/^gallery:\s*\n((?:[ -].*\n)*)/m) ?? [];
  const gallery = [...list.matchAll(/^\s+-?\s*image:\s*["']?(.+?)["']?\s*$/gm)].map((m) => m[1]);
  return { cover: at(cover), gallery: gallery.map(at) };
};
const logo = (height: number) => sharp(LOGO).resize({ height }).png().toBuffer({ resolveWithObject: true });
const svg = (w: number, h: number, body: string) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);
const escape = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

/** One or more lines of text, never wider than `width` and never taller than `height`. */
async function words(text: string, size: number, width: number, height: number, color = '#ecede8', align: 'left' | 'centre' = 'left') {
  for (let s = size; ; s -= 4) {
    const out = await sharp({
      text: { text: `<span foreground="${color}">${escape(text)}</span>`, font: `Cobra Pictures Bold ${s}`, fontfile: FONT, width, align, rgba: true, dpi: 72, wrap: 'word', spacing: Math.round(s * 0.02) },
    }).png().toBuffer({ resolveWithObject: true });
    if ((out.info.height <= height && out.info.width <= width) || s <= 20) return out;
  }
}

/** The preview for Discord and other sites: the cover with the logo. */
export async function sharePicture(mod: Mod) {
  const [w, h] = [1200, 630];
  const mark = await logo(84);
  const shade = svg(w, h, `<defs><linearGradient id="a" x1="0" y1="1" x2=".5" y2=".35"><stop stop-color="${BG}" stop-opacity=".85"/><stop offset="1" stop-color="${BG}" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#a)"/>`);
  return sharp(files(mod).cover).rotate().resize(w, h, { fit: 'cover' })
    .composite([{ input: shade }, { input: mark.data, left: 40, top: h - 84 - 38 }])
    .jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

/** For fans: one for the phone, with room for the clock and the buttons, and one for the computer. */
export const wallpapers = { phone: { w: 1290, h: 2796 }, desktop: { w: 1920, h: 1080 } };
export type Wallpaper = keyof typeof wallpapers;

export async function wallpaper(mod: Mod, kind: Wallpaper) {
  const { w, h } = wallpapers[kind];
  const cover = sharp(files(mod).cover).rotate();
  if (kind === 'desktop') return cover.resize(w, h, { fit: 'cover' }).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  const height = Math.round((w * 9) / 16);
  const top = 1040;
  const fade = svg(w, height, `<defs><linearGradient id="m" x2="0" y2="1"><stop stop-opacity="0"/><stop offset=".16"/><stop offset=".56"/><stop offset=".76" stop-opacity=".45"/><stop offset=".93" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#m)"/>`);
  const car = await cover.resize(w, height, { fit: 'cover' }).ensureAlpha().composite([{ input: fade, blend: 'dest-in' }]).png().toBuffer();
  const heading = await words(mod.data.title.toUpperCase(), 76, w - 220, 190, undefined, 'centre');
  const mark = await logo(96);
  const y = top + height + 20;
  return sharp({ create: { width: w, height: h, channels: 3, background: '#000000' } })
    .composite([
      { input: car, left: 0, top },
      { input: heading.data, left: Math.round((w - heading.info.width) / 2), top: y },
      { input: mark.data, left: Math.round((w - mark.info.width) / 2), top: y + heading.info.height + 70 },
    ])
    .jpeg({ quality: 90, mozjpeg: true }).toBuffer();
}

/** Ready to post. `extra` is how many gallery pictures fit below the cover. */
export const formats = {
  discord: { name: 'Discord and YouTube', w: 1920, h: 1080, extra: 0 },
  instagram: { name: 'Instagram post', w: 1080, h: 1350, extra: 0 },
  story: { name: 'TikTok, Reels and stories', w: 1080, h: 1920, extra: 1 },
};
export type Format = keyof typeof formats;

export async function postPicture(mod: Mod, format: Format) {
  const { w, h, extra } = formats[format];
  const { title, game, version } = mod.data;
  const { cover, gallery } = files(mod);
  const layers: OverlayOptions[] = [];
  const wide = w > h;
  const side = wide ? 96 : 72;

  /** A picture that melts into the background at the top and bottom. */
  const picture = async (path: string, top: number, width: number, height: number) => {
    const fade = svg(width, height, `<defs><linearGradient id="m" x2="0" y2="1"><stop stop-opacity="0"/><stop offset=".16"/><stop offset=".7"/><stop offset=".94" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#m)"/>`);
    const input = await sharp(path).rotate().resize(width, height, { fit: 'cover' }).ensureAlpha().composite([{ input: fade, blend: 'dest-in' }]).png().toBuffer();
    layers.push({ input, left: Math.round((w - width) / 2), top });
  };

  let y: number;
  if (wide) {
    await picture(cover, 0, w, h);
    layers.push({ input: svg(w, h, `<defs><linearGradient id="s" x2="0" y2="1"><stop offset=".5" stop-color="${BG}" stop-opacity="0"/><stop offset=".9" stop-color="${BG}" stop-opacity=".94"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#s)"/>`) });
    y = h - 290;
  } else {
    // 16:9 pictures at full width, so the whole car is always in view.
    const height = Math.round((w * 9) / 16);
    // Phones cover the top and bottom of a story with buttons, so those parts stay empty.
    const start = format === 'story' ? 380 : 270;
    await picture(cover, start, w, height);
    for (const [i, path] of gallery.slice(0, extra).entries()) await picture(path, start + (i + 1) * (height - 70), w, height);
    y = start + height + Math.min(extra, gallery.length) * (height - 70);
  }

  const mark = await logo(wide ? 104 : 118);
  const name = await words('COBRA MODS', wide ? 32 : 36, 600, 60);
  const markTop = wide ? 64 : format === 'story' ? 240 : 84;
  layers.push({ input: mark.data, left: side, top: markTop });
  layers.push({ input: name.data, left: side + mark.info.width + 26, top: markTop + Math.round((mark.info.height - name.info.height) / 2) });

  const heading = await words(title.toUpperCase(), wide ? 92 : 88, w - side * 2, wide ? 100 : 210);
  layers.push({ input: heading.data, left: side, top: y });
  y += heading.info.height + (wide ? 30 : 34);
  layers.push({ input: svg(w, 4, `<rect x="${side}" width="120" height="4" fill="#26b264"/>`), left: 0, top: y });
  y += 34;
  const facts = await words(`${game}, version ${version}`, 34, w - side * 2, 60, '#c9ccc5');
  layers.push({ input: facts.data, left: side, top: y });
  const site = await words('cobramods.com', 34, 700, 60);
  if (wide) layers.push({ input: site.data, left: w - side - site.info.width, top: y });
  else layers.push({ input: site.data, left: side, top: y + facts.info.height + 26 });

  return sharp({ create: { width: w, height: h, channels: 3, background: BG } }).composite(layers).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
}
