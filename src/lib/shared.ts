/** Mods for this game get the built-in install steps and a link to the install guide. */
export const DEFAULT_GAME = 'BeamNG.drive';

export const youtubeId = (url: string): string | undefined =>
  url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1];

/** Hosts such as ModsFire show a page first. Those open in a new tab, so visitors keep this site open. */
export const downloadLink = (url: string) => {
  const direct = /\.(zip|7z|rar|pak)([?#]|$)/i.test(url) || /github\.com\/[^/]+\/[^/]+\/releases\/(latest\/)?download\//.test(url);
  return direct ? { href: url } : { href: url, target: '_blank', rel: 'noopener' };
};
