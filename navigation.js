// ==========================================
// 8. Multi-Page Navigation & Checklists Sub-Page Pagination
// ==========================================
const LOCATION_SECTIONS = ['password-analyzer', 'checklists', 'scams', 'quiz', 'community', 'ai-assistant'];
let currentLocationView = 'hub';
let currentChecklistPage = 1;

const portalEntryLocations = document.getElementById('portal-entry-locations');
const activeLocationBar = document.getElementById('activeLocationBar');
const currentLocationLabel = document.getElementById('currentLocationLabel');
const backToHubBtn = document.getElementById('backToHubBtn');
const locTabButtons = document.querySelectorAll('[data-loc-btn]');
const hubCards = document.querySelectorAll('[data-open-loc]');
const navLocLinks = document.querySelectorAll('[data-loc-target]');
const hubChecklistBadge = document.getElementById('hubChecklistBadge');

const chkPageTabs = document.querySelectorAll('[data-chk-page]');
const chkPagePanels = document.querySelectorAll('[data-chk-panel]');
const prevChkPageBtn = document.getElementById('prevChkPageBtn');
const nextChkPageBtn = document.getElementById('nextChkPageBtn');
const chkPageIndicator = document.getElementById('chkPageIndicator');

function switchChecklistSubPage(pageNum) {
  currentChecklistPage = Math.max(1, Math.min(3, parseInt(pageNum, 10) || 1));

  chkPageTabs.forEach(tab => {
    tab.classList.toggle('active', parseInt(tab.getAttribute('data-chk-page'), 10) === currentChecklistPage);
  });

  chkPagePanels.forEach(panel => {
    const pNum = parseInt(panel.getAttribute('data-chk-panel'), 10);
    if (pNum === currentChecklistPage) {
      panel.classList.remove('portal-section-hidden');
    } else {
      panel.classList.add('portal-section-hidden');
    }
  });

  if (prevChkPageBtn) prevChkPageBtn.disabled = (currentChecklistPage === 1);
  if (nextChkPageBtn) nextChkPageBtn.disabled = (currentChecklistPage === 3);
  if (chkPageIndicator) {
    chkPageIndicator.textContent = currentActiveLang === 'ar'
      ? `صفحة ${currentChecklistPage} من 3`
      : `Page ${currentChecklistPage} of 3`;
  }
}

chkPageTabs.forEach(tab => {
  tab.addEventListener('click', function () {
    switchChecklistSubPage(tab.getAttribute('data-chk-page'));
  });
});

if (prevChkPageBtn) {
  prevChkPageBtn.addEventListener('click', function () {
    if (currentChecklistPage > 1) switchChecklistSubPage(currentChecklistPage - 1);
  });
}

if (nextChkPageBtn) {
  nextChkPageBtn.addEventListener('click', function () {
    if (currentChecklistPage < 3) switchChecklistSubPage(currentChecklistPage + 1);
  });
}

function updateHubChecklistBadge() {
  if (!hubChecklistBadge) return;
  const total = checklistCheckboxes.length || 11;
  let checkedCount = 0;
  checklistCheckboxes.forEach(cb => { if (cb.checked) checkedCount++; });
  const pct = Math.round((checkedCount / total) * 100);
  hubChecklistBadge.textContent = currentActiveLang === 'ar' ? `مكتمل ${pct}%` : `${pct}% Done`;
}

function switchPortalLocation(targetLoc, scrollIntoView = true) {
  currentLocationView = targetLoc;

  locTabButtons.forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-loc-btn') === targetLoc);
  });

  const dict = i18nDictionary[currentActiveLang] || i18nDictionary.ar;

  if (targetLoc === 'hub') {
    if (portalEntryLocations) portalEntryLocations.classList.remove('portal-section-hidden');
    if (activeLocationBar) activeLocationBar.classList.add('portal-section-hidden');
    LOCATION_SECTIONS.forEach(secId => {
      const el = document.getElementById(secId);
      if (el) el.classList.add('portal-section-hidden');
    });
  } else {
    if (portalEntryLocations) portalEntryLocations.classList.add('portal-section-hidden');
    if (activeLocationBar) activeLocationBar.classList.remove('portal-section-hidden');
    LOCATION_SECTIONS.forEach(secId => {
      const el = document.getElementById(secId);
      if (el) {
        if (secId === targetLoc) {
          el.classList.remove('portal-section-hidden');
        } else {
          el.classList.add('portal-section-hidden');
        }
      }
    });

    const locTitleMap = {
      'password-analyzer': dict.pwd_title,
      'checklists': dict.chk_title,
      'scams': dict.scam_title,
      'quiz': dict.quiz_title,
      'community': dict.comm_title,
      'ai-assistant': dict.ai_title
    };
    if (currentLocationLabel) {
      currentLocationLabel.textContent = locTitleMap[targetLoc] || '';
    }
  }

  updateHubChecklistBadge();
  switchChecklistSubPage(currentChecklistPage);

  if (scrollIntoView) {
    const navBarEl = document.getElementById('locations-hub');
    if (navBarEl) {
      navBarEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

locTabButtons.forEach(btn => {
  btn.addEventListener('click', function () {
    const target = btn.getAttribute('data-loc-btn');
    switchPortalLocation(target, true);
  });
});

hubCards.forEach(card => {
  card.addEventListener('click', function () {
    const target = card.getAttribute('data-open-loc');
    switchPortalLocation(target, true);
  });
});

navLocLinks.forEach(link => {
  link.addEventListener('click', function (e) {
    e.preventDefault();
    const target = link.getAttribute('data-loc-target');
    if (target) {
      switchPortalLocation(target, true);
    }
  });
});

if (backToHubBtn) {
  backToHubBtn.addEventListener('click', function () {
    switchPortalLocation('hub', true);
  });
}

checklistCheckboxes.forEach(cb => {
  cb.addEventListener('change', updateHubChecklistBadge);
});
if (resetBtn) {
  resetBtn.addEventListener('click', updateHubChecklistBadge);
}

