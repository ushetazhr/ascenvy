/* =========================================================
   Ascenvy — Cek Gerak quiz
   ========================================================= */
(function () {
  'use strict';

  function initQuiz(root) {
    const id = root.getAttribute('data-quiz-id') || 'home';
    const result = root.querySelector('[data-quiz-result]');
    const reset = root.querySelector('[data-quiz-reset]');
    const answerMap = {};

    root.querySelectorAll('[data-quiz-row]').forEach((row, index) => {
      const key = String(index);
      answerMap[key] = null;
      row.querySelectorAll('[data-answer]').forEach((btn) => {
        btn.addEventListener('click', () => {
          row.querySelectorAll('[data-answer]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
          btn.setAttribute('aria-pressed', 'true');
          answerMap[key] = btn.getAttribute('data-answer');
          if (Object.values(answerMap).every(Boolean)) showResult();
        });
      });
    });

    function showResult() {
      if (!result) return;
      const answers = Object.values(answerMap);
      const allYes = answers.every((a) => a === 'ya');
      const rows = [...root.querySelectorAll('[data-quiz-row]')];
      const problemIndex = answers.findIndex((a) => a === 'belum');
      const problem = problemIndex >= 0 ? rows[problemIndex].querySelector('p').textContent.replace(/^\d+/, '').trim() : '';
      result.hidden = false;
      result.classList.toggle('quiz-result--warn', !allYes);
      if (allYes) {
        result.innerHTML = '<strong>Siap gerak.</strong>Bentuk sudah aman. Ingat: kualitas dulu, bukan kecepatan.';
      } else {
        result.innerHTML = `<strong>Perbaiki satu hal dulu.</strong>${escapeHtml(problem)} Kecilkan rentang gerak atau minta guru/teman melihat bentukmu. Kalau terasa nyeri, berhenti.`;
      }

      const done = GD.state.quizDone.includes(id);
      if (!done) {
        GD.update((state) => {
          if (!state.quizDone.includes(id)) state.quizDone.push(id);
        });
      }
    }

    if (reset) {
      reset.addEventListener('click', () => {
        Object.keys(answerMap).forEach((key) => { answerMap[key] = null; });
        root.querySelectorAll('[data-answer]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        if (result) {
          result.hidden = true;
          result.textContent = '';
          result.classList.remove('quiz-result--warn');
        }
      });
    }

    function escapeHtml(value) {
      return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
    }
  }

  document.querySelectorAll('[data-quiz]').forEach(initQuiz);
})();
