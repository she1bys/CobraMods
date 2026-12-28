import words from '../translations/ar.json';
import settings from '../settings.json';
import type { Mod } from './mods';

// The Arabic pages live under /ar/ and use the same page files as the English ones.
// Every English text is looked up in src/translations/ar.json. A text without a translation
// simply stays English, so changing something on the site can never break the Arabic pages.

export type Lang = 'en' | 'ar';

/** Switched on in the admin panel under "Settings". Until then, the Arabic pages are a hidden preview. */
export const arabicIsPublic: boolean = settings.arabic;

/** For pages that exist in both languages. */
export const languages = [{ params: { lang: undefined } }, { params: { lang: 'ar' } }];

const plain = (s: string) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
const dictionary = new Map(Object.entries(words as Record<string, string>).map(([k, v]) => [plain(k), v]));
const missing = new Set<string>();

function arabic(text: string): string {
  const found = dictionary.get(plain(text));
  if (found !== undefined) return found;
  // Names, numbers and units need no translation.
  if (/[a-z]{3}/.test(text) && !missing.has(text)) {
    missing.add(text);
    console.warn(`[arabic] Not translated yet: ${text}`);
  }
  return text;
}

export function useLang(url: URL) {
  const ar = /^\/ar(\/|$)/.test(url.pathname);
  return {
    ar,
    lang: (ar ? 'ar' : 'en') as Lang,
    /** Translates a text. {name} in it is filled in from the values. */
    t: (text: string, values: Record<string, string | number> = {}) =>
      (ar ? arabic(text) : text).replace(/\{(\w+)\}/g, (all, name) => String(values[name] ?? all)),
    /** The address of a page in the same language. */
    to: (path: string) => (ar && path.startsWith('/') ? `/ar${path}` : path),
    /** Keeps "28 MB" in this order inside Arabic text. */
    iso: (text: string) => (ar && /^[\x20-\x7e]+$/.test(text) ? `\u2066${text}\u2069` : text),
    date: (date: Date) =>
      date.toLocaleDateString(ar ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
  };
}

/** The same mod with its texts in Arabic. Names, numbers and pictures stay as they are. */
export function inArabic(mod: Mod): Mod {
  const { data: d } = mod;
  const maybe = (s?: string) => (s === undefined ? undefined : arabic(s));
  return {
    ...mod,
    data: {
      ...d,
      tagline: arabic(d.tagline),
      category: arabic(d.category),
      coverAlt: maybe(d.coverAlt),
      gallery: d.gallery?.map((g) => ({ ...g, alt: maybe(g.alt) })),
      photoTour: d.photoTour?.map((p) => ({ ...p, label: arabic(p.label), text: maybe(p.text) })),
      modelPoints: d.modelPoints?.map((p) => ({ ...p, label: arabic(p.label), text: maybe(p.text) })),
      specs: d.specs?.map((s) => ({ label: arabic(s.label), value: arabic(s.value) })),
      features: d.features?.map(arabic),
      variants: d.variants?.map((v) => ({ ...v, name: arabic(v.name), points: v.points.map(arabic) })),
      controls: d.controls?.map((c) => ({ ...c, action: arabic(c.action) })),
      installSteps: d.installSteps?.map(arabic),
      changelog: d.changelog?.map((c) => ({ ...c, changes: c.changes.map(arabic) })),
      extraLinks: d.extraLinks?.map((l) => ({ ...l, label: arabic(l.label) })),
      credits: d.credits?.map((c) => ({ ...c, name: arabic(c.name), role: maybe(c.role) })),
    },
  };
}

/** Text written in Markdown, paragraph by paragraph. */
export const proseInArabic = (html: string) =>
  html.replace(/<(p|li|h[2-6])( [^>]*)?>([\s\S]*?)<\/\1>/g, (_, tag, attributes = '', inner: string) => {
    const text = inner.replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
    const found = arabic(text);
    return `<${tag}${attributes}>${found === text ? inner : found.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</${tag}>`;
  });
