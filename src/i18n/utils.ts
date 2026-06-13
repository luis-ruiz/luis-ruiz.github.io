export type Lang = 'es' | 'en';

import { es } from './es';
import { en } from './en';

const translations = { es, en } as const;

export function useTranslations(lang: Lang) {
  return translations[lang];
}
