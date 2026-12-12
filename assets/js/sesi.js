/* =========================================================
   Ascenvy — sesi interaktif 5 menit
   Stage machine: intro -> countdown -> play (x10) -> finish
   ========================================================= */
(function () {
  'use strict';
  const page = document.querySelector('[data-sesi-page]');
  if (!page) return;

  const ROUTINE_SRC = document.getElementById('gd-routine');
  let ROUTINE = [];

  function parseRoutine(text) {
    try { return JSON.parse(text || '[]') || []; } catch (error) { return []; }
  }

  ROUTINE = parseRoutine(ROUTINE_SRC?.textContent);

  /* ---------- sesi mengikuti jadwal harian user ----------
     Default: pakai jadwal hari ini dari MW_SCHED (jadwal.html).
     ?day=N     : override hari (0=Senin .. 6=Minggu).
     ?mode=bawaan : pakai routine bawaan 10 gerakan (tanpa jadwal). */
  const QS = new URLSearchParams(location.search);
  const MODE_BAWAAN = QS.get('mode') === 'bawaan';
  const MODE_JADWAL = !MODE_BAWAAN;
  const DAY_Q = QS.get('day') !== null
    ? Math.max(0, Math.min(6, Number(QS.get('day') || 0)))
    : (window.MW_SCHED ? MW_SCHED.todayIndex() : null);
  /* Penjaga hari: sesi dari jadwal hanya boleh jalan pada harinya (0=Senin .. 6=Minggu). */
  const DAY_PARAM = QS.get('day');
  const DAY_TODAY = window.MW_SCHED ? MW_SCHED.todayIndex() : null;
  const DAY_LOCKED = MODE_JADWAL && DAY_PARAM !== null && DAY_TODAY !== null && Number(DAY_PARAM) !== DAY_TODAY;
  let LAST_SLUG = null;
  /* demo gerakan: library.js satu-satunya sumber (file lokal dulu, lalu raw GitHub) */
  function demoFor(slug) {
    const d = window.LIBRARY && LIBRARY.demoOf(slug);
    const mv = window.LIBRARY && LIBRARY.get(slug);
    return { src: d ? (d.local || d.remote) : '', remote: d ? d.remote : '', steps: (mv && mv.steps) || [] };
  }
  if (MODE_JADWAL && window.MW_SCHED && DAY_Q !== null) {
    const d = MW_SCHED.getSchedule()?.days?.[DAY_Q];
    if (d && !(d.jenis !== 'rest' && !d.list.length)) {
      LAST_SLUG = d.list?.[d.list.length - 1]?.slug || null;
      ROUTINE = d.jenis === 'rest'
        ? [{ name_id: 'Mobility & Peregangan (hari rest)', name_en: 'mobility', category: 'stretch', target: 'full', dur: 60, gif: '', steps_id: ['Peregangan ringan menerus, jalan santai, nap dalam 4-4-4. Bisa diganti sesi yang lebih enteng.'] }]
        : d.list.map((e) => {
            const m = MW_SCHED.getMovement(e.slug) || {};
            const demo = demoFor(e.slug);
            return {
              name_id: m.nama || e.slug,
              name_en: e.slug,
              category: m.muscle || 'full',
              target: m.muscle || 'full',
              equipment: m.equipment || 'body weight',
              gif: demo.src,
              gifRemote: demo.remote,
              dur: 40,
              steps_id: demo.steps.length ? demo.steps : [
                `${m.sets ?? e.sets ?? 3} set x ${m.reps ?? e.reps ?? 12} · istirahat ${m.rest ?? e.rest ?? 60} detik`,
                m.note || 'Ikut ritme timer, form dulu baru kecepatan.'
              ]
            };
          });
    }
  }

  const PER_MOVE = 30;
  const perMove = (i) => {
    if (!MODE_JADWAL) return PER_MOVE;
    const m = ROUTINE[i];
    return Number(m?.dur) || 40;
  };
  const stages = [...page.querySelectorAll('[data-stage]')];
  const show = (name) => stages.forEach((s) => s.classList.toggle('is-active', s.getAttribute('data-stage') === name));

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- audio (WebAudio, tanpa file) ---------- */
  let audioCtx = null;
  const beep = (freq, dur = 0.18, type = 'sine', gain = 0.14) => {
    if (!soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      g.gain.setValueAtTime(gain, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(g).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (error) { /* silent */ }
  };

  const cheer = () => {
    [523, 659, 784, 1047].forEach((f, i) => window.setTimeout(() => beep(f, 0.32, 'triangle', 0.22), i * 130));
  };
  const tick = () => beep(880, 0.1, 'square', 0.07);
  const tock = () => beep(1200, 0.16, 'square', 0.09);

  let soundOn = true;
  const soundBtn = page.querySelector('[data-play-sound-toggle]');
  const soundIcon = page.querySelector('[data-sound-icon]');
  const soundText = page.querySelector('[data-sound-text]');

  const iconOn = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const iconOff = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  soundBtn?.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundIcon) soundIcon.innerHTML = soundOn ? iconOn : iconOff;
    if (soundText) soundText.textContent = soundOn ? 'Suara' : 'Bisu';
  });

  /* ---------- speech ---------- */
  const say = (text) => {
    if (!soundOn || !window.speechSynthesis) return;
    try {
      const uv = new SpeechSynthesisUtterance(text);
      uv.lang = 'id-ID';
      uv.rate = 1;
      uv.pitch = 1.05;
      speechSynthesis.cancel();
      speechSynthesis.speak(uv);
    } catch (error) { /* silent */ }
  };

  /* ---------- state ---------- */
  let idx = 0;
  let remain = PER_MOVE;
  let timer = null;
  let paused = false;

  const cdNum = page.querySelector('[data-countdown-num]');
  const gifEl = page.querySelector('[data-play-gif]');
  const titleEl = page.querySelector('[data-play-title]');
  const metaEl = page.querySelector('[data-play-meta]');
  const labelEl = page.querySelector('[data-play-left-label]');
  const remainEl = page.querySelector('[data-play-remain]');
  const barEl = page.querySelector('[data-play-bar]');
  const pbList = page.querySelector('[data-play-progress-list]');
  const stepList = page.querySelector('[data-play-steps]');
  const pauseBtn = page.querySelector('[data-play-pause]');

  /* ---------- pelacakan latihan aktif (dasar ceklis tantangan otomatis) ----------
     Selisih waktu nyata Date.now(), hanya saat timer berjalan dan tidak di-pause.
     Di-flush tiap 15 detik + saat jeda/selesai/tab ditutup. */
  const GOAL_SEC = (window.GD && GD.PRACTICE_GOAL) || 300;
  const banner = page.querySelector('[data-practice-banner]');
  let running = false;
  let practicedMs = 0;
  let markAt = 0;
  let flushedSec = 0;
  let goalAnnounced = false;

  function flushPractice() {
    const secs = Math.floor(practicedMs / 1000) - flushedSec;
    if (secs <= 0) return;
    flushedSec += secs;
    try {
      window.GD?.addPracticeSeconds?.(secs);
    } catch (error) { /* storage opsional */ }
    if (!goalAnnounced && (window.GD?.practiceToday?.() || 0) >= GOAL_SEC) announceGoal();
  }

  function announceGoal() {
    goalAnnounced = true;
    if (banner) {
      banner.hidden = false;
      window.setTimeout(() => { banner.hidden = true; }, 12000);
    }
    window.GD?.toast?.('Target 5 menit tercapai — hari tantangan ini otomatis tercentang.', { icon: '✅' });
  }

  function practiceTick() {
    const now = Date.now();
    if (!running || paused) { markAt = 0; return; }
    if (!markAt) { markAt = now; return; }
    practicedMs += now - markAt;
    markAt = now;
    /* ambang berbasis waktu nyata, bukan jumlah tick (tab latar belakang di-throttle) */
    if (practicedMs - flushedSec * 1000 >= 15000) flushPractice();
  }

  banner?.querySelector('[data-practice-close]')?.addEventListener('click', () => { banner.hidden = true; });

  /* ---------- render dots (dipanggil ulang setelah routine siap) ---------- */
  const pbDots = [];
  function renderDots() {
    if (!pbList) return;
    pbList.innerHTML = ROUTINE.map(() => '<span></span>').join('');
    pbDots.length = 0;
    pbDots.push(...pbList.children);
  }

  const fractionLabel = (n) => `${String(n + 1).padStart(2, '0')} dari ${String(ROUTINE.length).padStart(2, '0')}`;

  const labelFor = (cat) => {
    const c = String(cat || '').toLowerCase();
    if (c.includes('cardio')) return 'Pemanasan / kardio';
    if (c.includes('stretch') || c.includes('neck') || c.includes('ankle')) return 'Pendinginan / peregangan';
    if (c.includes('core') || c.includes('waist') || c.includes('abs')) return 'Penguat inti & perut';
    if (c.includes('arm') || c.includes('forearm') || c.includes('chest')) return 'Penguat lengan & dada';
    if (c.includes('leg') || c.includes('glute') || c.includes('hip')) return 'Penguat kaki & pinggul';
    return 'Latihan seluruh tubuh';
  };

  const TARGET_ID = {
    'cardiovascular system': 'sistem kardio',
    'quads': 'paha depan',
    'pectorals': 'dada',
    'abs': 'perut',
    'glutes': 'bokong',
    'calves': 'betis'
  };

  /* ---------- paint ---------- */
  function paintMove() {
    const move = ROUTINE[idx];
    if (!move) return;
    titleEl.textContent = move.name_id || move.name_en;
    const target = TARGET_ID[String(move.target || '').toLowerCase()] || move.target || 'umum';
    metaEl.textContent = `${labelFor(move.category)} · target: ${target}`;
    labelEl.textContent = `Gerakan ${fractionLabel(idx)}`;
    const media = page.querySelector('[data-play-media]');
    const fallback = page.querySelector('[data-play-fallback]');
    const remote = move.gifRemote || '';
    if (gifEl.getAttribute('src') !== (move.gif || remote)) {
      media?.classList.remove('is-ready', 'is-broken');
      if (fallback) fallback.hidden = true;
      if (!gifEl.dataset.bound) {
        gifEl.dataset.bound = '1';
        gifEl.addEventListener('load', () => page.querySelector('[data-play-media]')?.classList.add('is-ready'));
        gifEl.addEventListener('error', () => {
          const box = page.querySelector('[data-play-media]');
          const fb = page.querySelector('[data-play-fallback]');
          if (remote && gifEl.getAttribute('src') !== remote) { gifEl.src = remote; return; }
          box?.classList.remove('is-ready');
          box?.classList.add('is-broken');
          gifEl.style.display = 'none';
          if (fb) fb.hidden = false;
        });
      }
      if (move.gif || remote) gifEl.src = move.gif || remote;
      else gifEl.removeAttribute('src');
    }
    gifEl.style.display = move.gif || remote ? '' : 'none';
    if (!move.gif && !remote) { gifEl.removeAttribute('src'); gifEl.style.display = 'none'; }
    if (!move.gif && !remote) {
      page.querySelector('[data-play-pulse]')?.classList.add('is-visible');
      if (fallback) fallback.hidden = false;
    }
    gifEl.alt = `Demonstrasi ${move.name_id || move.name_en}`;

    stepList.innerHTML = (move.steps_id || move.steps_en || []).slice(0, 4).map((s) => `<li>${s}</li>`).join('');
    pbDots.forEach((d, i) => {
      d.classList.toggle('is-done', i < idx);
      d.classList.toggle('is-current', i === idx);
    });
  }

  function paintTime() {
    remainEl.textContent = `0:${String(remain).padStart(2, '0')}`;
    barEl.style.width = `${(1 - remain / perMove(idx)) * 100}%`;
  }

  function paint() {
    paintMove();
    paintTime();
  }

  /* ---------- timer ---------- */
  function nextStep() {
    if (idx < ROUTINE.length - 1) {
      idx += 1;
      remain = perMove(idx);
      paint();
      beep(990, 0.22, 'triangle', 0.14);
      say(`Gerakan berikutnya: ${ROUTINE[idx].name_id || ROUTINE[idx].name_en}.`);
    } else {
      finish();
    }
  }

  function startTimer() {
    if (timer) window.clearInterval(timer);
    running = true;
    markAt = 0;
    timer = window.setInterval(() => {
      practiceTick();
      if (paused) return;
      remain -= 1;
      if (remain <= 3 && remain > 0) tick();
      if (remain <= 0) {
        remain = 0;
        paintTime();
        tock();
        nextStep();
        return;
      }
      paintTime();
    }, 1000);
  }

  function stopTimer() {
    if (timer) window.clearInterval(timer);
    timer = null;
    running = false;
    markAt = 0;
    flushPractice();
  }

  /* ---------- konfeti ---------- */
  const cvs = page.querySelector('[data-konfeti]');
  let raf = null;
  function launchKonfeti() {
    if (!cvs || reduced) return;
    cvs.width = innerWidth;
    cvs.height = innerHeight;
    const ctx = cvs.getContext('2d');
    const colors = ['#e2f032', '#8dd842', '#ff7ae0', '#4fb2ff', '#ffd166', '#c084fc'];
    const pieces = Array.from({ length: 160 }, () => ({
      x: Math.random() * cvs.width,
      y: -20 - Math.random() * cvs.height * 0.6,
      w: 6 + Math.random() * 8,
      h: 8 + Math.random() * 10,
      vy: 2 + Math.random() * 3.6,
      vx: -1.4 + Math.random() * 2.8,
      rot: Math.random() * Math.PI,
      vr: -0.12 + Math.random() * 0.24,
      color: colors[(Math.random() * colors.length) | 0]
    }));
    let t = 0;
    cancelAnimationFrame(raf);
    (function draw() {
      t += 1;
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > cvs.height + 30 && t < 420) { p.y = -20; p.x = Math.random() * cvs.width; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (t < 480) raf = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, cvs.width, cvs.height);
    })();
  }

  /* ---------- finish ---------- */
  function finish() {
    stopTimer();
    show('finish');
    cheer();
    launchKonfeti();
    say('Selamat! Kamu sudah mengarungi lima menit gerak tuntas. Kamu hebat!');
    try {
      const sessions = (window.GD?.logSession || null);
      GD.logSession({
        movement: LAST_SLUG,
        minutes: 5,
        kind: MODE_JADWAL ? 'jadwal' : 'misi',
        interactive: true
      });
    } catch (error) { /* state optional */ }

    const stats = GD?.state || null;
    const today = GD?.dateKey ? GD.dateKey(new Date()) : null;
    const todaySessions = stats?.sessions?.filter((s) => GD.dateKey(new Date(s.date)) === today) || [];
    const minEl = page.querySelector('[data-finish-minutes]');
    const cntEl = page.querySelector('[data-finish-count]');
    const strkEl = page.querySelector('[data-finish-streak]');
    if (minEl) minEl.textContent = String(Math.max(5, todaySessions.reduce((a, s) => a + (Number(s.minutes) || 0), 0)));
    if (cntEl) cntEl.textContent = String(todaySessions.length);
    if (strkEl) strkEl.textContent = `🔥 ${stats?.bestStreak ?? 1}`;

    /* medali: umumkan yang baru terbuka, tampilkan dindingnya di kartu tuntas */
    if (window.MEDALS) {
      const fresh = MEDALS.announce('[data-medal-slot]');
      const slot = page.querySelector('[data-medal-slot]');
      if (slot && !fresh.length) {
        const earned = MEDALS.evaluate().filter((m) => m.earned);
        if (earned.length) {
          slot.hidden = false;
          slot.innerHTML = `<p class="eyebrow">Medali kamu</p>
            <div class="medal-row">${earned.slice(-3).map((m) => `<div class="medal is-earned">${MEDALS.svg(m, true, 72)}<strong>${m.name}</strong></div>`).join('')}</div>`;
        }
      }
    }
  }

  /* ---------- intro & countdown ---------- */
  const startCountdown = () => {
    beep(660, 0.2, 'triangle', 0.18);
    show('countdown');
    let n = 3;
    cdNum.textContent = String(n);
    const ring = page.querySelector('[data-countdown-ring]');
    const CIRC = 326.7;
    const paintRing = (val) => { if (ring) ring.style.strokeDashoffset = String(CIRC * (1 - val / 3)); };
    paintRing(3);
    say('Bersiap dalam tiga, dua, satu, dan mulai!');
    const cd = window.setInterval(() => {
      n -= 1;
      if (n <= 0) {
        window.clearInterval(cd);
        show('play');
        idx = 0;
        remain = perMove(idx);
        paused = false;
        paint();
        startTimer();
        say(`Gerakan pertama: ${ROUTINE[0]?.name_id || 'siap mulai'}.`);
        beep(880, 0.3, 'triangle', 0.2);
      } else {
        cdNum.textContent = String(n);
        paintRing(n);
        cdNum.style.animation = 'none';
        void cdNum.offsetWidth;
        cdNum.style.animation = 'gdCountdown 1s ease-in-out';
        beep(520 + (3 - n) * 120, 0.18, 'sine', 0.16);
      }
    }, 1000);
  };

  /* ---------- pemanasan wajib ---------- */
  const FALLBACK_WARMUP = [
    { nama: 'Jumping jack 30 detik', detik: 30 },
    { nama: 'Arm circle (depan & belakang)', detik: 30 },
    { nama: 'Hip circle', detik: 30 },
    { nama: 'Cat-cow 8x', detik: 30 }
  ];
  function setupWarmup() {
    const listEl = page.querySelector('[data-warmup-list]');
    const bar = page.querySelector('[data-warmup-bar]');
    const main = page.querySelector('[data-warmup-start]');
    if (!listEl || !main) return;
    let jenis = 'full';
    try {
      if (MODE_JADWAL) jenis = MW_SCHED.getSchedule()?.days?.[DAY_Q]?.jenis || 'full';
      else jenis = MW_SCHED.getSchedule()?.days?.[MW_SCHED.todayIndex()]?.jenis || 'full';
    } catch (e) { /* fallback */ }
    const items = (window.MW?.WARMUPS && MW.WARMUPS[jenis]) ? MW.WARMUPS[jenis] : FALLBACK_WARMUP;
    listEl.innerHTML = items.map((w) => `
      <li><label><input type="checkbox" data-warmup-check><span>${GD.escapeHtml(w.nama)}</span><span class="det">${w.detik} dtk</span></label></li>`).join('');
    const boxes = [...listEl.querySelectorAll('[data-warmup-check]')];
    const paint = () => {
      const done = boxes.filter((b) => b.checked).length;
      listEl.classList.toggle('is-partial', done > 0);
      boxes.forEach((b) => { const li = b.closest('li'); if (li) li.classList.toggle('is-done', b.checked); });
      if (bar) bar.style.width = `${Math.round((done / boxes.length) * 100)}%`;
      main.disabled = done < boxes.length;
    };
    boxes.forEach((b) => b.addEventListener('change', paint));
    paint();
  }
  page.querySelector('[data-start-session]')?.addEventListener('click', () => {
    show('warmup');
    setupWarmup();
  });
  page.querySelector('[data-warmup-start]')?.addEventListener('click', startCountdown);

  /* ---------- controls ---------- */
  page.querySelector('[data-play-next]')?.addEventListener('click', () => {
    beep(740, 0.16, 'square', 0.1);
    nextStep();
  });

  page.querySelector('[data-skip-prev]')?.addEventListener('click', () => {
    if (idx > 0) {
      idx -= 1;
      remain = PER_MOVE;
      paint();
      beep(440, 0.16, 'sine', 0.1);
      say(`Kembali ke: ${ROUTINE[idx].name_id || ''}.`);
    }
  });

  pauseBtn?.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? 'Lanjut' : 'Jeda';
    markAt = 0;
    if (paused) flushPractice();
    beep(paused ? 340 : 640, 0.14, 'sine', 0.1);
  });

  page.querySelector('[data-ga-sesi-ulang]')?.addEventListener('click', () => {
    idx = 0;
    remain = perMove(idx);
    paused = false;
    if (pauseBtn) pauseBtn.textContent = 'Jeda';
    show('countdown');
    page.querySelector('[data-start-session]').click();
  });

  window.addEventListener('beforeunload', () => { flushPractice(); speechSynthesis?.cancel?.(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { flushPractice(); markAt = 0; } });

  /* ---------- preview list di intro ---------- */
  const previewList = page.querySelector('[data-preview-list]');
  if (previewList && ROUTINE.length) {
    previewList.innerHTML = ROUTINE.map((m) => `
      <li><span class="sp-check"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>${m.name_id || m.name_en}<span>0:30</span></li>`).join('');
  }

  /* ---------- kunci hari: jangan mulai sesi di luar harinya ---------- */
  if (DAY_LOCKED) {
    const label = window.MW_SCHED ? MW_SCHED.dayTitle(DAY_Q) : 'itu';
    const nowLabel = window.MW_SCHED ? MW_SCHED.dayTitle(DAY_TODAY) : 'hari ini';
    const startBtn = page.querySelector('[data-start-session]');
    if (startBtn) {
      startBtn.disabled = true;
      startBtn.setAttribute('aria-disabled', 'true');
      startBtn.textContent = `Terkunci — hanya hari ${label}`;
    }
    const lock = page.querySelector('[data-day-lock]');
    const lockText = page.querySelector('[data-day-lock-text]');
    if (lock && lockText) {
      lockText.textContent = `Jadwal hari ${label} hanya bisa dijalankan pada hari ${label}. Hari ini ${nowLabel} — buka kartu hari ini di halaman jadwal.`;
      lock.hidden = false;
    }
  }

  renderDots();
  show('intro');
  if (MODE_JADWAL) {
    const sub = page.querySelector('.intro-sub');
    const yr = `sesi.html?mode=jadwal&day=${DAY_Q}`;
    if (sub && window.MW_SCHED) {
      const d = MW_SCHED.getSchedule()?.days?.[DAY_Q];
      if (d) sub.textContent = `"${GD.escapeHtml(d.nama)}" dari jadwal mingguan kamu · ${d.jenis === 'rest' ? 'recovery' : ROUTINE.length + ' gerakan'} · tanpa alat dibutuhkan sesuai jadwal.`;
    }
    const lc = page.querySelector('[data-play-left-label]');
    void lc; void yr;
  }
  if (!ROUTINE.length) {
    const warn = page.querySelector('[data-start-session]');
    if (warn) {
      warn.disabled = true;
      warn.textContent = 'Routine tidak tersedia';
    }
  }
})();
