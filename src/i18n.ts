import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import LocalStorageBackend from 'i18next-localstorage-backend';
import HttpBackend from 'i18next-http-backend'; // Import HttpBackend

i18n
  .use(LocalStorageBackend) // To store language preference in local storage
  .use(LanguageDetector) // To detect user language
  .use(HttpBackend) // Use HttpBackend to load translations dynamically
  .use(initReactI18next) // Passes i18n instance to react-i18next
  .init({
    fallbackLng: 'en', // Default language if detection fails
    debug: false, // Set to true for debugging
    interpolation: {
      escapeValue: false, // React already escapes by default
    },
    // Remove static resources, as HttpBackend will load them
    // resources: {
    //   en: { translation: enTranslation },
    //   es: { translation: esTranslation },
    //   fr: { translation: frTranslation },
    //   de: { translation: deTranslation },
    //   zh: { translation: zhTranslation },
    //   ja: { translation: jaTranslation },
    //   ar: { translation: arTranslation },
    //   hi: { translation: hiTranslation },
    //   ru: { translation: ruTranslation },
    //   pt: { translation: ptTranslation },
    //   uk: { translation: ukTranslation },
    // },
    backend: {
      loadPath: '/locales/{{lng}}.json', // Path to load translations
    },
    detection: {
      order: ['localStorage', 'navigator'], // Order of language detection
      caches: ['localStorage'], // Cache user language in localStorage
    },
  });

export default i18n;