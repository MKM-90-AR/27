// ==========================================
// 2. Automatic Browser Language & Theme Algorithms
// ==========================================
const THEME_STORAGE_KEY = 'cyber_portal_theme_pref';
const LANG_STORAGE_KEY = 'cyber_portal_lang_pref';

const themeButtons = document.querySelectorAll('.theme-btn');
const langButtons = document.querySelectorAll('.lang-btn');
const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

let currentActiveLang = 'en'; // 'ar' or 'en'

// Detect browser language ('ar' if browser is Arabic, otherwise 'en')
function detectBrowserLanguage() {
  const navLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
  return navLang.startsWith('ar') ? 'ar' : 'en';
}

// Detect OS/Browser theme ('dark' or 'light')
function detectSystemTheme() {
  return systemDarkQuery.matches ? 'dark' : 'light';
}

// Apply Theme (Light / Dark / System Auto)
function updateThemeUI(pref) {
  const effectiveTheme = (pref === 'system') ? detectSystemTheme() : pref;
  document.documentElement.setAttribute('data-theme', effectiveTheme);
  document.documentElement.setAttribute('data-theme-pref', pref);

  themeButtons.forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-theme-option') === pref);
  });
}

function setThemePreference(pref) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch (err) {
    console.warn('Unable to save theme preference:', err);
  }
  updateThemeUI(pref);
}

// Apply Language & Direction (RTL for Arabic, LTR for English, or Auto)
function updateLanguageUI(pref) {
  currentActiveLang = (pref === 'auto') ? detectBrowserLanguage() : pref;
  const dir = currentActiveLang === 'ar' ? 'rtl' : 'ltr';

  document.documentElement.setAttribute('lang', currentActiveLang);
  document.documentElement.setAttribute('dir', dir);
  document.documentElement.setAttribute('data-lang', currentActiveLang);
  document.documentElement.setAttribute('data-lang-pref', pref);

  langButtons.forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-lang-option') === pref);
  });

  const dict = i18nDictionary[currentActiveLang];
  document.title = dict.page_title;

  // Translate all static elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  // Translate placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) {
      el.setAttribute('placeholder', dict[key]);
    }
  });

  // Update password visibility toggle button text
  if (togglePasswordBtn && passwordInput) {
    const isPassword = passwordInput.getAttribute('type') === 'password';
    togglePasswordBtn.textContent = isPassword ? dict.pwd_show : dict.pwd_hide;
  }

  // Re-evaluate password analyzer in active language
  if (passwordInput) {
    evaluatePassword(passwordInput.value);
  }

  // Re-render Scam Hub and Quiz in active language
  fetchScamData();
  if (typeof updateHubChecklistBadge === 'function') updateHubChecklistBadge();
  if (typeof switchChecklistSubPage === 'function') switchChecklistSubPage(currentChecklistPage);
  if (typeof setAuthTabMode === 'function') setAuthTabMode(currentAuthTab);
  if (typeof renderCommunicationSection === 'function') renderCommunicationSection();
  if (typeof portalAiHistory !== 'undefined' && portalAiHistory.length === 1 && portalAiHistory[0].role === 'bot') {
    portalAiHistory[0].text = getInitialAiGreeting();
    renderPortalAiChat();
  }
}

function setLanguagePreference(pref) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, pref);
  } catch (err) {
    console.warn('Unable to save language preference:', err);
  }
  updateLanguageUI(pref);
}

// Bind Theme Switcher Buttons
themeButtons.forEach(btn => {
  btn.addEventListener('click', function () {
    setThemePreference(btn.getAttribute('data-theme-option'));
  });
});

// Bind Language Switcher Buttons
langButtons.forEach(btn => {
  btn.addEventListener('click', function () {
    setLanguagePreference(btn.getAttribute('data-lang-option'));
  });
});

// Real-time listener: automatically updates theme when OS/Browser theme changes
if (systemDarkQuery.addEventListener) {
  systemDarkQuery.addEventListener('change', function () {
    let currentPref = 'system';
    try {
      currentPref = localStorage.getItem(THEME_STORAGE_KEY) || 'system';
    } catch (e) {}
    if (currentPref === 'system') {
      updateThemeUI('system');
    }
  });
}

// Listen for browser language change events automatically
window.addEventListener('languagechange', function () {
  let currentLangPref = 'auto';
  try {
    currentLangPref = localStorage.getItem(LANG_STORAGE_KEY) || 'auto';
  } catch (e) {}
  if (currentLangPref === 'auto') {
    updateLanguageUI('auto');
  }
});

// Sync both Theme and Language across open tabs automatically
window.addEventListener('storage', function (event) {
  if (event.key === THEME_STORAGE_KEY && event.newValue) {
    updateThemeUI(event.newValue);
  }
  if (event.key === LANG_STORAGE_KEY && event.newValue) {
    updateLanguageUI(event.newValue);
  }
});

