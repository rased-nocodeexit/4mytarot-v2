import type { Locale } from '@/routes/locales'

/**
 * Website sentences shown in the app speak of "this browser" and "clicking". The same texts,
 * worded for a phone: saved on this device, tap instead of click. Applied where the app bundles
 * take website copy (tools, New Year, Rauhnächte); the website keeps its own wording.
 */
const REPLACEMENTS: Record<Locale, [RegExp, string][]> = {
  de: [
    [/in diesem Browser/g, 'auf diesem Gerät'],
    [/Ein Klick auf eine Karte führt zu ihrer ausführlichen Bedeutung\./g, 'Tippe auf eine Karte, um ihre ausführliche Bedeutung zu lesen.'],
    [/\bKlick(e)? auf\b/g, 'Tippe auf'],
  ],
  en: [
    [/in this browser/g, 'on this device'],
    [/\bClick\b/g, 'Tap'],
    [/\bclick\b/g, 'tap'],
  ],
  es: [
    [/en este navegador/g, 'en este dispositivo'],
    [/Haz clic en/g, 'Toca'],
    [/haz clic en/g, 'toca'],
  ],
  fr: [
    [/dans ce navigateur/g, 'sur cet appareil'],
    [/Clique sur/g, 'Touche'],
    [/clique sur/g, 'touche'],
  ],
  it: [
    [/in questo browser/g, 'su questo dispositivo'],
    [/Clicca su/g, 'Tocca'],
    [/clicca su/g, 'tocca'],
  ],
  tr: [
    [/bu tarayıcıda/g, 'bu cihazda'],
    [/tıkla\b/g, 'dokun'],
  ],
}

export function forApp(lang: Locale, text: string): string {
  return REPLACEMENTS[lang].reduce((s, [re, to]) => s.replace(re, to), text)
}

/** Phrases that are web-only wherever they appear (no idioms such as "we just click"). */
const EVERYWHERE: Record<Locale, [RegExp, string][]> = {
  de: [[/in (diesem|deinem) Browser/g, 'auf $1 Gerät'], [/mit einem Klick/g, 'mit einem Tippen']],
  en: [[/in (this|your) browser/g, 'on $1 device'], [/in one click/g, 'with one tap']],
  es: [[/en (este|tu) navegador/g, 'en $1 dispositivo'], [/con un clic/g, 'con un toque']],
  fr: [[/dans ce navigateur/g, 'sur cet appareil'], [/dans ton navigateur/g, 'sur ton appareil'], [/en un clic/g, 'd’un simple toucher']],
  it: [[/in questo browser/g, 'su questo dispositivo'], [/nel tuo browser/g, 'sul tuo dispositivo'], [/con un clic/g, 'con un tocco']],
  tr: [[/bu tarayıcıda/g, 'bu cihazda'], [/tarayıcında/g, 'cihazında'], [/tek tıkla/g, 'tek dokunuşla']],
}

/** Every string in a bundle, with the web-only phrases worded for the app. */
export function forAppDeep<T>(lang: Locale, value: T): T {
  if (typeof value === 'string') return EVERYWHERE[lang].reduce((s, [re, to]) => s.replace(re, to), value as string) as T
  if (Array.isArray(value)) return value.map((v) => forAppDeep(lang, v)) as T
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, forAppDeep(lang, v)])) as T
  return value
}
