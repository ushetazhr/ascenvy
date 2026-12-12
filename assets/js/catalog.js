/* =========================================================
   Ascenvy — katalog gerakan: render dari LIBRARY (SSOT),
   filter, pencarian, detail, dan pemutar tutorial YouTube.
   ========================================================= */
(function () {
  'use strict';

  const grid = document.querySelector('[data-catalog-grid]');
  if (!grid || !window.LIBRARY) return;

  const L = window.LIBRARY;
  const $ = (sel, root = document) => root.querySelector(sel);

  const countEl = $('[data-result-count]');
  const empty = $('[data-empty]');
  const levelNote = $('[data-level-note]');
  const searchForm = $('[data-search-form]');
  const searchInput = $('[data-search-input]');
  const levelSelect = $('[data-filter-level]');
  const durationSelect = $('[data-filter-duration]');
  const resetBtn = $('[data-filter-reset]');
  const categoryButtons = [...document.querySelectorAll('[data-filter-category]')];

  const detail = $('#detail-dialog');
  const ytDialog = $('#yt-dialog');

  const validCategories = ['all', 'kaki', 'inti', 'lengan', 'seluruh-tubuh'];
  const validLevels = ['all', 'pemula', 'menengah', 'mahir'];
  const validDurations = ['all', 'pendek', 'sedang', 'panjang'];
  const filters = { category: 'all', level: 'all', duration: 'all', q: '' };

  const params = new URLSearchParams(window.location.search);
  if (validCategories.includes(params.get('tubuh'))) filters.category = params.get('tubuh');
  if (validLevels.includes(params.get('level'))) filters.level = params.get('level');
  if (validDurations.includes(params.get('durasi'))) filters.duration = params.get('durasi');
  const initialQuery = (params.get('q') || '').trim();

  function bucket(minutes) {
    if (minutes <= 5) return 'pendek';
    if (minutes <= 9) return 'sedang';
    return 'panjang';
  }

  function demoMarkup(mv, eager) {
    const d = L.demoOf(mv);
    if (!d) {
      return `<div class="demo demo--empty" role="img" aria-label="Demo visual belum tersedia untuk ${mv.nama}">
        <span class="demo__mono" aria-hidden="true">${mv.nama.slice(0, 2).toUpperCase()}</span>
        <p>Demo visual belum tersedia. Ikuti langkah di bawah.</p>
      </div>`;
    }
    return `<div class="demo" data-demo>
      <span class="demo__skeleton" aria-hidden="true"></span>
      <img class="demo__img" alt="${d.alt}" data-local="${d.local}" data-remote="${d.remote}"
        loading="${eager ? 'eager' : 'lazy'}" decoding="async" width="320" height="320">
    </div>`;
  }

  function hydrateDemos(scope) {
    scope.querySelectorAll('[data-demo] img.demo__img:not([src])').forEach((img) => {
      const local = img.getAttribute('data-local');
      const remote = img.getAttribute('data-remote');
      const box = img.closest('[data-demo]');
      img.addEventListener('load', () => box.classList.add('is-ready'), { once: true });
      img.addEventListener('error', () => {
        if (local && img.getAttribute('src') === local) {
          img.src = remote; /* fallback: raw GitHub */
          return;
        }
        box.classList.remove('is-ready');
        box.classList.add('is-broken');
        box.setAttribute('role', 'img');
        box.setAttribute('aria-label', `Demo ${img.alt} gagal dimuat`);
      });
      img.src = local || remote;
    });
  }

  function cardMarkup(mv) {
    const label = mv.muscleLabel.replace(' &amp; ', ' & ');
    return `<article class="movement-card" data-category="${mv.cat}" data-level="${mv.level}" data-minutes="${mv.menit}" data-slug="${mv.slug}" data-name="${mv.nama}">
  <div class="movement-card__top">
    <span class="tag tag--${mv.cat}">${label}</span>
    <button class="save-btn" type="button" data-playlist="${mv.slug}" aria-pressed="false" aria-label="Simpan ${mv.nama} ke playlist">
      <svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4.5h10a1 1 0 0 1 1 1V21l-6-4.2L6 21V5.5a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
    </button>
  </div>
  <button class="movement-card__open" type="button" data-detail="${mv.slug}">
    <h3 class="movement-card__title">${mv.nama}</h3>
    <p class="movement-card__sub">${label} · ${mv.equipLabel}</p>
    <span class="movement-card__meta">
      <span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>${mv.menit} menit</span>
      <span class="level-dot level-dot--${mv.level}">${mv.levelLabel}</span>
      <span>${mv.sets} set × ${mv.repsText}</span>
    </span>
  </button>
  <div class="movement-card__foot">
    <button class="card-tutorial" type="button" data-yt="${mv.slug}">
      <svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.5" y="5" width="19" height="14" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m10 9.2 5 2.8-5 2.8Z" fill="currentColor"/></svg>
      Tutorial
    </button>
    <button class="movement-card__go" type="button" data-detail="${mv.slug}" aria-label="Lihat detail ${mv.nama}">
      <svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
  </div>
</article>`;
  }

  /* ---------- render + filter ---------- */

  function matches(mv) {
    const q = filters.q.toLowerCase();
    const hay = `${mv.nama} ${mv.muscleLabel} ${mv.equipLabel} ${mv.levelLabel}`.toLowerCase();
    return (filters.category === 'all' || mv.cat === filters.category)
      && (filters.level === 'all' || mv.level === filters.level)
      && (filters.duration === 'all' || bucket(mv.menit) === filters.duration)
      && (!q || hay.includes(q));
  }

  function paint() {
    const visible = L.list.filter(matches);
    grid.innerHTML = visible.map(cardMarkup).join('');
    hydrateDemos(grid);
    if (window.GD && GD.syncPlaylistButtons) GD.syncPlaylistButtons();
    if (window.MOTION) window.MOTION.observe(grid);

    categoryButtons.forEach((btn) => {
      const on = btn.getAttribute('data-filter-category') === filters.category;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    if (levelSelect) levelSelect.value = filters.level;
    if (durationSelect) durationSelect.value = filters.duration;
    if (countEl) countEl.innerHTML = `Menampilkan <strong>${visible.length}</strong> dari ${L.list.length} gerakan`;
    if (empty) empty.hidden = visible.length !== 0;

    if (levelNote) {
      const level = (window.GD && GD.state.level) || 'Pemula';
      levelNote.hidden = filters.level !== 'all';
      levelNote.innerHTML = `Levelmu: <strong>${GD.escapeHtml(level)}</strong> · <a class="text-link" href="mulai.html">ubah</a>`;
    }

    const query = new URLSearchParams();
    if (filters.category !== 'all') query.set('tubuh', filters.category);
    if (filters.level !== 'all') query.set('level', filters.level);
    if (filters.duration !== 'all') query.set('durasi', filters.duration);
    if (filters.q) query.set('q', filters.q);
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${query.toString() ? `?${query}` : ''}`);
    } catch (error) { /* file:// menolak replaceState */ }

    if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(grid.children, { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.34, stagger: 0.02, ease: 'power2.out', overwrite: true });
    }
  }

  categoryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.category = btn.getAttribute('data-filter-category');
      paint();
    });
  });
  levelSelect?.addEventListener('change', () => { filters.level = levelSelect.value; paint(); });
  durationSelect?.addEventListener('change', () => { filters.duration = durationSelect.value; paint(); });
  resetBtn?.addEventListener('click', () => {
    filters.category = 'all'; filters.level = 'all'; filters.duration = 'all'; filters.q = '';
    if (searchInput) searchInput.value = '';
    paint();
  });

  if (searchInput) {
    searchInput.value = initialQuery;
    filters.q = initialQuery;
    searchInput.addEventListener('input', () => {
      filters.q = searchInput.value.trim();
      paint();
    });
  }
  searchForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    filters.q = (searchInput?.value || '').trim();
    paint();
    if (filters.q) openYouTube(filters.q, null);
  });

  window.addEventListener('popstate', () => {
    const p = new URLSearchParams(window.location.search);
    filters.category = validCategories.includes(p.get('tubuh')) ? p.get('tubuh') : 'all';
    filters.level = validLevels.includes(p.get('level')) ? p.get('level') : 'all';
    filters.duration = validDurations.includes(p.get('durasi')) ? p.get('durasi') : 'all';
    filters.q = p.get('q') || '';
    if (searchInput) searchInput.value = filters.q;
    paint();
  });

  /* ---------- detail ---------- */

  function openDetail(slug) {
    const mv = L.get(slug);
    if (!mv || !detail) return;
    const label = mv.muscleLabel.replace(' &amp; ', ' & ');
    const fixList = (items) => `<ul class="detail-fix">${items.map((s) => `<li>${s}</li>`).join('')}</ul>`;
    $('[data-detail-body]', detail).innerHTML = `
      <div class="detail-grid">
        <div class="detail-media">${demoMarkup(mv, true)}</div>
        <div class="detail-copy">
          <p class="eyebrow">${label} · ${mv.levelLabel}</p>
          <h2 id="detail-title">${mv.nama}</h2>
          <div class="meta-row">
            <span class="meta-pill">${mv.equipLabel}</span>
            <span class="meta-pill">${mv.sets} set × ${mv.repsText}</span>
            <span class="meta-pill">Istirahat ${mv.rest} dtk</span>
            <span class="meta-pill">± ${mv.menit} menit</span>
          </div>
          ${mv.desc ? `<p class="detail-lead">${mv.desc}</p>` : ''}
          ${mv.steps.length ? `<div class="detail-block"><h3>Cara melakukan</h3><ol class="detail-steps">${mv.steps.map((s) => `<li>${s}</li>`).join('')}</ol></div>` : ''}
          ${mv.muscles.length ? `<div class="detail-block"><h3>Otot yang bekerja</h3><div class="detail-chips">${mv.muscles.map((m) => `<span class="detail-chip">${m}</span>`).join('')}</div></div>` : ''}
          ${mv.mistakes.length ? `<div class="detail-block detail-block--warn"><h3>Kesalahan umum &amp; cara memperbaiki</h3>${fixList(mv.mistakes)}</div>` : ''}
          ${mv.tips.length ? `<div class="detail-block detail-block--good"><h3>Tips aman &amp; pemanasan</h3>${fixList(mv.tips)}</div>` : ''}
          <p class="detail-safety">${mv.safety}</p>
          <div class="detail-actions">
            <button class="btn btn--lime btn--sm" type="button" data-yt="${mv.slug}">Putar tutorial</button>
            <a class="btn btn--ghost btn--sm" href="${mv.hasPage ? `gerakan/${mv.slug}.html` : `gerakan/detail.html?slug=${mv.slug}`}">Halaman lengkap</a>
            <button class="btn btn--ghost btn--sm" type="button" data-playlist="${mv.slug}" aria-pressed="false">Simpan</button>
          </div>
        </div>
      </div>`;
    hydrateDemos(detail);
    if (window.GD && GD.syncPlaylistButtons) GD.syncPlaylistButtons();
    GD.openDialog(detail);
  }

  /* ---------- pemutar tutorial ---------- */

  function ytIdFrom(value) {
    return GD.yt.id(value);
  }

  function openYouTube(query, id) {
    if (!ytDialog) return;
    const player = $('[data-yt-player]', ytDialog);
    const frame = $('[data-yt-frame]', ytDialog);
    const note = $('[data-yt-note]', ytDialog);
    const q = String(query || '').trim();
    const videoId = id || ytIdFrom(q);

    $('[data-yt-title]', ytDialog).textContent = q ? `Tutorial: ${q.replace(/\s*tutorial$/i, '')}` : 'Tutorial gerakan';
    const search = $('[data-yt-search]', ytDialog);
    if (search && q) search.value = q;

    if (videoId && GD.yt.mount(frame, videoId)) {
      player.hidden = false;
      note.hidden = true;
    } else if (videoId) {
      frame.removeAttribute('src');
      player.hidden = true;
      note.hidden = false;
      const link = $('[data-yt-external]', ytDialog);
      link.href = `https://www.youtube.com/watch?v=${videoId}`;
      link.textContent = 'Buka video di YouTube (embed diblokir saat halaman dibuka lewat file://)';
    } else {
      frame.removeAttribute('src');
      player.hidden = true;
      note.hidden = false;
      const link = $('[data-yt-external]', ytDialog);
      link.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
      link.textContent = `Buka hasil "${q}" di YouTube`;
    }
    GD.openDialog(ytDialog);
  }

  function showSearchNote(value) {
    const frame = $('[data-yt-frame]', ytDialog);
    if (frame) frame.removeAttribute('src');
    $('[data-yt-player]', ytDialog).hidden = true;
    $('[data-yt-note]', ytDialog).hidden = false;
    const link = $('[data-yt-external]', ytDialog);
    link.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(value)}`;
    link.textContent = `Buka hasil "${value}" di YouTube`;
  }

  ytDialog?.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = ($('[data-yt-search]', ytDialog).value || '').trim();
    if (!value) return;
    const id = ytIdFrom(value);
    if (id) openYouTube(value, id);
    else showSearchNote(value);
  });

  ytDialog?.addEventListener('close', () => {
    const frame = $('[data-yt-frame]', ytDialog);
    if (frame) frame.removeAttribute('src'); /* hentikan pemutaran */
  });
  detail?.addEventListener('close', () => {
    const body = $('[data-detail-body]', detail);
    if (body) body.innerHTML = '';
  });

  /* ---------- delegasi klik ---------- */

  document.addEventListener('click', (event) => {
    const detailBtn = event.target.closest('[data-detail]');
    if (detailBtn) {
      event.preventDefault();
      openDetail(detailBtn.getAttribute('data-detail'));
      return;
    }
    const ytBtn = event.target.closest('[data-yt]');
    if (ytBtn) {
      event.preventDefault();
      const mv = L.get(ytBtn.getAttribute('data-yt'));
      if (!mv) return;
      openYouTube(`${mv.nama} tutorial`, mv.yt);
    }
  });

  paint();

  const deep = params.get('g');
  if (deep && L.get(deep)) openDetail(deep);
})();
