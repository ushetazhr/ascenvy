/* =========================================================
   Ascenvy — mulai di sini
   ========================================================= */
(function () {
  'use strict';

  const page = document.querySelector('[data-start-page]');
  if (!page) return;

  const state = GD.state;
  const ack = page.querySelector('[data-safety-ack]');
  const submit = page.querySelector('[data-start-submit]');
  const countEl = page.querySelector('[data-start-count]');
  const progress = page.querySelector('[data-start-progress]');
  const result = page.querySelector('[data-start-result]');
  const message = page.querySelector('[data-start-message]');
  const recommendations = page.querySelector('[data-recommendations]');
  const warning = page.querySelector('[data-readiness-warning]');

  const answers = {
    sehat: state.readiness?.sehat || null,
    nyeri: state.readiness?.nyeri || null,
    ruang: state.readiness?.ruang || null
  };
  let selectedLevel = state.onboarded ? state.level : '';
  let safety = Boolean(state.safetyAck);

  const groups = {
    sehat: page.querySelector('[data-readiness-q="sehat"]'),
    nyeri: page.querySelector('[data-readiness-q="nyeri"]'),
    ruang: page.querySelector('[data-readiness-q="ruang"]')
  };

  if (ack) ack.checked = safety;

  Object.entries(groups).forEach(([key, group]) => {
    if (!group) return;
    group.querySelectorAll('[data-answer]').forEach((btn) => {
      const value = btn.getAttribute('data-answer');
      if (answers[key] === value) btn.setAttribute('aria-pressed', 'true');
      btn.addEventListener('click', () => {
        answers[key] = value;
        group.querySelectorAll('[data-answer]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        paint();
      });
    });
  });

  ack?.addEventListener('change', () => {
    safety = ack.checked;
    paint();
  });

  page.querySelectorAll('[data-level-card]').forEach((btn) => {
    const level = btn.getAttribute('data-level-card');
    if (selectedLevel === level) btn.setAttribute('aria-pressed', 'true');
    btn.addEventListener('click', () => {
      selectedLevel = level;
      page.querySelectorAll('[data-level-card]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      paint();
    });
  });

  function warningMessages() {
    const messages = [];
    if (answers.sehat === 'tidak') messages.push('Kalau hari ini kamu kurang sehat, istirahat dulu. Jangan paksa latihan berat.');
    if (answers.nyeri === 'ya') messages.push('Nyeri sendi atau cedera yang belum sembuh perlu diperiksa orang dewasa atau tenaga kesehatan dulu.');
    if (answers.ruang === 'tidak') messages.push('Cari ruang aman dulu: lantai rata, tidak licin, dan cukup untuk berbaring.');
    return messages;
  }

  function paint() {
    const answered = Object.values(answers).every(Boolean);
    const checks = [safety, answered, Boolean(selectedLevel)];
    const done = checks.filter(Boolean).length;

    if (countEl) countEl.textContent = String(done);
    if (progress) progress.style.width = `${(done / 3) * 100}%`;
    page.querySelectorAll('[data-status-item]').forEach((item) => {
      const key = item.getAttribute('data-status-item');
      const isDone = key === 'safety' ? safety : key === 'quiz' ? answered : Boolean(selectedLevel);
      item.classList.toggle('is-done', isDone);
    });

    const messages = answered ? warningMessages() : [];
    if (warning) {
      warning.hidden = messages.length === 0;
      const copy = warning.querySelector('[data-warning-copy]');
      if (copy) copy.innerHTML = messages.map((text) => `<p>${GD.escapeHtml(text)}</p>`).join('');
    }

    if (submit) {
      submit.disabled = !safety || !answered || !selectedLevel;
      if (!safety) submit.setAttribute('aria-describedby', 'start-hint');
    }
  }

  function showResult(scroll = true) {
    if (!result) return;
    const messages = warningMessages();
    result.hidden = false;

    if (message) {
      if (messages.length) {
        message.innerHTML = `Pilihan level <strong>${GD.escapeHtml(selectedLevel || state.level)}</strong> sudah disimpan. Tapi hari ini, utamakan pemulihan: jalan santai 5–10 menit atau istirahat. Kalau nyeri atau gejala berlanjut, bicara dengan orang dewasa atau tenaga kesehatan.`;
      } else {
        message.innerHTML = `Level <strong>${GD.escapeHtml(selectedLevel || state.level)}</strong> sudah disimpan. Mulai dari 5 menit, beri jeda, dan tambah hanya kalau gerakan terasa nyaman. Kamu bisa mengubah pilihan ini kapan saja.`;
      }
    }

    if (recommendations) {
      const level = selectedLevel || state.level || 'Pemula';
      const pool = GD.MOVEMENTS.filter((movement) => movement.level === level);
      const fallback = GD.MOVEMENTS.filter((movement) => movement.level === 'Pemula');
      const picks = (pool.length >= 3 ? pool : [...pool, ...fallback]).slice(0, 3);
      recommendations.innerHTML = picks.map((movement) => `<a class="movement-card" href="gerakan/${movement.slug}.html" style="text-decoration:none">
  <div class="movement-card__top"><span class="tag tag--${movement.category === 'Seluruh Tubuh' ? 'seluruh-tubuh' : movement.category.toLowerCase()}">${GD.escapeHtml(movement.category)}</span></div>
  <h3 class="movement-card__title">${GD.escapeHtml(movement.name)}</h3>
  <p class="movement-card__sub">${GD.escapeHtml(movement.subtitle)}</p>
  <div class="movement-card__meta"><span>${movement.minutes} menit</span><span class="level-dot level-dot--${movement.level.toLowerCase()}">${GD.escapeHtml(movement.level)}</span></div>
</a>`).join('');
    }

    if (scroll) {
      window.setTimeout(() => {
        result.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      }, 60);
    }
  }

  submit?.addEventListener('click', () => {
    if (!safety || !Object.values(answers).every(Boolean) || !selectedLevel) {
      GD.toast('Lengkapi aturan keselamatan, mini-tes, dan pilih level dulu.', { type: 'warn' });
      return;
    }
    GD.update((draft) => {
      draft.safetyAck = true;
      draft.readiness = { ...answers };
      draft.level = selectedLevel;
      draft.onboarded = true;
    });
    showResult(true);
    GD.toast('Panduan tersimpan. Rekomendasi sudah disesuaikan.', { icon: '✓' });
  });

  paint();
  if (state.onboarded) showResult(false);
})();
