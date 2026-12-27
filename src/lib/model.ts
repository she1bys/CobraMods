import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Mod } from './mods';

const HEAVY = 20 * 1024 * 1024;

/** Reads and checks a mod's 3D file. Returns nothing when the mod has none. */
export function getModel(mod: Mod) {
  const name = mod.data.model;
  if (!name) return undefined;
  const path = join(dirname(mod.filePath!), name);
  if (!existsSync(path)) {
    throw new Error(`The 3D model "${name}" of "${mod.id}" was not found. Put the file in src/content/mods/${mod.id}/.`);
  }
  const file = readFileSync(path);
  if (file.toString('latin1', 0, 4) !== 'glTF') {
    throw new Error(`"${name}" in "${mod.id}" is not a real GLB file. In Blender, export as glTF 2.0 with the format "glTF Binary (.glb)".`);
  }
  if (file.length > HEAVY) {
    console.warn(`[mods] The 3D model of "${mod.id}" is ${formatSize(file.length)}. Below 15 MB loads much better on phones. See README.md for how to shrink it.`);
  }
  const version = createHash('sha1').update(file).digest('hex').slice(0, 8);
  return { file, size: formatSize(file.length), url: `/mods/${mod.id}/model.glb?v=${version}` };
}

const formatSize = (bytes: number) => {
  const mb = bytes / 1024 / 1024;
  return mb < 1 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${mb.toFixed(mb < 10 ? 1 : 0)} MB`;
};
