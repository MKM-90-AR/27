// ==========================================
// 13. Application Startup Entry Point
// ==========================================
document.addEventListener('DOMContentLoaded', function () {
  let initialThemePref = 'system';
  let initialLangPref = 'auto';

  try {
    initialThemePref = localStorage.getItem(THEME_STORAGE_KEY) || 'system';
  } catch (e) {}

  try {
    initialLangPref = localStorage.getItem(LANG_STORAGE_KEY) || 'auto';
  } catch (e) {}

  loadChecklistState();
  updateThemeUI(initialThemePref);
  updateLanguageUI(initialLangPref);
  initAuthSession();
  switchPortalLocation('hub', false);
  switchChecklistSubPage(1);
  renderCommunicationSection();
  renderPortalAiChat();
});
