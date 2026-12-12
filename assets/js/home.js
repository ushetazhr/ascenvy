/* =========================================================
   Ascenvy — beranda
   ========================================================= */
(function () {
  'use strict';

  const state = GD.state;
  const ARROW = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- misi 5 menit (dinamis per jadwal hari ini) ---------- */

  const WORK = 40;
  const REST = 20;
  const dialog = document.querySelector('[data-misi-dialog]');
  const minutes = 5;
  const ring = document.querySelector('[data-misi-ring]');
  const display = document.querySelector('[data-timer-display]');
  const toggle = document.querySelector('[data-misi-toggle]');
  const reset = document.querySelector('[data-misi-reset]');
  const complete = document.querySelector('[data-misi-complete]');
  const countLabel = document.querySelector('[data-misi-check-count]');
  const phaseLabel = document.querySelector('[data-phase-label]');
  const nextMove = document.querySelector('[data-next-move]');
  const circumference = 326.7;

  let steps = [];
  let moveIdx = 0;
  let phase = 'work';
  let phaseLeft = WORK;
  let ticking = null;
  let running = false;
  let opened = false;

  /* langkah hari ini dari jadwal aktif (MW_SCHED) — fallback 4 langkah statis */
  function injectStepsToday() {
    const day = window.MW_SCHED ? MW_SCHED.getSchedule()?.days[MW_SCHED.todayIndex()] : null;
    const list = day && day.jenis !== 'rest' && day.list.length ? day.list : null;
    document.querySelectorAll('[data-misi-steps-home]').forEach((ul) => {
      ul.innerHTML = list
        ? [...new Set(['Pemanasan 3 menit'].concat(list.map((e) => `${GD.getMovement(e.slug)?.nama || e.slug}${e.sets ? ` · ${e.sets}×${e.reps}` : ''}`)))].slice(0, 6).map((text, i) => `<li><span class="misi-step__check">${String(i + 1).padStart(2, '0')}</span><span class="misi-step__label">${GD.escapeHtml(text)}</span></li>`).join('')
        : `<li><span class="misi-step__check">01</span><span class="misi-step__label">Jalan di tempat</span></li>
           <li><span class="misi-step__check">02</span><span class="misi-step__label">Squat dasar · 2×8</span></li>
           <li><span class="misi-step__check">03</span><span class="misi-step__label">Plank lutut · 2×20 dtk</span></li>
           <li><span class="misi-step__check">04</span><span class="misi-step__label">Napas &amp; peregangan</span></li>`;
    });
    const modalList = dialog?.querySelector('[data-misi-modal-list]');
    if (modalList) {
      const raw = list
        ? ['Pemanasan 3 menit'].concat(list.map((e) => `${GD.getMovement(e.slug)?.nama || e.slug}${e.sets ? ` · ${e.sets}×${e.reps}` : ''}`))
        : ['Jalan di tempat', 'Squat dasar', 'Plank lutut', 'Napas & peregangan'];
      const labels = [...new Set(raw)]; /* buang duplikat same-name */
      modalList.innerHTML = labels.map((text) => `<li><label class="checkline"><input type="checkbox" data-misi-step><span>${GD.escapeHtml(text)}</span></label></li>`).join('');
      modalList.querySelectorAll('[data-misi-step]').forEach((input) => input.addEventListener('change', paintSteps));
    }
    steps = [...dialog.querySelectorAll('[data-misi-step]')];
    moveIdx = 0;
  }
  document.addEventListener('mw:change', injectStepsToday);
  injectStepsToday();
  paintSteps();

  const moveName = (i) => {
    const input = steps[i];
    const label = input?.closest('li')?.querySelector('span:last-child');
    return label ? label.textContent : '';
  };

  function paintTimer() {
    if (display) display.textContent = `0:${String(Math.max(0, phaseLeft)).padStart(2, '0')}`;
    if (ring) {
      const total = phase === 'work' ? WORK : REST;
      ring.style.strokeDashoffset = String(circumference * (1 - phaseLeft / total));
    }
    if (toggle) {
      const label = toggle.querySelector('[data-toggle-label]');
      if (label) label.textContent = running ? (phase === 'work' ? 'Kerja' : 'Istirahat') : moveIdx === 0 && phaseLeft === WORK ? 'Mulai' : 'Lanjut';
    }
    if (phaseLabel) phaseLabel.textContent = running || phaseLeft !== WORK || moveIdx !== 0
      ? `${phase === 'work' ? 'Kerja' : 'Istirahat'} ${moveName(Math.min(moveIdx, Math.max(0, steps.length - 1)))} · ${phaseLeft} dtk`
      : '';
    if (nextMove) nextMove.textContent = phase === 'work' ? `Berikutnya: istirahat ${REST} dtk` : (steps[moveIdx + 1] ? `Berikutnya: ${moveName(moveIdx + 1)}` : 'Terakhir!');
    document.querySelectorAll('[data-timer-mini]').forEach((el) => (el.textContent = `0:${String(Math.max(0, phaseLeft)).padStart(2, '0')}`));
  }

  function stopTimer() {
    if (ticking) window.clearInterval(ticking);
    ticking = null;
    running = false;
    paintTimer();
  }

  function startTimer() {
    if (ticking) window.clearInterval(ticking);
    running = true;
    paintTimer();
    ticking = window.setInterval(() => {
      phaseLeft -= 1;
      if (phaseLeft <= 0) {
        if (phase === 'work') { phase = 'rest'; phaseLeft = REST; /* gerakan sama saat istirahat */ }
        else { phase = 'work'; phaseLeft = WORK; moveIdx += 1; }
        if (moveIdx >= steps.length && phase === 'work') {
          moveIdx = steps.length - 1;
          stopTimer();
          GD.toast('Rangkaian 5 menit selesai tuntas. Centang semua langkahnya.', { icon: '⏱️' });
          paintTimer();
          return;
        }
        steps[moveIdx]?.closest('li')?.classList.remove('is-checked');
      }
      paintTimer();
    }, 1000);
  }

  function paintSteps() {
    const checked = steps.filter((input) => input.checked).length;
    if (countLabel) countLabel.textContent = `${checked}/${steps.length}`;
    if (complete) complete.disabled = checked < steps.length;
    steps.forEach((input) => {
      const row = input.closest('li');
      if (row) row.classList.toggle('is-checked', input.checked);
    });
  }

  function resetMisi() {
    stopTimer();
    moveIdx = 0;
    phase = 'work';
    phaseLeft = WORK;
    steps.forEach((input) => { input.checked = false; });
    paintTimer();
    paintSteps();
  }

  /* ---------- level pertama kali (modal) ---------- */
  const dlgLevel = document.querySelector('#mw-dialog-level');
  if (window.MW_SCHED && dlgLevel) {
    const lvCards = [...dlgLevel.querySelectorAll('[data-mw-level]')];
    const lvSave = dlgLevel.querySelector('[data-mw-level-save]');
    const lvPick = (val) => {
      lvCards.forEach((card) => {
        const on = card.dataset.mwLevel === val;
        card.classList.toggle('is-selected', on);
        card.setAttribute('aria-checked', String(on));
      });
      lvSave.dataset.level = val;
    };
    lvCards.forEach((card) => card.addEventListener('click', () => lvPick(card.dataset.mwLevel)));
    lvSave.addEventListener('click', () => {
      const val = lvSave.dataset.level || 'pemula';
      MW_SCHED.setLevel(val);
      MW_SCHED.setOnboarded();
      GD.closeDialog(dlgLevel);
      injectStepsToday();
      paintTimer();
      paintSteps();
      const picked = lvCards.find((card) => card.dataset.mwLevel === val);
      GD.toast(`Level "${picked.querySelector('.lv-card__title').textContent}" dipilih.`, { icon: '🎯' });
    });
    document.querySelectorAll('[data-mw-open-level]').forEach((b) => b.addEventListener('click', () => {
      lvPick(MW_SCHED.getLevel());
      GD.openDialog(dlgLevel);
    }));
    lvPick(MW_SCHED.getLevel());
    if (!MW_SCHED.isOnboarded()) GD.openDialog(dlgLevel);
  }

  /*
---------- sesi interaktif launcher ---------- */
  document.querySelectorAll('[data-open-sesi]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      if (btn.tagName === 'A') return; /* anchor navigasi normal ke sesi.html */
      event.preventDefault();
      window.location.assign('sesi.html');
    });
  });

  if (dialog) {
    document.querySelectorAll('[data-open-misi]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        if (!opened) {
          resetMisi();
          opened = true;
        }
        GD.openDialog(dialog);
      });
    });

    dialog.addEventListener('close', () => { stopTimer(); opened = false; });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && running) stopTimer();
    });
  }

  if (toggle) {
    toggle.addEventListener('click', () => {
      if (running) stopTimer();
      else startTimer();
    });
  }

  if (reset) {
    reset.addEventListener('click', resetMisi);
  }


  if (complete) {
    complete.addEventListener('click', () => {
      if (steps.some((input) => !input.checked)) {
        GD.toast('Centang semua langkah dulu, ya.', { type: 'warn' });
        return;
      }
      stopTimer();
      GD.logSession({ movement: null, minutes, kind: 'misi' });
      if (dialog) GD.closeDialog(dialog);
      paintHomeStatus();
    });
  }

  paintTimer();
  paintSteps();

  /* ---------- home status, week strip, continue ---------- */

  function paintHomeStatus() {
    const misiToday = GD.state.sessions.some((s) => s.kind === 'misi' && GD.dateKey(new Date(s.date)) === GD.dateKey(new Date()));
    document.querySelectorAll('[data-misi-status]').forEach((el) => {
      el.textContent = misiToday ? 'Misi hari ini selesai ✓ — besok tinggal lanjut.' : '5 menit · tanpa alat · bisa di kamar';
    });
    document.querySelectorAll('[data-hero-status]').forEach((el) => {
      el.textContent = misiToday ? 'Hari ini sudah gerak ✓' : 'Belum gerak hari ini';
    });
  }

  function renderContinue(stats) {
    const root = document.querySelector('[data-continue-home]');
    if (!root) return;
    const slug = GD.state.lastMovement || GD.state.playlist[GD.state.playlist.length - 1];
    const movement = slug ? GD.getMovement(slug) : null;

    if (!movement) {
      root.innerHTML = `<div class="resume-empty">
  <div>
    <p class="eyebrow">Baru mulai?</p>
    <h3>Satu gerakan sudah cukup.</h3>
    <p>Pilih satu gerakan pemula, lakukan 5 menit, lalu tandai selesai. Besok tinggal lanjut—nggak perlu sempurna.</p>
  </div>
  <div class="hero__actions">
    <a class="btn btn--lime" href="mulai.html">Mulai di Sini ${ARROW}</a>
    <a class="btn btn--ghost" href="gerakan.html">Lihat gerakan</a>
  </div>
</div>`;
      return;
    }

    const target = 30;
    const percent = Math.min(100, Math.round((stats.last7Minutes / target) * 100));
    root.innerHTML = `<div class="resume-grid">
  <a class="resume-card" href="gerakan/${movement.slug}.html">
    <span class="resume-card__icon" aria-hidden="true">${GD.escapeHtml(movement.name.slice(0, 2).toUpperCase())}</span>
    <div class="resume-card__body">
      <span class="resume-card__label">Lanjutkan di mana kamu berhenti</span>
      <h3>${GD.escapeHtml(movement.name)}</h3>
      <p>${GD.escapeHtml(movement.subtitle)} · ${movement.minutes} menit · ${GD.escapeHtml(movement.level)}</p>
    </div>
    <span class="resume-card__go" aria-hidden="true">${ARROW}</span>
  </a>
  <div class="resume-side">
    <div>
      <div class="resume-side__title"><span>Minggu ini</span><span>${stats.last7Minutes} menit</span></div>
      <div class="mini-progress" aria-hidden="true"><span style="width:${percent}%"></span></div>
    </div>
    <div class="resume-side__title"><span>Target lembut</span><span>${target} menit</span></div>
    <a class="text-link" href="progres.html">Lihat progres ${ARROW}</a>
  </div>
</div>`;
  }

  function renderWeek() {
    document.querySelectorAll('[data-home-day]').forEach((el) => {
      const day = Number(el.getAttribute('data-home-day'));
      el.classList.toggle('is-done', GD.state.missionDays.includes(day));
    });
    document.querySelectorAll('[data-home-week-count]').forEach((el) => {
      el.textContent = `${GD.state.missionDays.length}/7 selesai`;
    });
    document.querySelectorAll('[data-home-week-bar]').forEach((el) => {
      el.style.width = `${Math.round((GD.state.missionDays.length / 7) * 100)}%`;
    });
  }

  document.querySelectorAll('[data-class-code-input]').forEach((input) => {
    input.addEventListener('input', () => {
      input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    });
  });

  function paint(stats) {
    paintHomeStatus();
    renderContinue(stats);
    renderWeek();
  }

  document.addEventListener('gd:change', (event) => paint(event.detail));
  paint(GD.getStats());
})();
