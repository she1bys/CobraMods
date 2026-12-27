/**
 * SITE SETTINGS
 * Everything you might want to change site-wide lives here.
 * Leave a link as '' and it disappears from the whole site.
 */
export const site = {
  name: 'Cobra Mods',
  description: 'Cobra Mods is the home of handmade car and map mods, mainly for BeamNG.drive.',
};

export const links = {
  discord: 'https://discord.com/invite/y4Cv53AZFe',
  youtube: '',
  github: '',
  tiktok: '',
  instagram: '',
  support: '', // for example a Ko-fi or Patreon page
};

/** The names shown for the links above in the footer. */
export const linkLabels: Record<keyof typeof links, string> = {
  discord: 'Discord',
  youtube: 'YouTube',
  github: 'GitHub',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  support: 'Support my work',
};
