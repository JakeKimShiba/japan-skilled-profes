import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { localeFromUrl, localizedPath } from '@/lib/seo';
import ko from './locales/ko.json';
import en from './locales/en.json';
import zhcn from './locales/zh-cn.json';
import zhtw from './locales/zh-tw.json';
import ja from './locales/ja.json';

export type Locale = 'ko' | 'en' | 'zh-cn' | 'zh-tw' | 'ja';
export type Translations = Record<string, string>;

const translationsMap: Record<Locale, Translations> = {
  ko, en, 'zh-cn': zhcn, 'zh-tw': zhtw, ja,
};

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, unknown> | string) => string;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const locale = localeFromUrl(`${location.pathname}${location.search}`);

  useEffect(() => {
    // Read the live URL because calculator inputs also update history without navigation.
    const current = window.location.pathname + window.location.search + window.location.hash;
    const target = localizedPath(current, locale);
    if (current !== target) navigate(target, { replace: true });
    try { localStorage.setItem('locale', locale); } catch {}
    document.documentElement.lang = locale;
    document.querySelector('meta[http-equiv="content-language"]')?.setAttribute('content', locale);
  }, [locale, location.pathname, location.search, navigate]);

  const setLocale = (language: Locale) => {
    navigate(localizedPath(window.location.href, language), { replace: true });
  };

  const t = (key: string, params?: Record<string, unknown> | string) => {
    const raw = translationsMap[locale][key] ?? (typeof params === 'string' ? params : key);
    if (!params || typeof params === 'string') return raw;
    return raw.replace(/\{(.*?)\}/g, (_, name: string) => String(params[name.trim()] ?? ''));
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used within I18nProvider');
  return context;
}

export function useT() {
  return useI18n().t;
}
