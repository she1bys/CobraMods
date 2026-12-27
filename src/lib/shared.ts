/** Mods for this game get the built-in install steps and a link to the install guide. */
export const DEFAULT_GAME = 'BeamNG.drive';

export const youtubeId = (url: string): string | undefined =>
  url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1];
