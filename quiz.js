// ==========================================
// 6. Quick Security Quiz & Score Evaluator
// ==========================================
let quizData = [];
const quizContainer = document.getElementById('quizContainer');
const submitQuizBtn = document.getElementById('submitQuizBtn');
const quizResultBox = document.getElementById('quizResultBox');

function renderQuiz(questions) {
  quizData = questions;
  if (!quizContainer) return;

  // Preserve selected radio answers if user switches language mid-quiz
  const previousSelections = {};
  questions.forEach((_, qIdx) => {
    const sel = document.querySelector(`input[name="question_${qIdx}"]:checked`);
    if (sel) previousSelections[qIdx] = sel.value;
  });

  quizContainer.innerHTML = questions.map((q, qIndex) => `
    <div class="quiz-card" id="quiz-card-${qIndex}">
      <div class="quiz-question">${qIndex + 1}. ${q.question}</div>
      <div class="quiz-options">
        ${q.options.map((opt, optIndex) => `
          <label class="quiz-option" id="opt-label-${qIndex}-${optIndex}">
            <input type="radio" name="question_${qIndex}" value="${optIndex}" ${previousSelections[qIndex] == optIndex ? 'checked' : ''}>
            <span>${opt}</span>
          </label>
        `).join('')}
      </div>
      <div id="feedback-${qIndex}" style="margin-top: 10px; font-size: 0.88rem; display: none;"></div>
    </div>
  `).join('');

  if (quizResultBox) {
    quizResultBox.style.display = 'none';
  }
}

if (submitQuizBtn) {
  submitQuizBtn.addEventListener('click', function () {
    evaluateQuiz();
  });
}

function evaluateQuiz() {
  if (quizData.length === 0) return;
  const dict = i18nDictionary[currentActiveLang];

  let score = 0;
  let answeredCount = 0;

  quizData.forEach((q, qIndex) => {
    const selected = document.querySelector(`input[name="question_${qIndex}"]:checked`);
    const feedbackEl = document.getElementById(`feedback-${qIndex}`);

    if (selected) {
      answeredCount++;
      const val = parseInt(selected.value, 10);
      feedbackEl.style.display = 'block';

      if (val === q.correct) {
        score++;
        feedbackEl.style.color = '#10b981';
        feedbackEl.innerHTML = `<strong>${dict.quiz_correct_prefix}</strong> ${q.feedback}`;
      } else {
        feedbackEl.style.color = '#ef4444';
        feedbackEl.innerHTML = `<strong>${dict.quiz_wrong_prefix}</strong> ${q.feedback}`;
      }
    } else {
      if (feedbackEl) {
        feedbackEl.style.display = 'block';
        feedbackEl.style.color = '#f59e0b';
        feedbackEl.textContent = dict.quiz_unanswered;
      }
    }
  });

  if (answeredCount < quizData.length) {
    if (quizResultBox) {
      quizResultBox.style.display = 'block';
      quizResultBox.style.background = '#fffbeb';
      quizResultBox.style.borderColor = '#fef08a';
      quizResultBox.innerHTML = `
        <h3 style="color: #b45309;">${dict.quiz_notice_title}</h3>
        <p style="color: #92400e;">${dict.quiz_notice_desc}</p>
      `;
    }
    return;
  }

  let advice = '';
  if (score === 5) {
    advice = dict.quiz_advice_high;
  } else if (score >= 3) {
    advice = dict.quiz_advice_med;
  } else {
    advice = dict.quiz_advice_low;
  }

  if (quizResultBox) {
    quizResultBox.style.display = 'block';
    quizResultBox.style.background = score >= 3 ? '#f0fdf4' : '#fef2f2';
    quizResultBox.style.borderColor = score >= 3 ? '#bbf7d0' : '#fecaca';
    quizResultBox.innerHTML = `
      <h3 style="color: ${score >= 3 ? '#166534' : '#991b1b'};">${dict.quiz_score_title(score, quizData.length)}</h3>
      <p style="color: ${score >= 3 ? '#15803d' : '#b91c1c'};">${advice}</p>
      <button class="btn-reset" onclick="resetQuiz()" style="margin-top: 10px;">${dict.quiz_retake_btn}</button>
    `;
  }
}

window.resetQuiz = function () {
  document.querySelectorAll('input[type="radio"]').forEach(r => r.checked = false);
  document.querySelectorAll('[id^="feedback-"]').forEach(f => f.style.display = 'none');
  if (quizResultBox) quizResultBox.style.display = 'none';
};

