import type { CmsConfig, Field } from '@sveltia/cms';
import { linkLabels, repository } from '../config';
import { DEFAULT_GAME } from './shared';

// The fields of a mod in the admin panel. Keep them in step with src/content.config.ts.

const URL_PATTERN: [string, string] = ['^https?://[^\\s/]+\\.\\S+$', 'Use a full address that starts with https://'];
const releases = `https://github.com/${repository}/releases/new`;

const modFields: Field[] = [
  { name: 'title', label: 'Name', widget: 'string', hint: 'The name also becomes the web address when you first save.' },
  { name: 'tagline', label: 'Tagline', widget: 'string', hint: 'One short sentence. It also shows when the mod is shared on Discord.' },
  { name: 'draft', label: 'Draft', widget: 'boolean', default: false, required: false, hint: 'Turn on to hide this mod from the website.' },
  { name: 'featured', label: 'Featured', widget: 'boolean', default: false, required: false, hint: 'Let the slideshow on the home page start with this mod.' },
  { name: 'game', label: 'Game', widget: 'string', default: DEFAULT_GAME },
  { name: 'category', label: 'Category', widget: 'string', default: 'Car', hint: 'For example Car or Map. New categories appear in the filters by themselves.' },
  { name: 'version', label: 'Version', widget: 'string', default: '1.0' },
  { name: 'releaseDate', label: 'Release date', widget: 'datetime', time_format: false, format: 'YYYY-MM-DD', default: '{{now}}' },
  { name: 'updatedDate', label: 'Last updated', widget: 'datetime', time_format: false, format: 'YYYY-MM-DD', required: false, hint: 'Leave empty until you release an update.' },
  { name: 'downloadUrl', label: 'Download link', widget: 'string', type: 'url', pattern: URL_PATTERN, hint: `Mod files are too big for this panel. [Upload the ZIP to GitHub Releases](${releases}), publish it, then copy the ZIP’s link from Assets and paste it here.` },
  { name: 'fileSize', label: 'File size', widget: 'string', required: false, hint: 'For example 240 MB.' },
  { name: 'gameVersion', label: 'Game version', widget: 'string', required: false, hint: 'The game version it was made for.' },
  { name: 'coverImage', label: 'Cover image', widget: 'image', hint: 'A wide picture, 1920 x 1080 or larger. Big files are made smaller for you.' },
  { name: 'coverImageMobile', label: 'Cover image for phones', widget: 'image', required: false, hint: 'Optional upright picture, about 1080 x 1350.' },
  { name: 'focusPoint', label: 'Focus point', widget: 'string', required: false, pattern: ['^\\d{1,3}% \\d{1,3}%$', 'Write two percentages, such as 70% 50%'], hint: 'If the cover is cut off, choose what stays in view: across, then down. For example 70% 50% keeps the right side.' },
  { name: 'model', label: '3D model', widget: 'file', required: false, media_libraries: { all: { max_file_size: 25 * 1024 * 1024 } }, hint: 'A .glb file, best below 15 MB. Visitors can turn the car around on its page. They can also save the file, so only use a model you may share. See the README for how to export it.' },
  { name: 'modelPoints', label: 'Points on the 3D model', label_singular: 'Point', widget: 'list', required: false, collapsed: true, summary: '{{fields.label}}', hint: 'Dots on the car that visitors tap to read more. To find a spot, open the mod’s page, add **?points** to the end of the address and click the car.', fields: [
    { name: 'label', label: 'Title', widget: 'string', hint: 'For example Rear wing.' },
    { name: 'text', label: 'Text', widget: 'string', required: false, hint: 'One or two short sentences.' },
    { name: 'spot', label: 'Spot', widget: 'string', pattern: ['^-?\\d+(\\.\\d+)?( -?\\d+(\\.\\d+)?){5}$', 'Paste the six numbers from the mod’s page'], hint: 'Paste the numbers you copied from the car.' },
  ] },
  { name: 'modelInside', label: 'Inside view', widget: 'string', required: false, pattern: ['^-?\\d+(\\.\\d+)?( -?\\d+(\\.\\d+)?){2}$', 'Three numbers, such as 0.36 1.02 -0.3'], hint: 'Adds an Inside button to the 3D viewer. Three numbers for the driver’s eyes: sideways, height and forward. 0.36 1.02 -0.3 is a good start for a left-hand drive car that faces forward.' },
  { name: 'body', label: 'Description', widget: 'markdown', required: false },
  { name: 'gallery', label: 'Gallery', label_singular: 'Picture', widget: 'list', required: false, collapsed: true, summary: '{{fields.alt}}', hint: 'The home page slideshow uses the cover and the first three pictures, so put the best ones first.', fields: [
    { name: 'image', label: 'Picture', widget: 'image' },
    { name: 'alt', label: 'What it shows', widget: 'string', required: false, hint: 'Read aloud to people who can’t see the picture.' },
  ] },
  { name: 'photoTour', label: 'Photo tour', label_singular: 'Stop', widget: 'list', required: false, collapsed: true, summary: '{{fields.label}}', hint: 'Points on the cover that open a close-up photo. Shown for mods without a 3D model.', fields: [
    { name: 'label', label: 'Title', widget: 'string', hint: 'For example Engine.' },
    { name: 'text', label: 'Text', widget: 'string', required: false, hint: 'One or two short sentences.' },
    { name: 'spot', label: 'Spot', widget: 'string', pattern: ['^\\d{1,3}% \\d{1,3}%$', 'Write two percentages, such as 40% 44%'], hint: 'Where the point sits on the cover: across, then down. 50% 50% is the middle. Once the tour is online, you can add **?points** to the page’s address and click the cover to copy a spot.' },
    { name: 'image', label: 'Close-up', widget: 'image' },
  ] },
  { name: 'specs', label: 'Specs', label_singular: 'Spec', widget: 'list', required: false, collapsed: true, summary: '{{fields.label}}: {{fields.value}}', fields: [
    { name: 'label', label: 'Name', widget: 'string', hint: 'For example Power.' },
    { name: 'value', label: 'Value', widget: 'string', hint: 'For example 450 hp.' },
  ] },
  { name: 'features', label: 'Features', label_singular: 'Feature', widget: 'list', required: false, field: { name: 'feature', label: 'Feature', widget: 'string' } },
  { name: 'variants', label: 'Versions of the car', label_singular: 'Version', widget: 'list', required: false, collapsed: true, summary: '{{fields.name}}', hint: 'For a mod with several versions in the game, such as a petrol and a diesel one. Visitors see them side by side.', fields: [
    { name: 'name', label: 'Name', widget: 'string' },
    { name: 'points', label: 'What is different', label_singular: 'Point', widget: 'list', field: { name: 'point', label: 'Point', widget: 'string' } },
    { name: 'image', label: 'Picture', widget: 'image', required: false, hint: 'Best when every version has one. You can choose a picture that is already in the gallery.' },
  ] },
  { name: 'controls', label: 'Controls', label_singular: 'Key', widget: 'list', required: false, collapsed: true, summary: '{{fields.key}}: {{fields.action}}', fields: [
    { name: 'key', label: 'Key', widget: 'string', hint: 'For example K or Alt+D.' },
    { name: 'action', label: 'What it does', widget: 'string' },
  ] },
  { name: 'changelog', label: 'Changelog', label_singular: 'Version', widget: 'list', required: false, collapsed: true, summary: '{{fields.version}}', hint: 'Put the newest version first.', fields: [
    { name: 'version', label: 'Version', widget: 'string' },
    { name: 'date', label: 'Date', widget: 'datetime', time_format: false, format: 'YYYY-MM-DD', required: false },
    { name: 'changes', label: 'Changes', label_singular: 'Change', widget: 'list', field: { name: 'change', label: 'Change', widget: 'string' } },
  ] },
  { name: 'videoUrl', label: 'YouTube video', widget: 'string', type: 'url', required: false, pattern: ['(youtube\\.com/(watch\\?(.*&)?v=|shorts/|embed/|live/)|youtu\\.be/)[\\w-]{11}', 'Paste a link to a YouTube video'] },
  { name: 'extraLinks', label: 'Extra links', label_singular: 'Link', widget: 'list', required: false, collapsed: true, summary: '{{fields.label}}', fields: [
    { name: 'label', label: 'Text', widget: 'string' },
    { name: 'url', label: 'Link', widget: 'string', type: 'url', pattern: URL_PATTERN },
  ] },
  { name: 'credits', label: 'Credits', label_singular: 'Person', widget: 'list', required: false, collapsed: true, summary: '{{fields.name}}', hint: 'People whose work is included. Also shown on the About page.', fields: [
    { name: 'name', label: 'Name', widget: 'string' },
    { name: 'role', label: 'What they made', widget: 'string', required: false },
    { name: 'url', label: 'Link', widget: 'string', type: 'url', required: false, pattern: URL_PATTERN },
  ] },
  { name: 'installSteps', label: 'Install steps', label_singular: 'Step', widget: 'list', required: false, hint: `Leave empty for ${DEFAULT_GAME} mods, which get the standard steps. Fill this in for other games.`, field: { name: 'step', label: 'Step', widget: 'string' } },
  { name: 'coverAlt', label: 'Cover description', widget: 'string', required: false, hint: 'Describe the cover for people who can’t see it. Leave empty for a standard text.' },
];

