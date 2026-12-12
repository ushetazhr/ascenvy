/* =========================================================
   Ascenvy — tantangan 7 hari & tantangan kelas
   ========================================================= */
(function () {
  'use strict';

  const hasChallengePage = document.querySelector('[data-challenge-page]');
  if (!hasChallengePage) return;

  const state = GD.state;
  const RING = 339.3;
  const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  /* ---------- misi 7 hari: otomatis dari durasi latihan di sesi.html ---------- */

  const fmtClock = (sec) => {
    const total = Math.max(0, Math.floor(Number(sec) || 0));
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  };
  const fmtDay = (key) => {
    const d = GD.parseKey(key);
    return `${d.getDate()} ${GD.MONTHS[d.getMonth()]}`;
  };

  /* kartu hari hanya indikator status — tidak ada centang manual */
  function stateHtml(item) {
    if (item.status === 'completed') return '<span class="mission-state--done">Selesai ✓</span>';
    if (item.status === 'today') {
      return `<span class="mission-state--clock">${fmtClock(item.seconds)} / 05:00 menit</span>
        <a class="btn btn--sm btn--lime" href="sesi.html">Lanjut Sesi Latihan ↗</a>`;
    }
    if (item.status === 'missed') return '<span class="mission-state--locked">🔒 Terlewat — Terkunci</span>';
    return `<span class="mission-state--locked">🔒 Terbuka pada ${fmtDay(item.date)}</span>`;
  }

  function missionPaint() {
    GD.startMission();
    const items = GD.missionStatus();
    const done = items.filter((item) => item.status === 'completed').length;

    items.forEach((item) => {
      const card = document.querySelector(`[data-mission-day="${item.day}"]`);
      if (!card) return;
      card.classList.toggle('is-done', item.status === 'completed');
      card.classList.toggle('is-today', item.status === 'today');
      card.classList.toggle('is-locked', item.status === 'missed' || item.status === 'upcoming');
      card.dataset.state = item.status;
      const slot = card.querySelector('[data-mission-state]');
      if (slot) slot.innerHTML = stateHtml(item);
    });

    document.querySelectorAll('[data-mission-count]').forEach((el) => {
      el.textContent = String(done);
    });

    const ring = document.querySelector('[data-mission-ring]');
    if (ring) ring.style.strokeDashoffset = String(RING * (1 - done / 7));

    const bar = document.querySelector('[data-mission-bar]');
    if (bar) bar.style.width = `${Math.round((done / 7) * 100)}%`;

    const today = items.find((item) => item.status === 'today');
    const missed = items.filter((item) => item.status === 'missed').length;
    const note = document.querySelector('[data-mission-note]');
    if (note) {
      if (done >= 7) note.textContent = 'Tuntas! Tujuh hari, tujuh kemenangan kecil. Pakai tombol mulai ulang kalau mau mengulang dari Hari 1.';
      else if (today) note.textContent = `Hari ${today.day} berjalan: ${fmtClock(today.seconds)} dari 05:00 menit. Sesi di sesi.html otomatis mencentangnya.`;
      else if (missed) note.textContent = `${missed} hari terlewat dan terkunci. Hari berikutnya tetap terbuka sesuai tanggal.`;
      else note.textContent = 'Hari berikutnya terbuka sesuai tanggal. Cukup 5 menit latihan aktif per hari.';
    }

    const reset = document.querySelector('[data-reset-mission]');
    if (reset) reset.hidden = !GD.state.missionStart;
  }

  document.addEventListener('click', (event) => {
    const del = event.target.closest('[data-friend-del]');
    if (del && state.challenge) {
      const id = del.getAttribute('data-friend-del');
      state.challenge.friends = (state.challenge.friends || []).filter((friend) => friend.id !== id);
      GD.update(() => {});
      GD.toast('Rekap teman dihapus.');
    }
  });

  document.querySelector('[data-reset-mission]')?.addEventListener('click', () => {
    const ok = window.confirm('Mulai ulang tantangan dari Hari 1 mulai hari ini? Progres harian yang sudah tercatat akan dihapus, riwayat latihan tetap tersimpan.');
    if (!ok) return;
    GD.resetMission();
    GD.toast('Tantangan dimulai ulang dari Hari 1 hari ini.');
  });

  /* ---------- class challenge ---------- */

  const joinBox = document.querySelector('[data-class-join]');
  const dashBox = document.querySelector('[data-class-dash]');
  const joinForm = document.querySelector('[data-class-form]');
  const nameInput = document.querySelector('[data-class-name]');
  const codeInput = document.querySelector('[data-class-code]');
  const createBtn = document.querySelector('[data-class-create]');
  const friendForm = document.querySelector('[data-friend-form]');

  function generateCode() {
    let code = '';
    if (window.crypto?.getRandomValues) {
      const values = new Uint32Array(6);
      window.crypto.getRandomValues(values);
      values.forEach((value) => { code += ALPHABET[value % ALPHABET.length]; });
    } else {
      for (let i = 0; i < 6; i += 1) code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    }
    return code;
  }

  function normalizeCode(value) {
    return String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  }

  function myMinutes() {
    if (!state.challenge?.joinedAt) return 0;
    const joined = new Date(state.challenge.joinedAt).getTime();
    return state.sessions
      .filter((session) => new Date(session.date).getTime() >= joined)
      .reduce((sum, session) => sum + Number(session.minutes || 0), 0);
  }

  function paintClass() {
    const challenge = state.challenge;
    if (!joinBox || !dashBox) return;

    if (!challenge) {
      joinBox.hidden = false;
      dashBox.hidden = true;
      return;
    }

    joinBox.hidden = true;
    dashBox.hidden = false;

    const mine = myMinutes();
    const friends = Array.isArray(challenge.friends) ? challenge.friends : [];
    const friendTotal = friends.reduce((sum, friend) => sum + Number(friend.minutes || 0), 0);
    const total = mine + friendTotal;
    const goal = Number(GD.PROGRAM.classGoalMinutes || 100);
    const percent = Math.min(100, Math.round((total / goal) * 100));

    const set = (selector, value) => {
      const el = dashBox.querySelector(selector);
      if (el) el.textContent = value;
    };

    set('[data-class-greeting]', `Halo, ${challenge.name}.`);
    set('[data-class-code-label]', challenge.code);
    set('[data-class-mine]', String(mine));
    set('[data-class-total]', String(total));
    set('[data-class-target]', String(goal));
    set('[data-class-friend-count]', `${friends.length} teman`);
    set('[data-class-percent]', `${percent}%`);
    set('[data-class-progress-text]', `${total} dari ${goal} menit`);
    set('[data-class-remaining]', total >= goal ? 'Target kelas tercapai. Keren!' : `${goal - total} menit lagi ke target kelas.`);

    const bar = dashBox.querySelector('[data-class-bar]');
    if (bar) bar.style.width = `${percent}%`;

    const list = dashBox.querySelector('[data-friend-list]');
    if (list) {
      if (!friends.length) {
        list.innerHTML = '<li class="friend-empty">Belum ada rekap teman. Tambahkan manual dari catatan kelas atau Google Form.</li>';
      } else {
        list.innerHTML = friends.map((friend) => `<li class="friend-item">
  <span class="friend-item__avatar" aria-hidden="true">${GD.escapeHtml(String(friend.name).slice(0, 2).toUpperCase())}</span>
  <span class="friend-item__body"><strong>${GD.escapeHtml(friend.name)}</strong><span>Rekap manual</span></span>
  <span class="friend-item__min">${Number(friend.minutes || 0)} menit</span>
  <button type="button" class="friend-item__del" data-friend-del="${GD.escapeHtml(friend.id)}" aria-label="Hapus rekap ${GD.escapeHtml(friend.name)}">×</button>
</li>`).join('');
      }
    }
  }

  function setQuery(code) {
    try {
      const url = new URL(window.location.href);
      if (code) url.searchParams.set('kode', code);
      else url.searchParams.delete('kode');
      url.searchParams.delete('buat');
      window.history.replaceState(null, '', url);
    } catch (error) {
      /* file:// */
    }
  }

  function joinChallenge(name, code) {
    const challenge = {
      code,
      name,
      joinedAt: new Date().toISOString(),
      friends: []
    };
    GD.update((draft) => { draft.challenge = challenge; });
    setQuery(code);
    GD.toast(`Kamu masuk tantangan kelas ${code}. Ajak teman lewat tautan.`, { icon: '🤝' });
    window.setTimeout(() => {
      document.querySelector('#kelas')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }, 60);
  }

  joinForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = String(nameInput?.value || '').trim();
    const code = normalizeCode(codeInput?.value);

    if (name.length < 2 || name.length > 20) {
      GD.toast('Isi nama panggilan 2–20 huruf dulu, ya.', { type: 'warn' });
      nameInput?.focus();
      return;
    }
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      GD.toast('Kode kelas harus 6 huruf/angka. Contoh: GERAK7.', { type: 'warn' });
      codeInput?.focus();
      return;
    }
    joinChallenge(name, code);
  });

  codeInput?.addEventListener('input', () => {
    codeInput.value = normalizeCode(codeInput.value);
  });

  createBtn?.addEventListener('click', () => {
    if (!codeInput) return;
    const code = generateCode();
    codeInput.value = code;
    codeInput.dispatchEvent(new Event('input', { bubbles: true }));
    GD.toast(`Kode ${code} dibuat. Bagikan ke kelas, lalu tekan Gabung.`, { icon: '🔑' });
    nameInput?.focus();
  });

  const params = new URLSearchParams(window.location.search);
  if (!state.challenge) {
    const codeFromUrl = normalizeCode(params.get('kode'));
    if (codeFromUrl.length === 6 && codeInput) {
      codeInput.value = codeFromUrl;
      GD.toast('Kode dari tautan sudah diisi. Tinggal masukkan nama.', { icon: '🔗' });
    } else if (params.get('buat') === '1' && codeInput) {
      const code = generateCode();
      codeInput.value = code;
      GD.toast(`Kode ${code} dibuat. Bagikan ke kelas, lalu tekan Gabung.`, { icon: '🔑' });
    }
  }

  dashBox?.querySelector('[data-class-copy]')?.addEventListener('click', async () => {
    if (!state.challenge) return;
    const ok = await GD.copyText(state.challenge.code);
    GD.toast(ok ? 'Kode kelas disalin.' : 'Gagal menyalin. Salin manual: ' + state.challenge.code, { type: ok ? 'ok' : 'warn' });
  });

  dashBox?.querySelector('[data-class-invite]')?.addEventListener('click', async () => {
    if (!state.challenge) return;
    const base = window.location.href.split('#')[0].split('?')[0];
    const link = `${base}?kode=${state.challenge.code}`;
    const ok = await GD.copyText(link);
    GD.toast(ok ? 'Tautan undangan disalin. Kirim ke grup kelas.' : 'Gagal menyalin tautan. Beri kode manual: ' + state.challenge.code, { type: ok ? 'ok' : 'warn' });
  });

  dashBox?.querySelector('[data-class-leave]')?.addEventListener('click', () => {
    const ok = window.confirm('Keluar dari tantangan kelas? Kode dan rekap teman akan dihapus dari browser ini. Riwayat latihan tetap ada.');
    if (!ok) return;
    GD.update((draft) => { draft.challenge = null; });
    setQuery('');
    GD.toast('Kamu keluar dari tantangan kelas.');
  });

  dashBox?.querySelector('[data-class-export]')?.addEventListener('click', () => {
    if (!state.challenge) return;
    const friends = state.challenge.friends || [];
    const mine = myMinutes();
    const rows = [['kode', 'nama', 'menit', 'sumber']];
    rows.push([state.challenge.code, state.challenge.name, mine, 'perangkat ini']);
    friends.forEach((friend) => rows.push([state.challenge.code, friend.name, friend.minutes, 'rekap manual']));
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n');
    GD.downloadFile(`tantangan-${state.challenge.code}.csv`, `\uFEFF${csv}`, 'text/csv;charset=utf-8');
    GD.toast('Rekap kelas diunduh. Tempel ke Google Sheets untuk dibagikan.');
  });

  friendForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!state.challenge) return;
    const nameEl = friendForm.querySelector('[data-friend-name]');
    const minEl = friendForm.querySelector('[data-friend-minutes]');
    const name = String(nameEl?.value || '').trim();
    const minutes = Number(minEl?.value || 0);
    if (name.length < 2 || name.length > 20) {
      GD.toast('Nama teman harus 2–20 huruf.', { type: 'warn' });
      nameEl?.focus();
      return;
    }
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 300) {
      GD.toast('Isi menit antara 1 dan 300.', { type: 'warn' });
      minEl?.focus();
      return;
    }
    const friend = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      minutes: Math.round(minutes)
    };
    state.challenge.friends = state.challenge.friends || [];
    state.challenge.friends.push(friend);
    GD.update(() => {});
    GD.toast(`Rekap ${friend.name} ditambahkan.`);
    friendForm.reset();
    nameEl?.focus();
  });

  document.addEventListener('gd:change', () => {
    missionPaint();
    paintClass();
  });

  missionPaint();
  paintClass();
})();
