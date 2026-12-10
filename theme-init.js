    (function() {
      const THEME_STORAGE_KEY = 'cyber_portal_theme_pref';
      const LANG_STORAGE_KEY = 'cyber_portal_lang_pref';

      // 1. Detect System/Browser Theme (Dark or Light)
      function getSystemTheme() {
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }

      function applyInitialTheme(preference) {
        const effectiveTheme = (preference === 'system' || !preference) ? getSystemTheme() : preference;
        document.documentElement.setAttribute('data-theme', effectiveTheme);
        document.documentElement.setAttribute('data-theme-pref', preference || 'system');
      }

      // 2. Detect Browser Language (Arabic or English)
      function getBrowserLanguage() {
        const navLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
        return navLang.startsWith('ar') ? 'ar' : 'en';
      }

      function applyInitialLanguage(preference) {
        const effectiveLang = (preference === 'auto' || !preference) ? getBrowserLanguage() : preference;
        const dir = effectiveLang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.setAttribute('lang', effectiveLang);
        document.documentElement.setAttribute('dir', dir);
        document.documentElement.setAttribute('data-lang', effectiveLang);
        document.documentElement.setAttribute('data-lang-pref', preference || 'auto');
      }

      try {
        const savedThemePref = localStorage.getItem(THEME_STORAGE_KEY) || 'system';
        applyInitialTheme(savedThemePref);
      } catch (e) {
        applyInitialTheme('system');
      }

      try {
        const savedLangPref = localStorage.getItem(LANG_STORAGE_KEY) || 'auto';
        applyInitialLanguage(savedLangPref);
      } catch (e) {
        applyInitialLanguage('auto');
      }
    })();