export const config: CmsConfig = {
  load_config_file: false,
  backend: {
    name: 'github',
    repo: repository,
    branch: 'main',
    auth_methods: ['token'],
    commit_messages: {
      create: 'Add {{slug}}',
      update: 'Update {{slug}}',
      delete: 'Delete {{slug}}',
    },
  },
  site_url: 'https://cobramods.com',
  logo: { src: '/icon-192.png' },
  media_folder: 'src/assets/uploads',
  slug: { encoding: 'ascii', clean_accents: true },
  output: { omit_empty_optional_fields: true, yaml: { quote: 'double' } },
  media_libraries: {
    all: {
      slugify_filename: true,
      transformations: { raster_image: { format: 'webp', quality: 88, width: 2560, height: 2560 } },
    },
  },
  editor: { preview: false },
  collections: [
    {
      name: 'mods',
      label: 'Mods',
      label_singular: 'Mod',
      icon: 'directions_car',
      folder: 'src/content/mods',
      path: '{{slug}}/index',
      extension: 'md',
      format: 'yaml-frontmatter',
      media_folder: '',
      public_folder: '',
      create: true,
      preview_path: 'mods/{{slug}}/',
      summary: '{{title}}',
      description: 'After you publish a mod, get ready-made pictures and a caption for Discord, Instagram and TikTok at [cobramods.com/share-kit](https://cobramods.com/share-kit/).',
      thumbnail: 'coverImage',
      sortable_fields: { fields: ['releaseDate', 'title'], default: { field: 'releaseDate', direction: 'descending' } },
      view_filters: [
        { label: 'Drafts', field: 'draft', pattern: true },
        { label: 'Featured', field: 'featured', pattern: true },
      ],
      view_groups: [{ label: 'Category', field: 'category' }, { label: 'Game', field: 'game' }],
      fields: modFields,
    },
    {
      name: 'site',
      label: 'Site',
      icon: 'settings',
      files: [
        {
          name: 'links',
          label: 'Site links',
          file: 'src/links.json',
          format: 'json',
          fields: Object.entries(linkLabels).map(([name, label]) => ({
            name, label, widget: 'string', type: 'url', required: false, pattern: URL_PATTERN,
            hint: 'Leave empty to hide it from the website.',
          })) as Field[],
        },
        {
          name: 'settings',
          label: 'Settings',
          file: 'src/settings.json',
          format: 'json',
          fields: [
            { name: 'arabic', label: 'Show the Arabic version', widget: 'boolean', default: false, required: false, hint: 'Look at the hidden preview first: [cobramods.com/ar](https://cobramods.com/ar/). When this is on, visitors get a language link in the menu and search engines list the Arabic pages.' },
          ],
        },
        {
          name: 'coming',
          label: 'Coming next',
          file: 'src/coming.json',
          format: 'json',
          fields: [
            { name: 'mods', label: 'Mods you are working on', label_singular: 'Mod', widget: 'list', required: false, summary: '{{fields.title}}', hint: 'Shown on the home page and on What’s new. With nothing here, the section is hidden. Remove a mod from this list when you publish it.', fields: [
              { name: 'title', label: 'Name', widget: 'string' },
              { name: 'text', label: 'Text', widget: 'string', required: false, hint: 'One or two short sentences. Leave out dates you are not sure about.' },
              { name: 'image', label: 'Teaser picture', widget: 'image', required: false, hint: 'A wide picture, such as 1920 x 1080.' },
            ] },
          ],
        },
      ],
    },
  ],
};
