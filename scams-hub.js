// ==========================================
// 5. Scam Awareness Hub & Category Filtering
// ==========================================
let allScams = [];
let activeCategory = 'all';
const scamGrid = document.getElementById('scamGrid');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.btn-filter');

function fetchScamData() {
  const langData = bilingualContentData[currentActiveLang] || bilingualContentData.en;
  allScams = langData.scams_and_faqs;
  filterScamList();
  renderQuiz(langData.quiz_questions);
}

function renderScams(items) {
  if (!scamGrid) return;
  const dict = i18nDictionary[currentActiveLang];

  if (items.length === 0) {
    scamGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">${dict.scam_no_results}</p>`;
    return;
  }

  scamGrid.innerHTML = items.map(item => `
    <div class="scam-card">
      <div>
        <span class="scam-card-badge">${item.category_label}</span>
        <h3>${item.title}</h3>
        <p>${item.description}</p>
      </div>
      <div class="tips-list">
        <strong>${dict.scam_tips_title}</strong>
        <ul>
          ${item.tips.map(tip => `<li>${tip}</li>`).join('')}
        </ul>
      </div>
    </div>
  `).join('');
}

function filterScamList() {
  const query = (searchInput ? searchInput.value : '').trim().toLowerCase();

  const filtered = allScams.filter(item => {
    const matchesCategory = (activeCategory === 'all') || (item.category === activeCategory);
    const matchesQuery = !query || 
      item.title.toLowerCase().includes(query) || 
      item.description.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  renderScams(filtered);
}

if (searchInput) {
  searchInput.addEventListener('input', filterScamList);
}

filterButtons.forEach(btn => {
  btn.addEventListener('click', function () {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCategory = btn.getAttribute('data-category');
    filterScamList();
  });
});

