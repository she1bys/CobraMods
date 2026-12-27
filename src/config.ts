import savedLinks from './links.json';

/** SITE SETTINGS */
export const site = {
  name: 'Cobra Mods',
  description: 'Cobra Mods is the home of handmade car and map mods, mainly for BeamNG.drive.',
};

/** The GitHub repository the admin panel saves to. */
export const repository = 'she1bys/CobraMods';

/** The names shown for the links in the footer. */
export const linkLabels = {
  discord: 'Discord',
  youtube: 'YouTube',
  github: 'GitHub',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  support: 'Support my work',
};

/**
 * Your links. Change them in the admin panel under "Site links", or in src/links.json.
 * An empty link is hidden everywhere on the site.
 */
export const links: Partial<Record<keyof typeof linkLabels, string>> = savedLinks;
