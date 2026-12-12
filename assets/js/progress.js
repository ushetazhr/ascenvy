/* =========================================================
   Ascenvy — halaman progres
   ========================================================= */
(function () {
  'use strict';

  const root = document.querySelector('[data-progress-page]');
  if (!root) return;

  const $ = (selector) => root.querySelector(selector);
  const ARROW = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const historyBox = $('[data-history]');
  const playlistBox = $('[data-playlist-list]');
  const resetDialog = document.querySelector('#reset-dialog');
  const exportBtn = $('[data-export]');

  function renderWeekDots() {
    const box = $('[data-week-dots]');
    if (!box) return;
    const activeDays = new Set(GD.state.sessions.map((s) => GD.dateKey(new Date(s.date))));
    const todayKey = GD.dateKey(new Date());
    const start = GD.weekStart(new Date());
    box.innerHTML = GD.DAYS.map((label, index) => {
      const date = GD.addDays(start, index);
      const key = GD.dateKey(date);
      const classes = ['week-dot'];
      if (activeDays.has(key)) classes.push('is-active');
      if (key === todayKey) classes.push('is-today');
      return `<span class="${classes.join(' ')}" title="${label}, ${activeDays.has(key) ? 'ada sesi' : 'belum ada sesi'}">${label}</span>`;
    }).join('');
  }

  function renderContinue(stats) {
    const box = $('[data-progress-continue]');
    if (!box) return;
    const slug = GD.state.lastMovement || GD.state.playlist[GD.state.playlist.length - 1];
    const movement = slug ? GD.getMovement(slug) : null;
    if (!movement) {
      box.innerHTML = `<div class="progress-empty">
  <p>Belum ada gerakan yang dibuka. Mulai dari yang paling ringan dulu.</p>
  <a class="btn btn--lime btn--sm btn--inline" href="gerakan.html?level=pemula">Pilih gerakan pemula ${ARROW}</a>
</div>`;
      return;
    }
    box.innerHTML = `<a class="progress-continue" href="gerakan/${movement.slug}.html">
  <span class="progress-continue__ico" aria-hidden="true">${GD.escapeHtml(movement.name.slice(0, 2).toUpperCase())}</span>
  <span class="progress-continue__body">
    <span>${stats.todayDone ? 'Sudah gerak hari ini' : 'Lanjutkan'}</span>
    <strong>${GD.escapeHtml(movement.name)}</strong>
    <small>${movement.minutes} menit · ${GD.escapeHtml(movement.level)} · ${GD.escapeHtml(movement.subtitle)}</small>
  </span>
  ${ARROW}
</a>`;
  }

  function renderChart(stats) {
    const box = $('[data-week-chart]');
    if (!box) return;
    const max = Math.max(...stats.last7.map((d) => d.minutes), 1);
    box.innerHTML = stats.last7.map((day) => {
      const height = day.minutes ? Math.max(6, Math.round((day.minutes / max) * 108)) : 4;
      return `<div class="bar-col${day.isToday ? ' is-today' : ''}${day.minutes ? '' : ' is-empty'}">
  <span class="bar-col__value">${day.minutes || ''}</span>
  <span class="bar-col__bar" style="height:${height}px"></span>
  <span class="bar-col__label">${day.label}</span>
</div>`;
    }).join('');
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', `Aktivitas tujuh hari terakhir: ${stats.last7.map((d) => `${d.label} ${d.minutes} menit`).join(', ')}.`);
  }

  function kindLabel(session) {
    if (session.kind === 'misi') return 'Misi 5 Menit';
    if (session.kind === 'tantangan') return 'Tantangan 7 hari';
    return 'Latihan';
  }

  function renderHistory(stats) {
    if (!historyBox) return;
    const sessions = [...GD.state.sessions].sort((a, b) => new Date(b.date) - new Date(a.date));
    if (!sessions.length) {
      historyBox.innerHTML = `<div class="progress-empty">
  <p>Riwayat masih kosong. Satu sesi 5 menit akan muncul di sini.</p>
  <a class="btn btn--ink btn--sm btn--inline" href="index.html#misi">Mulai misi 5 menit ${ARROW}</a>
</div>`;
      return;
    }
    const visible = sessions.slice(0, 20);
    historyBox.innerHTML = `<ul class="history-list">${visible.map((session) => {
      const d = new Date(session.date);
      const movement = GD.getMovement(session.movement);
      const name = movement?.name || (session.kind === 'misi' ? 'Misi 5 Menit' : 'Sesi latihan');
      return `<li class="history-item">
  <span class="history-item__date"><span class="history-item__day">${d.getDate()}</span><span class="history-item__month">${GD.MONTHS[d.getMonth()]}</span></span>
  <span class="history-item__body"><strong>${GD.escapeHtml(name)}</strong><span>${kindLabel(session)} · ${GD.timeAgo(session.date)}</span></span>
  <span class="history-item__min">+${Number(session.minutes || 0)}m</span>
  <button type="button" class="history-item__del" data-delete-session="${GD.escapeHtml(session.id)}" aria-label="Hapus sesi ${GD.escapeHtml(name)} dari riwayat">×</button>
</li>`;
    }).join('')}</ul>${sessions.length > 20 ? `<p class="history-more">Menampilkan 20 sesi terbaru dari ${sessions.length}.</p>` : ''}`;
  }

  function renderPlaylist() {
    if (!playlistBox) return;
    const items = GD.state.playlist.map((slug) => GD.getMovement(slug)).filter(Boolean);
    if (!items.length) {
      playlistBox.innerHTML = `<div class="progress-empty">
  <p>Belum ada gerakan tersimpan. Tekan ikon bookmark di kartu gerakan.</p>
  <a class="text-link" href="gerakan.html">Jelajahi katalog ${ARROW}</a>
</div>`;
      return;
    }
    playlistBox.innerHTML = `<ul class="playlist-list">${items.map((movement) => `<li class="playlist-item">
  <span class="playlist-item__ico" aria-hidden="true">${GD.escapeHtml(movement.name.slice(0, 2).toUpperCase())}</span>
  <span class="playlist-item__body">
    <strong><a href="gerakan/${movement.slug}.html">${GD.escapeHtml(movement.name)}</a></strong>
    <span>${movement.minutes} menit · ${GD.escapeHtml(movement.level)}</span>
  </span>
  <button type="button" data-playlist="${movement.slug}" aria-pressed="true" aria-label="Hapus ${GD.escapeHtml(movement.name)} dari playlist">×</button>
</li>`).join('')}</ul>`;
  }

  function render(stats) {
    $('[data-progress-streak]') && ($('[data-progress-streak]').textContent = String(stats.streak));
    $('[data-progress-best]') && ($('[data-progress-best]').textContent = String(stats.bestStreak));
    $('[data-progress-free]') && ($('[data-progress-free]').textContent = `${stats.freeLeft} hari bebas`);
    $('[data-progress-minutes]') && ($('[data-progress-minutes]').textContent = String(stats.totalMinutes));
    $('[data-progress-sessions]') && ($('[data-progress-sessions]').textContent = String(stats.totalSessions));
    $('[data-progress-moves]') && ($('[data-progress-moves]').textContent = String(stats.uniqueMovements));
    $('[data-rank-icon]') && ($('[data-rank-icon]').textContent = stats.rank.icon);
    $('[data-rank-name]') && ($('[data-rank-name]').textContent = stats.rank.name);
    $('[data-rank-bar]') && ($('[data-rank-bar]').style.width = `${stats.rank.progress}%`);

    const rankIndex = GD.RANKS.findIndex((rank) => rank.name === stats.rank.name);
    const nextRank = GD.RANKS[rankIndex + 1];
    const rankNext = $('[data-rank-next]');
    if (rankNext) {
      rankNext.textContent = nextRank ? `${stats.rank.toNext} sesi ke ${nextRank.name}` : 'Puncak';
    }

    renderWeekDots();
    renderContinue(stats);
    renderChart(stats);
    renderHistory(stats);
    renderPlaylist();

    if (exportBtn) exportBtn.disabled = stats.totalSessions === 0;
  }

  historyBox?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-delete-session]');
    if (!button) return;
    const id = button.getAttribute('data-delete-session');
    const ok = window.confirm('Hapus sesi ini dari riwayat? Streak dan lencana akan dihitung ulang.');
    if (!ok) return;
    GD.update((state) => {
      state.sessions = state.sessions.filter((session) => session.id !== id);
    });
    GD.toast('Sesi dihapus. Streak sudah dihitung ulang.');
  });

  exportBtn?.addEventListener('click', () => {
    if (!GD.state.sessions.length) {
      GD.toast('Belum ada sesi untuk diekspor.', { type: 'warn' });
      return;
    }
    GD.downloadFile(`ascenvy-progres-${GD.dateKey(new Date())}.csv`, `\uFEFF${GD.sessionCsv()}`, 'text/csv;charset=utf-8');
    GD.toast('CSV progres diunduh. Bisa dibuka di Google Sheets.');
  });

  $('[data-reset-open]')?.addEventListener('click', () => {
    if (resetDialog) GD.openDialog(resetDialog);
  });

  $('[data-reset-confirm]')?.addEventListener('click', () => {
    GD.update((state) => {
      state.sessions = [];
      state.playlist = [];
      state.lastMovement = null;
      state.quizDone = [];
      state.missionDays = [];
      state.challenge = null;
      state.bestStreak = 0;
      state.seenBadges = [];
      state.safetyAck = false;
      state.readiness = {};
      state.level = 'Pemula';
      state.onboarded = false;
    });
    if (resetDialog) GD.closeDialog(resetDialog);
    GD.toast('Semua progres dihapus. Mulai lagi dari 5 menit.');
  });

  document.addEventListener('gd:change', (event) => render(event.detail));
  render(GD.getStats());
})();
