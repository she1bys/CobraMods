import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { youtubeId } from './lib/shared';

const MODS_DIR = './src/content/mods';

// Catch folder mistakes early, with a message that says how to fix them.
if (existsSync(MODS_DIR)) {
  for (const entry of readdirSync(MODS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const where = `src/content/mods/${entry.name}`;
    if (!/^[a-z0-9][a-z0-9._-]*$/.test(entry.name)) {
      throw new Error(
        `The mod folder "${where}" needs a simpler name. Use only lowercase letters, numbers and dashes, for example "my-first-car".`,
      );
    }
    if (!existsSync(`${MODS_DIR}/${entry.name}/index.md`)) {
      // The admin panel saves a big upload in two steps: first the pictures, then the text a few seconds
      // later. So this is no error, and the mod appears as soon as its text has arrived.
      console.warn(`[mods] "${where}" has no index.md yet, so this mod is not shown.`);
      continue;
    }
    // YAML quietly turns 2026-13-40 into a different day, so check dates as they were typed.
    const [, fields = ''] = readFileSync(`${MODS_DIR}/${entry.name}/index.md`, 'utf8').split(/^---\s*$/m);
    for (const [, name, typed] of fields.matchAll(/^[\s-]*(releaseDate|updatedDate|date):\s*["']?(\d{4}-\d{2}-\d{2})/gm)) {
      const parsed = new Date(`${typed}T00:00:00Z`);
      if (Number.isNaN(parsed.getTime()) || !parsed.toISOString().startsWith(typed)) {
        throw new Error(`In "${where}/index.md", ${name}: ${typed} is not a real date. Write it as YYYY-MM-DD.`);
      }
    }
  }
}

/** Treats a field left blank in index.md as if it was not there. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === null || v === '' ? undefined : v), schema.optional());

const text = (name: string) =>
  z
    .string({
      error: (issue) =>
        issue.input === undefined || issue.input === null
          ? `"${name}" is missing. Add a line like  ${name}: "..."`
          : `"${name}" must be text. Put quotes around it, for example  ${name}: "1.0"`,
    })
    .trim()
    .min(1, `"${name}" is empty. Fill it in.`);

const url = (name: string) =>
  text(name).refine((v) => /^https?:\/\/[^\s/]+\.[^\s]+$/.test(v) && URL.canParse(v), {
    error: `"${name}" must be a full web address that starts with https://`,
  });

const date = (name: string) =>
  z.preprocess(
    (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.trim()) ? new Date(v.trim()) : v),
    z.date({ error: `"${name}" must be a real date written as YYYY-MM-DD, for example  ${name}: 2026-01-31` }),
  );

const list = <T extends z.ZodType>(name: string, item: T) =>
  z.array(item, { error: `"${name}" must be a list. Start each item on its own line with a dash.` });

/** A text with this many numbers, separated by spaces. */
const NUMBERS = (count: number) => new RegExp(`^-?\\d+(\\.\\d+)?( -?\\d+(\\.\\d+)?){${count - 1}}$`);

/** Spec values such as 450 or 7.5 may be written without quotes. */
const looseText = (name: string) => z.preprocess((v) => (typeof v === 'number' ? String(v) : v), text(name));

const mods = defineCollection({
  loader: glob({
    base: MODS_DIR,
    pattern: '*/index.md',
    generateId: ({ entry }) => entry.replace(/\/index\.md$/, ''),
  }),
  schema: ({ image }) =>
    z.strictObject(
        {
          // Required
          title: text('title'),
          tagline: text('tagline'),
          game: text('game'),
          category: text('category'),
          version: text('version'),
          releaseDate: date('releaseDate'),
          coverImage: image(),
          downloadUrl: url('downloadUrl'),

          // Optional: images
          coverAlt: optional(text('coverAlt')),
          coverImageMobile: optional(image()),
          focusPoint: optional(
            text('focusPoint').regex(/^\d{1,3}% \d{1,3}%$/, {
              error: '"focusPoint" must be two percentages, across then down, for example  focusPoint: "70% 50%"',
            }),
          ),
          gallery: optional(
            list(
              'gallery',
              z.preprocess(
                (v) => (typeof v === 'string' ? { image: v } : v),
                z.strictObject({ image: image(), alt: optional(text('alt')) }),
              ),
            ),
          ),

          photoTour: optional(
            list(
              'photoTour',
              z.strictObject({
                label: text('label'),
                text: optional(text('text')),
                spot: text('spot').regex(/^\d{1,3}% \d{1,3}%$/, {
                  error: '"spot" must be two percentages, across then down, for example  spot: "40% 44%"',
                }),
                image: image(),
              }),
            ),
          ),

          model: optional(
          text('model').regex(/\.glb$/i, {
            error: '"model" must be a .glb file. In Blender, export as glTF 2.0 with the format "glTF Binary (.glb)".',
          }),
        ),

        modelInside: optional(
          text('modelInside').regex(NUMBERS(3), {
            error: '"modelInside" must be three numbers: the position of the driver\'s eyes, such as "0.36 1.02 -0.3".',
          }),
        ),
        modelPoints: optional(
          list(
            'modelPoints',
            z.strictObject({
              label: text('label'),
              text: optional(text('text')),
              spot: text('spot').regex(NUMBERS(6), {
                error: '"spot" must be the six numbers you get by adding ?points to the address of the mod page and clicking the car.',
              }),
            }),
          ),
        ),

        // Optional: details
          updatedDate: optional(date('updatedDate')),
          gameVersion: optional(text('gameVersion')),
          fileSize: optional(text('fileSize')),
          specs: optional(list('specs', z.strictObject({ label: text('label'), value: looseText('value') }))),
          features: optional(list('features', text('features item'))),
          variants: optional(
            list('variants', z.strictObject({ name: text('name'), points: list('points', text('points item')), image: optional(image()) })),
          ),
          controls: optional(list('controls', z.strictObject({ key: looseText('key'), action: text('action') }))),
          installSteps: optional(list('installSteps', text('installSteps item'))),
          changelog: optional(
            list(
              'changelog',
              z.strictObject({
                version: text('version'),
                date: optional(date('date')),
                changes: list('changes', text('changes item')),
              }),
            ),
          ),
          videoUrl: optional(
            url('videoUrl').refine((v) => youtubeId(v) !== undefined, {
              error: '"videoUrl" must be a YouTube video link, for example  https://www.youtube.com/watch?v=XXXXXXXXXXX',
            }),
          ),
          extraLinks: optional(list('extraLinks', z.strictObject({ label: text('label'), url: url('url') }))),
          credits: optional(
            list(
              'credits',
              z.preprocess(
                (v) => (typeof v === 'string' ? { name: v } : v),
                z.strictObject({ name: text('name'), role: optional(text('role')), url: optional(url('url')) }),
              ),
            ),
          ),

          // Optional: publishing
          featured: optional(z.boolean({ error: '"featured" must be true or false, without quotes.' })),
          draft: optional(z.boolean({ error: '"draft" must be true or false, without quotes.' })),
        },
        {
          error: (issue) =>
            issue.code === 'unrecognized_keys'
              ? `Unknown field: ${issue.keys.join(', ')}. Check the spelling against the field list in README.md.`
              : undefined,
        },
      ),
});

export const collections = { mods };
