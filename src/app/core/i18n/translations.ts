import { UI_CATALOG } from './ui-catalog';
import { AUTH_TRANSLATIONS } from './auth-translations';

export const TRANSLATIONS: Record<string, Record<string, string>> = {
  en: UI_CATALOG,
  ...AUTH_TRANSLATIONS,
};
