// ==========================================
// 4. Security Checklists & Progress Persistence
// ==========================================
const STORAGE_KEY = 'cyber_student_checklist_progress';
const checklistCheckboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
const progressPercent = document.getElementById('progressPercent');
const progressFill = document.getElementById('progressFill');
const resetBtn = document.getElementById('resetChecklistBtn');

function loadChecklistState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const checkedIds = JSON.parse(saved);
      checklistCheckboxes.forEach(cb => {
        if (checkedIds.includes(cb.id)) {
          cb.checked = true;
        }
      });
    }
  } catch (err) {
    console.warn('Could not access localStorage:', err);
  }
  updateChecklistProgress();
}

function saveChecklistState() {
  const checkedIds = [];
  checklistCheckboxes.forEach(cb => {
    if (cb.checked) {
      checkedIds.push(cb.id);
    }
  });

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
  } catch (err) {
    console.warn('Could not save to localStorage:', err);
  }

  updateChecklistProgress();
}

function updateChecklistProgress() {
  const total = checklistCheckboxes.length;
  if (total === 0) return;

  let checkedCount = 0;
  checklistCheckboxes.forEach(cb => {
    if (cb.checked) checkedCount++;
  });

  const percent = Math.round((checkedCount / total) * 100);
  if (progressPercent) progressPercent.textContent = `${percent}%`;
  if (progressFill) progressFill.style.width = `${percent}%`;
}

checklistCheckboxes.forEach(cb => {
  cb.addEventListener('change', saveChecklistState);
});

if (resetBtn) {
  resetBtn.addEventListener('click', function () {
    checklistCheckboxes.forEach(cb => {
      cb.checked = false;
    });
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn('Error clearing localStorage:', err);
    }
    updateChecklistProgress();
  });
}

