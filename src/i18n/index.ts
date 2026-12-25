import type { Locale } from '../game/types';
import { vi } from './locales/vi';
import { en } from './locales/en';
import { zh } from './locales/zh';
import type { TranslationDict, TranslationKey } from './types';

export type { TranslationKey };

const DICTS: Record<Locale, Record<keyof TranslationDict, string>> = { vi, en, zh };

export const LOCALES: readonly { id: Locale; label: string; nativeName: string }[] = [
  { id: 'vi', label: 'VI', nativeName: 'Tiếng Việt' },
  { id: 'en', label: 'EN', nativeName: 'English' },
  { id: 'zh', label: '中文', nativeName: '简体中文' },
];

const LOCALE_STORAGE_KEY = 'volam_thuymac_locale_v1';

export function t(
  locale: Locale,
  key: TranslationKey | string,
  params?: Record<string, string | number>
): string {
  const dict = DICTS[locale] ?? vi;
  let text = dict[key as TranslationKey] ?? vi[key as TranslationKey] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

export function loadSavedLocale(): Locale {
  try {
    if (typeof localStorage === 'undefined') return 'vi';
    const raw = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (raw === 'vi' || raw === 'en' || raw === 'zh') return raw;
  } catch {
    // ignore storage errors
  }
  return 'vi';
}

export function saveLocale(locale: Locale): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    }
  } catch {
    // ignore
  }
}
