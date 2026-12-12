/* =========================================================
   Ascenvy — medali pencapaian (SVG + animasi buka)
   Dipakai: progres.html (dinding medali) & sesi.html (sesi tuntas)
   ========================================================= */
window.MEDALS = (function () {
  'use strict';

  const DEFS = [
    { id: 'first', name: 'Latihan Pertama', desc: 'Selesaikan satu sesi', glyph: 'star', test: (s) => s.totalSessions >= 1 },
    { id: 'five', name: 'Penakluk 5 Menit', desc: 'Tuntaskan sesi 5 menit', glyph: 'clock', test: (s) => s.totalMinutes >= 5 },
    { id: 'streak3', name: 'Streak Konsisten', desc: 'Streak 3 hari', glyph: 'flame', test: (s) => s.bestStreak >= 3 },
    { id: 'level', name: 'Naik Level', desc: 'Capai peringkat Rutin', glyph: 'up', test: (s) => s.totalSessions >= 3 },
    { id: 'explorer', name: 'Penjelajah', desc: 'Coba 5 gerakan berbeda', glyph: 'compass', test: (s) => s.uniqueMovements >= 5 },
    { id: 'streak7', name: 'Seminggu Penuh', desc: 'Streak 7 hari', glyph: 'bolt', test: (s) => s.bestStreak >= 7 },
    { id: 'ten', name: 'Sepuluh Sesi', desc: 'Kumpulkan 10 sesi', glyph: 'ten', test: (s) => s.totalSessions >= 10 },
    { id: 'quiz', name: 'Cek Gerak', desc: 'Selesaikan Cek Gerak', glyph: 'check', test: (s) => s.quizDone >= 1 }
  ];

  const GLYPH = {
    star: '<path d="m60 30 7.6 16.4 18 2-13.4 12.2 3.6 17.8L60 70.2l-15.8 8.2 3.6-17.8L34.4 48.4l18-2L60 30Z" />',
    clock: '<circle cx="60" cy="52" r="20" /><path d="M60 40v13l9 6" />',
    flame: '<path d="M62 28c3 11-5 14-9 20-4 5-6 9-6 14a17 17 0 0 0 34 0c0-7-3-11-7-15-2 4-4 6-7 7 2-11 0-20-5-26Z" />',
    up: '<path d="M60 70V32M46 46l14-14 14 14M45 76h30" />',
    compass: '<circle cx="60" cy="52" r="20" /><path d="m68 44-6 12-12 6 6-12 12-6Z" />',
    bolt: '<path d="M64 26 44 58h13l-3 22 22-34H62l2-20Z" />',
    ten: '<path d="M60 30 78 42 60 54 42 42 60 30Z" /><path d="M42 54l18 12 18-12" />',
    check: '<path d="m44 52 12 12 22-24" />'
  };

  function svg(def, unlocked, size) {
    const uid = 'm-' + def.id;
    const s = size || 96;
    const off = unlocked ? '' : ' medal__svg--locked';
    return `<svg class="medal__svg${off}" viewBox="0 0 120 128" width="${s}" height="${Math.round(s * 1.066)}" role="img" aria-label="Medali ${def.name}${unlocked ? '' : ' (belum terbuka)'}">
  <defs>
    <linearGradient id="${uid}-ring" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f7fce9"/><stop offset=".35" stop-color="#c9f65a"/>
      <stop offset=".62" stop-color="#a3e635"/><stop offset="1" stop-color="#2f6b47"/>
    </linearGradient>
    <linearGradient id="${uid}-disc" x1=".2" y1="0" x2=".8" y2="1">
      <stop offset="0" stop-color="#16362a"/><stop offset=".55" stop-color="#0f2419"/><stop offset="1" stop-color="#0a1712"/>
    </linearGradient>
    <linearGradient id="${uid}-rib" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1f4d38"/><stop offset="1" stop-color="#0d2318"/>
    </linearGradient>
    <linearGradient id="${uid}-shine" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".55" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${uid}-clip"><circle cx="60" cy="54" r="42"/></clipPath>
  </defs>
  <path d="M46 8 60 42 40 46 28 14Z" fill="url(#${uid}-rib)"/>
  <path d="M74 8 60 42 80 46 92 14Z" fill="url(#${uid}-rib)" opacity=".82"/>
  <circle class="medal__ring" cx="60" cy="54" r="45" fill="none" stroke="url(#${uid}-ring)" stroke-width="6"/>
  <circle cx="60" cy="54" r="42" fill="url(#${uid}-disc)"/>
  <circle cx="60" cy="54" r="33" fill="none" stroke="#a3e635" stroke-opacity=".28" stroke-width="1.6"/>
  <g fill="none" stroke="#c9f65a" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" opacity="${unlocked ? '.95' : '.4'}">${GLYPH[def.glyph] || GLYPH.check}</g>
  <ellipse class="medal__shine" clip-path="url(#${uid}-clip)" cx="40" cy="30" rx="30" ry="18" fill="url(#${uid}-shine)" transform="rotate(-24 40 30)"/>
  <circle cx="60" cy="54" r="45" fill="none" stroke="#a3e635" stroke-opacity="${unlocked ? '.5' : '0'}" stroke-width="2" class="medal__halo"/>
</svg>`;
  }

  function evaluate() {
    const stats = window.GD && GD.getStats ? GD.getStats() : null;
    if (!stats) return [];
    return DEFS.map((def) => ({ ...def, earned: Boolean(def.test(stats)) }));
  }

  function renderWall(root) {
    if (!root) return;
    root.innerHTML = evaluate().map((m) => `<div class="medal${m.earned ? ' is-earned' : ' is-locked'}" tabindex="0" aria-label="${m.name}: ${m.desc}${m.earned ? '' : ' — belum terbuka'}">
  ${svg(m, m.earned)}
  <strong>${m.name}</strong>
  <span>${m.desc}</span>
</div>`).join('');
    const count = root.querySelectorAll('.medal.is-earned').length;
    const label = document.querySelector('[data-medal-count]');
    if (label) label.textContent = `${count} dari ${DEFS.length}`;
    if (window.MOTION) window.MOTION.observe(root);
  }

  function announce(root, stats) {
    if (!window.GD) return [];
    const seen = GD.state.seenBadges || (GD.state.seenBadges = []);
    const fresh = DEFS.filter((d) => d.test(stats) && !seen.includes(d.id));
    if (!fresh.length) return [];
    fresh.forEach((d) => seen.push(d.id));
    GD.save();

    const host = document.querySelector(root || '[data-medal-slot]');
    if (!host) return fresh;
    host.hidden = false;
    host.innerHTML = `<p class="eyebrow">Medali baru</p>
      <div class="medal-row">${fresh.map((m) => `<div class="medal is-earned is-fresh" style="--medal-i:${fresh.indexOf(m)}">
        ${svg(m, true, 84)}<strong>${m.name}</strong><span>${m.desc}</span></div>`).join('')}</div>
      <p class="medal-row__copy">Tersimpan di halaman progres — buka kapan saja.</p>`;

    if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(host.querySelectorAll('.medal'), { yPercent: 16, autoAlpha: 0, rotateX: -25 },
        { yPercent: 0, autoAlpha: 1, rotateX: 0, duration: 0.7, stagger: 0.12, ease: 'back.out(1.7)' });
    }
    return fresh;
  }

  function boot() {
    const wall = document.querySelector('[data-medal-wall]');
    if (wall) renderWall(wall);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { DEFS, svg, evaluate, renderWall, announce };
})();
