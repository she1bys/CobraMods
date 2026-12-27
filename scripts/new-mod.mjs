// npm run new-mod: asks a few questions, then creates src/content/mods/<name>/index.md
import { copyFileSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const modsDir = join(root, 'src/content/mods');
const placeholder = join(root, 'src/assets/studio.webp');
const IMAGE = /^\.(jpe?g|png|webp|avif)$/i;
const DEFAULT_GAME = 'BeamNG.drive';

const rl = createInterface({ input: stdin, output: stdout });
const lines = rl[Symbol.asyncIterator]();

/** Asks until the answer passes `check`, which returns a message when something is wrong. */
async function ask(question, { fallback = '', check = (_answer) => undefined } = {}) {
  for (;;) {
    stdout.write(`${question}${fallback ? ` [${fallback}]` : ''}: `);
    const { value, done } = await lines.next();
    if (done) {
      console.log('\nStopped. Nothing was created.');
      process.exit(1);
    }
    const answer = value.trim() || fallback;
    const problem = await check(answer);
    if (!problem) return answer;
    console.log(`  ${problem}`);
  }
}
const needed = (v) => (v ? undefined : 'This one is required.');
const yes = (v) => /^y/i.test(v);
const slugify = (s) =>
  s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const cleanPath = (p) => p.replace(/^['"]|['"]$/g, '').replace(/\\ /g, ' ');
const isUrl = (v) => (!v || (/^https?:\/\/[^\s/]+\.\S+$/.test(v) && URL.canParse(v)) ? undefined : 'Use a full address that starts with https://');
const isDate = (v) => {
  const d = new Date(`${v}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(d) && d.toISOString().startsWith(v) ? undefined : 'Write the date as YYYY-MM-DD.';
};
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

console.log('\nNew mod. Press Enter to accept the [suggestion] or to skip an optional question.\n');

const title = await ask('Name of the mod', { check: (v) => needed(v) ?? (slugify(v) ? undefined : 'Use at least one letter or number.') });
const slug = await ask('Folder name, also used in the web address', {
  fallback: slugify(title),
  check: (v) =>
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)
      ? 'Use only lowercase letters, numbers and single dashes.'
      : existsSync(join(modsDir, v))
        ? 'A mod with that folder name already exists. Choose another.'
        : undefined,
});
const tagline = await ask('Tagline, one short sentence', { check: needed });
const game = await ask('Game', { fallback: DEFAULT_GAME });
const category = await ask('Category, such as Car or Map', { fallback: 'Car' });
const installSteps = [];
if (game !== DEFAULT_GAME) {
  console.log('This game needs its own install steps. Enter one per line, and leave a line empty to finish.');
  for (;;) {
    const step = await ask(`  Step ${installSteps.length + 1}`, { check: (v) => (installSteps.length ? undefined : needed(v)) });
    if (!step) break;
    installSteps.push(step);
  }
}
const version = await ask('Mod version', { fallback: '1.0' });
const gameVersion = await ask('Made for game version (optional)');
const releaseDate = await ask('Release date', { fallback: today, check: isDate });
const downloadUrl = await ask('Download link (optional, you can add it later)', { check: isUrl });
const fileSize = await ask('File size, such as 240 MB (optional)');
const cover = cleanPath(
  await ask('Cover image: drag the file here, or paste its path (optional)', {
    check: async (v) => {
      const p = cleanPath(v);
      if (!p) return undefined;
      if (!existsSync(p) || !statSync(p).isFile()) return 'That file was not found.';
      if (!IMAGE.test(extname(p))) return 'Use a JPG, PNG, WebP or AVIF image.';
      const { width } = await sharp(p).metadata().catch(() => ({}));
      if (!width) return 'That image could not be read.';
      return width < 1200 ? `That image is ${width} px wide. Use one at least 1200 px wide.` : undefined;
    },
  }),
);
const featured = yes(await ask('Feature it on the home page? y/n', { fallback: 'n' }));
const incomplete = !downloadUrl || !cover;
const draft = incomplete || yes(await ask('Keep it as a hidden draft for now? y/n', { fallback: 'n' }));
rl.close();

const dir = join(modsDir, slug);
mkdirSync(dir, { recursive: true });
const coverName = `cover${cover ? extname(cover).toLowerCase() : '.webp'}`;
copyFileSync(cover || placeholder, join(dir, coverName));

const q = JSON.stringify; // JSON strings are valid YAML, with all quoting handled
writeFileSync(
  join(dir, 'index.md'),
  `---
title: ${q(title)}
tagline: ${q(tagline)}
game: ${q(game)}
category: ${q(category)}
version: ${q(version)}
releaseDate: ${releaseDate}
coverImage: ./${coverName}
downloadUrl: ${q(downloadUrl || 'https://example.com/')}
${gameVersion ? `gameVersion: ${q(gameVersion)}` : '# gameVersion: "0.40"'}
${fileSize ? `fileSize: ${q(fileSize)}` : '# fileSize: "240 MB"'}
featured: ${featured}
draft: ${draft}
${installSteps.length ? `installSteps:\n${installSteps.map((s) => `  - ${q(s)}`).join('\n')}\n` : ''}
# Everything below is optional. Remove the # from the lines you want to use.
# updatedDate: ${releaseDate}
# focusPoint: "50% 50%"
# coverImageMobile: ./cover-mobile.jpg
# gallery:
#   - ./picture-1.jpg
#   - ./picture-2.jpg
# specs:
#   - label: "Power"
#     value: "450 hp"
# features:
#   - "First feature"
#   - "Second feature"
# videoUrl: "https://www.youtube.com/watch?v=XXXXXXXXXXX"
# extraLinks:
#   - label: "Skin template"
#     url: "https://example.com/"
# credits:
#   - name: "Somebody"
#     role: "Wheel model"
changelog:
  - version: ${q(version)}
    date: ${releaseDate}
    changes:
      - "First release"
---

Write the description of ${title.replace(/[\r\n]/g, ' ')} here.
`,
);

console.log(`\nCreated src/content/mods/${slug}/index.md`);
if (!cover) console.log(`- Replace ${coverName} with your own picture (1920 x 1080 is ideal).`);
if (!downloadUrl) console.log('- Put the real download link in downloadUrl.');
if (draft) console.log('- It is a hidden draft. Set  draft: false  when it is ready.');
console.log('- Open index.md to write the description, then run  npm run dev  to see it.\n');
