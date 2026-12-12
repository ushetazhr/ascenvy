/* =========================================================
   Ascenvy — core: state, streak, badges, shared UI
   ========================================================= */
(function () {
  'use strict';

  const KEY = 'gerakdulu.v1';
  const DAY = 86400000;
  const PROGRAM = window.GD_PROGRAM || {};
  const MOVEMENTS = window.GD_MOVEMENTS || [];
  const MISSIONS = window.GD_MISSIONS || [];

  const RANKS = [
    { name: 'Pemula', icon: '🌱', min: 0, next: 3 },
    { name: 'Rutin', icon: '🌿', min: 3, next: 8 },
    { name: 'Kuat', icon: '⚡', min: 8, next: 15 },
    { name: 'Konsisten', icon: '🔥', min: 15, next: 30 },
    { name: 'Legenda 5 Menit', icon: '🏆', min: 30, next: null }
  ];

  const BADGES = [
    { id: 'first', name: 'Langkah Pertama', desc: 'Selesaikan 1 sesi', icon: '🌱', test: (s) => s.totalSessions >= 1 },
    { id: 'streak3', name: 'Mulai Nyambung', desc: 'Streak 3 hari', icon: '🔥', test: (s) => s.bestStreak >= 3 },
    { id: 'streak7', name: 'Seminggu', desc: 'Streak 7 hari', icon: '⚡', test: (s) => s.bestStreak >= 7 },
    { id: 'days7', name: 'Tujuh Hari', desc: '7 hari aktif total', icon: '📅', test: (s) => s.activeDayCount >= 7 },
    { id: 'explorer', name: 'Penjelajah', desc: 'Coba 5 gerakan berbeda', icon: '🧭', test: (s) => s.uniqueMovements >= 5 },
    { id: 'quiz', name: 'Cek Dulu', desc: 'Selesaikan Cek Gerak', icon: '✅', test: (s) => s.quizDone >= 1 },
    { id: 'misi5', name: 'Hero 5 Menit', desc: '5 misi 5 menit', icon: '⏱️', test: (s) => s.misiCount >= 5 },
    { id: 'class', name: 'Tim Kelas', desc: 'Gabung tantangan kelas', icon: '🤝', test: (s) => Boolean(s.challenge) },
    { id: 'mission7', name: 'Tuntas 7 Hari', desc: 'Selesaikan misi mingguan', icon: '🏁', test: (s) => s.missionDone >= 7 }
  ];

  const EMPTY = {
    sessions: [],
    playlist: [],
    lastMovement: null,
    quizDone: [],
    missionDays: [],
    missionStart: '',
    practice: {},
    safetyAck: false,
    readiness: {},
    level: 'Pemula',
    onboarded: false,
    challenge: null,
    bestStreak: 0,
    seenBadges: [],
    createdAt: ''
  };

  let initialized = false;
  let storageOk = true;

  try {
    localStorage.setItem('__gd_probe', '1');
    localStorage.removeItem('__gd_probe');
  } catch (error) {
    storageOk = false;
  }

  function normalize(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    return {
      ...EMPTY,
      ...source,
      sessions: Array.isArray(source.sessions) ? source.sessions.filter((s) => s && s.date) : [],
      playlist: Array.isArray(source.playlist) ? source.playlist : [],
      quizDone: Array.isArray(source.quizDone) ? source.quizDone : [],
      missionDays: Array.isArray(source.missionDays) ? source.missionDays.map(Number).filter(Boolean) : [],
      missionStart: /^\d{4}-\d{2}-\d{2}$/.test(String(source.missionStart || '')) ? String(source.missionStart) : '',
      practice: source.practice && typeof source.practice === 'object'
        ? Object.fromEntries(Object.entries(source.practice)
          .filter(([key, value]) => /^\d{4}-\d{2}-\d{2}$/.test(key) && Number(value) > 0)
          .map(([key, value]) => [key, Math.floor(Number(value))]))
        : {},
      seenBadges: Array.isArray(source.seenBadges) ? source.seenBadges : [],
      readiness: source.readiness && typeof source.readiness === 'object' ? source.readiness : {},
      challenge: source.challenge && typeof source.challenge === 'object' ? source.challenge : null
    };
  }

  function load() {
    if (!storageOk) return normalize(null);
    try {
      return normalize(JSON.parse(localStorage.getItem(KEY) || 'null'));
    } catch (error) {
      return normalize(null);
    }
  }

  let state = load();

  function save() {
    if (!storageOk) return false;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      storageOk = false;
      toast('Penyimpanan browser penuh atau diblokir. Progres hanya bertahan selama tab ini terbuka.', { type: 'warn' });
      return false;
    }
  }

  /* ---------- date & numbers ---------- */

  const pad = (n) => String(n).padStart(2, '0');
  const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const addDays = (date, amount) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
  const dateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const parseKey = (key) => {
    const [y, m, d] = String(key).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  };
  const weekStart = (date) => {
    const day = (date.getDay() + 6) % 7;
    return addDays(startOfDay(date), -day);
  };
  const weekKey = (date) => dateKey(weekStart(date));

  /* ---------- tantangan 7 hari: otomatis dari durasi latihan aktif ---------- */

  const PRACTICE_GOAL = 300; /* detik latihan aktif per hari untuk meluluskan satu hari */

  function practiceToday() {
    return Number(state.practice[dateKey(new Date())] || 0);
  }

  function missionStatus() {
    if (!state.missionStart) return [];
    const start = parseKey(state.missionStart);
    const todayKey = dateKey(new Date());
    return Array.from({ length: 7 }, (_, i) => {
      const key = dateKey(addDays(start, i));
      const seconds = Number(state.practice[key] || 0);
      const status = seconds >= PRACTICE_GOAL
        ? 'completed'
        : key === todayKey ? 'today' : key < todayKey ? 'missed' : 'upcoming';
      return { day: i + 1, date: key, seconds, status };
    });
  }

  function startMission() {
    if (state.missionStart) return state.missionStart;
    state.missionStart = dateKey(new Date());
    save();
    return state.missionStart;
  }

  function resetMission() {
    state.missionStart = dateKey(new Date());
    state.practice = {};
    state.missionDays = [];
    save();
    emit(getStats());
    return state.missionStart;
  }

  /* detik latihan aktif yang benar-benar berjalan; dipanggil bertahap dari sesi.js */
  function addPracticeSeconds(seconds) {
    const add = Math.floor(Number(seconds) || 0);
    if (add <= 0) return practiceToday();
    startMission();
    const key = dateKey(new Date());
    state.practice[key] = (Number(state.practice[key]) || 0) + add;
    missionStatus().forEach((item) => {
      const done = item.status === 'completed';
      if (done && !state.missionDays.includes(item.day)) state.missionDays.push(item.day);
      if (!done) state.missionDays = state.missionDays.filter((day) => day !== item.day);
    });
    save();
    emit(getStats());
    return state.practice[key];
  }

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  function fmtDate(iso) {
    const d = new Date(iso);
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  function fmtShort(iso) {
    const d = new Date(iso);
    return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  }

  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    if (diff < 60000) return 'baru saja';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} menit lalu`;
    if (diff < DAY) return `${Math.floor(diff / 3600000)} jam lalu`;
    if (diff < 2 * DAY) return 'kemarin';
    return fmtShort(iso);
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  /* ---------- streak ---------- */

  function computeStreak(activeDays) {
    const today = startOfDay(new Date());
    const todayKey = dateKey(today);

    if (!activeDays.size) return { streak: 0, freeUsedThisWeek: 0 };

    const sorted = [...activeDays].sort();
    const latest = parseKey(sorted[sorted.length - 1]);
    const gap = Math.round((today - latest) / DAY);
    if (gap > 3) return { streak: 0, freeUsedThisWeek: 0 };

    let cursor = activeDays.has(todayKey) ? today : addDays(today, -1);
    const currentWeek = weekKey(today);
    const freeByWeek = new Map();
    let usedThisWeek = 0;
    let streak = 0;

    for (let i = 0; i < 120; i += 1) {
      const key = dateKey(cursor);
      if (activeDays.has(key)) {
        streak += 1;
      } else {
        const wk = weekKey(cursor);
        const used = freeByWeek.get(wk) || 0;
        if (used >= 2) break;
        freeByWeek.set(wk, used + 1);
        if (wk === currentWeek) usedThisWeek += 1;
      }
      cursor = addDays(cursor, -1);
    }

    return { streak, freeUsedThisWeek: usedThisWeek };
  }

  function getRank(totalSessions) {
    let current = RANKS[0];
    for (const rank of RANKS) {
      if (totalSessions >= rank.min) current = rank;
    }
    const next = current.next;
    const progress = next === null ? 100 : clamp(((totalSessions - current.min) / (next - current.min)) * 100, 0, 100);
    return { ...current, progress, toNext: next === null ? 0 : next - totalSessions };
  }

  function getStats() {
    const now = new Date();
    const todayKey = dateKey(now);
    const activeDays = new Set(state.sessions.map((s) => dateKey(new Date(s.date))));
    const streakInfo = computeStreak(activeDays);
    const todaySessions = state.sessions.filter((s) => dateKey(new Date(s.date)) === todayKey);
    const movementSlugs = new Set(state.sessions.map((s) => s.movement).filter(Boolean));
    const last7 = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = addDays(now, -i);
      const key = dateKey(d);
      const minutes = state.sessions
        .filter((s) => dateKey(new Date(s.date)) === key)
        .reduce((sum, s) => sum + Number(s.minutes || 0), 0);
      last7.push({
        key,
        label: DAYS[(d.getDay() + 6) % 7],
        date: d,
        minutes,
        active: minutes > 0,
        isToday: key === todayKey
      });
    }

    const bestStreak = Math.max(Number(state.bestStreak || 0), streakInfo.streak);
    const totalMinutes = state.sessions.reduce((sum, s) => sum + Number(s.minutes || 0), 0);
    const rank = getRank(state.sessions.length);

    return {
      todayKey,
      todayDone: todaySessions.length > 0,
      todayMinutes: todaySessions.reduce((sum, s) => sum + Number(s.minutes || 0), 0),
      totalSessions: state.sessions.length,
      totalMinutes,
      activeDayCount: activeDays.size,
      uniqueMovements: movementSlugs.size,
      streak: streakInfo.streak,
      freeLeft: clamp(2 - streakInfo.freeUsedThisWeek, 0, 2),
      usedThisWeek: streakInfo.freeUsedThisWeek,
      bestStreak,
      last7,
      rank,
      quizDone: state.quizDone.length,
      misiCount: state.sessions.filter((s) => s.kind === 'misi').length,
      missionDone: missionStatus().filter((item) => item.status === 'completed').length,
      missionStart: state.missionStart || '',
      practiceToday: practiceToday(),
      challenge: state.challenge,
      playlistCount: state.playlist.length,
      last7Minutes: last7.reduce((sum, d) => sum + d.minutes, 0)
    };
  }

  function computeBadges(stats) {
    return BADGES.map((badge) => ({ ...badge, earned: Boolean(badge.test(stats)) }));
  }

  /* ---------- toast ---------- */

  function toast(message, options = {}) {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.setAttribute('role', 'status');
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }

    while (stack.children.length > 2) stack.firstElementChild.remove();

    const item = document.createElement('div');
    item.className = `toast${options.type === 'warn' ? ' toast--warn' : ''}`;
    const icon = document.createElement('span');
    icon.className = 'toast__ico';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = options.icon || (options.type === 'warn' ? '!' : '✓');
    const text = document.createElement('span');
    text.textContent = message;
    item.append(icon, text);
    stack.appendChild(item);

    window.setTimeout(() => {
      item.classList.add('is-leaving');
      window.setTimeout(() => item.remove(), 200);
    }, options.duration || 4200);
  }

  /* ---------- global rendering ---------- */

  function emit(stats = getStats(), options = {}) {
    const badgeList = computeBadges(stats);
    const earned = badgeList.filter((b) => b.earned).map((b) => b.id);
    const seen = new Set(state.seenBadges || []);
    const newly = badgeList.filter((b) => b.earned && !seen.has(b.id));

    state.seenBadges = earned;
    save();

    const pill = document.querySelector('[data-streak-pill]');
    if (pill) {
      const text = pill.querySelector('[data-streak-text]');
      if (stats.streak > 0) {
        pill.hidden = false;
        if (text) text.textContent = `${stats.streak} hari`;
      } else {
        pill.hidden = true;
      }
    }

    document.querySelectorAll('[data-year]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });

    document.dispatchEvent(new CustomEvent('gd:change', { detail: stats }));

    if (initialized && !options.silentBadges && newly.length) {
      const names = newly.map((b) => b.name);
      const message = names.length > 1 ? `Lencana baru: ${names.slice(0, 2).join(', ')}${names.length > 2 ? ` +${names.length - 2}` : ''}` : `Lencana baru: ${names[0]}`;
      window.setTimeout(() => toast(message, { icon: '🏅', duration: 5200 }), 550);
    }
  }

  function refresh() {
    const stats = getStats();
    if (stats.bestStreak > state.bestStreak) {
      state.bestStreak = stats.bestStreak;
    }
    emit(stats);
    return stats;
  }

  function update(mutator) {
    mutator(state);
    const stats = getStats();
    state.bestStreak = Math.max(Number(state.bestStreak || 0), stats.streak);
    save();
    emit(getStats());
    return getStats();
  }

  /* ---------- sessions & playlist ---------- */

  function logSession({ movement = null, minutes = 5, kind = 'gerakan' } = {}) {
    const before = getStats();
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(),
      movement,
      minutes: clamp(Number(minutes) || 0, 0, 180),
      kind
    };
    state.sessions.push(entry);
    if (movement) state.lastMovement = movement;
    const stats = getStats();
    state.bestStreak = Math.max(Number(state.bestStreak || 0), stats.streak);
    save();

    const after = getStats();
    emit(after);
    const movementName = getMovement(movement)?.name;
    toast(`${movementName ? `${movementName} · ` : ''}+${entry.minutes} menit. Streak ${after.streak} hari.`, { icon: '✓' });
    return { stats: after, before, entry };
  }

  function getMovement(slug) {
    return MOVEMENTS.find((m) => m.slug === slug) || null;
  }

  function syncPlaylistButtons() {
    document.querySelectorAll('[data-playlist]').forEach((btn) => {
      const slug = btn.getAttribute('data-playlist');
      const on = state.playlist.includes(slug);
      btn.setAttribute('aria-pressed', String(on));
      const movement = getMovement(slug);
      const title = movement ? movement.name : 'gerakan';
      btn.setAttribute('aria-label', on ? `Hapus ${title} dari playlist` : `Simpan ${title} ke playlist`);
      const label = btn.querySelector('[data-playlist-label]');
      if (label) label.textContent = on ? 'Tersimpan di playlist' : 'Simpan ke playlist';
    });
  }

  function togglePlaylist(slug) {
    const index = state.playlist.indexOf(slug);
    const movement = getMovement(slug);
    const title = movement ? movement.name : 'Gerakan';
    if (index >= 0) {
      state.playlist.splice(index, 1);
      toast(`${title} dihapus dari playlist.`);
    } else {
      state.playlist.push(slug);
      toast(`${title} disimpan. Lanjutkan kapan saja dari Progres.`);
    }
    save();
    syncPlaylistButtons();
    emit(getStats(), { silentBadges: true });
  }

  /* ---------- helpers ---------- */

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        /* fall through */
      }
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (error) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  function downloadFile(filename, content, type = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openDialog(dialog) {
    const el = typeof dialog === 'string' ? document.querySelector(dialog) : dialog;
    if (!el || typeof el.showModal !== 'function') return;
    if (!el.open) el.showModal();
    document.body.classList.add('modal-open');
  }

  function closeDialog(dialog) {
    const el = typeof dialog === 'string' ? document.querySelector(dialog) : dialog;
    if (el && el.open) el.close();
  }

  function sessionCsv() {
    const rows = [['tanggal', 'gerakan', 'menit', 'jenis']];
    state.sessions.forEach((s) => {
      rows.push([new Date(s.date).toISOString().slice(0, 10), getMovement(s.movement)?.name || s.movement || '-', s.minutes, s.kind || '-']);
    });
    return rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n');
  }

  /* ---------- event wiring ---------- */

  document.addEventListener('click', (event) => {
    const playlistBtn = event.target.closest('[data-playlist]');
    if (playlistBtn) {
      event.preventDefault();
      togglePlaylist(playlistBtn.getAttribute('data-playlist'));
      return;
    }

    const completeBtn = event.target.closest('[data-complete]');
    if (completeBtn) {
      if (completeBtn.dataset.busy === '1') return;
      completeBtn.dataset.busy = '1';
      window.setTimeout(() => delete completeBtn.dataset.busy, 700);
      event.preventDefault();
      const slug = completeBtn.getAttribute('data-slug');
      const minutes = Number(completeBtn.getAttribute('data-minutes') || 5);
      const kind = completeBtn.getAttribute('data-kind') || 'gerakan';
      const result = logSession({ movement: slug === 'misi' ? null : slug, minutes, kind });
      const panel = document.querySelector('[data-session-done]');
      if (panel) {
        panel.hidden = false;
        const copy = panel.querySelector('[data-done-copy]');
        if (copy) copy.textContent = `+${minutes} menit · streak ${result.stats.streak} hari. Lanjut kapan kamu siap.`;
      }
      return;
    }

    const closeBtn = event.target.closest('[data-close-modal]');
    if (closeBtn) {
      event.preventDefault();
      const dialog = closeBtn.closest('dialog');
      if (dialog) closeDialog(dialog);
    }
  });

  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open');
    });
  });

  let lastScroll = 0;
  const header = document.querySelector('[data-site-header]');
  if (header) {
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastScroll) < 6 && y > 20) return;
      lastScroll = y;
      header.classList.toggle('is-scrolled', y > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const stats = getStats();
  state.bestStreak = Math.max(Number(state.bestStreak || 0), stats.streak);
  syncPlaylistButtons();
  save();
  emit(getStats(), { silentBadges: true });
  syncPlaylistButtons();
  initialized = true;

  if (!storageOk) {
    window.setTimeout(() => {
      toast('Mode pratinjau: browser memblokir penyimpanan. Jalankan lewat server lokal agar progres tersimpan.', { type: 'warn', duration: 7000 });
    }, 1200);
  }

  /* ---------- pemutar YouTube: satu sumber konfigurasi ----------
     Error 153 = YouTube menolak permintaan tanpa header Referer yang sah
     (paling sering karena halaman dibuka lewat file://). Maka: kirim origin,
     pasang referrerpolicy eksplisit, dan jangan embed sama sekali saat file://. */
  const YT = (function () {
    const canEmbed = location.protocol === 'http:' || location.protocol === 'https:';
    const BASE = 'https://www.youtube-nocookie.com/embed/';
    function id(value) {
      const raw = String(value || '').trim();
      if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
      const m = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
      return m ? m[1] : '';
    }
    function url(videoId, opts) {
      const o = opts || {};
      const p = new URLSearchParams({
        rel: '0', modestbranding: '1', playsinline: '1', enablejsapi: '1',
        autoplay: o.autoplay === false ? '0' : '1'
      });
      if (canEmbed) p.set('origin', location.origin);
      return BASE + encodeURIComponent(videoId) + '?' + p.toString();
    }
    /* Pemutar bisa menolak video (kode 101/150/153). Tangkap lewat postMessage
       YouTube, lalu ganti iframe dengan tautan ke YouTube—jangan biarkan kotak kosong. */
    let listening = false;
    function watchErrors() {
      if (listening) return;
      listening = true;
      window.addEventListener('message', (event) => {
        if (!/youtube(-nocookie)?\.com$/.test(String(event.origin).replace(/^https?:\/\//, ''))) return;
        const raw = typeof event.data === 'string' ? event.data : '';
        if (raw.indexOf('"onError"') === -1) return;
        let code = 0;
        try { code = JSON.parse(raw).info || 0; } catch (err) { /* biarkan 0 */ }
        const frames = document.querySelectorAll('iframe');
        for (let i = 0; i < frames.length; i += 1) {
          if (frames[i].contentWindow === event.source) {
            frames[i].dispatchEvent(new CustomEvent('yt:error', { detail: code, bubbles: true }));
          }
        }
      });
    }
    function mount(frame, videoId, opts) {
      if (!frame || !videoId || !canEmbed) return false;
      frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      frame.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      frame.setAttribute('allowfullscreen', '');
      frame.src = url(videoId, opts);
      watchErrors();
      frame.addEventListener('yt:error', function (event) {
        const host = frame.parentNode;
        if (!host) return;
        const note = document.createElement('p');
        note.className = 'video-card__note';
        note.innerHTML = 'Pemutar YouTube menolak video ini (kode ' + event.detail +
          '). <a href="https://www.youtube.com/watch?v=' + encodeURIComponent(videoId) +
          '" target="_blank" rel="noopener">Tonton langsung di YouTube</a>.';
        frame.remove();
        host.appendChild(note);
      });
      return true;
    }
    return { id, url, mount, canEmbed };
  })();

  window.GD = {
    yt: YT,
    state,
    MOVEMENTS,
    MISSIONS,
    PROGRAM,
    RANKS,
    BADGES,
    DAYS,
    MONTHS,
    dateKey,
    parseKey,
    startOfDay,
    addDays,
    weekStart,
    weekKey,
    fmtDate,
    fmtShort,
    fmtShortDate: fmtShort,
    timeAgo,
    getStats,
    PRACTICE_GOAL,
    practiceToday,
    missionStatus,
    startMission,
    resetMission,
    addPracticeSeconds,
    getRank,
    computeBadges,
    logSession,
    getMovement,
    update,
    refresh,
    save,
    emit,
    toast,
    escapeHtml,
    copyText,
    downloadFile,
    openDialog,
    closeDialog,
    sessionCsv,
    syncPlaylistButtons
  };
})();
