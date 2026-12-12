/* =========================================================
   Ascenvy — data jadwal: level, katalog (40+), template, pemanasan
   Dipakai bersama oleh index.html, jadwal.html, sesi.html.
   ========================================================= */
window.MW = (function () {
  'use strict';

  /* ---------- level pengguna ---------- */
  const LEVELS = {
    pemula:   { label: 'Pemula',   setMul: 1, repMul: 1,   restSec: 60, defaults: 'mw-full-body-3' },
    menengah: { label: 'Menengah', setMul: 1, repMul: 1,   restSec: 45, defaults: 'mw-upper-lower-4' },
    mahir:    { label: 'Mahir',    setMul: 2, repMul: 1,   restSec: 30, defaults: 'mw-ppl-6' }
  };

  /* ---------- katalog gerakan ----------
     Sumber tunggal: assets/js/library.js (window.LIBRARY).
     Tambah atau ubah gerakan di sana — katalog, jadwal, dan sesi ikut. */
  const CATALOG = (window.LIBRARY ? window.LIBRARY.list : []).map((m) => ({
    slug: m.slug, nama: m.nama, equipment: m.alat, muscle: m.otot,
    level: m.level, sets: m.sets, reps: m.reps, rest: m.rest,
    custom: false, idx: m.idx
  }));

  /* ---------- pemanasan per jenis hari (detik) ---------- */
  const W = (nama, detik) => ({ nama, detik });
  const WARMUPS = {
    push: [W('Jumping jack 30 dtk', 30), W('Putaran lengan maju-mundur', 30), W('Roll bahu 10x', 30), W('Push-up dinding 8x', 30), W('Regang dada & bahu', 30)],
    pull: [W('Jumping jack 30 dtk', 30), W('Putaran lengan ke belakang', 30), W('Cat-cow 8x', 30), W('Band pull-apart 10x', 30), W('Regang punggung atas', 30)],
    kaki: [W('Jalan di tempat 30 dtk', 30), W('Leg swing depan-belakang', 30), W('Squat ringan 10x', 30), W('Lunge ringan 6x per kaki', 30), W('Angkat pinggul ringan', 30)],
    upper: [W('Jumping jack 30 dtk', 30), W('Putaran lengan & bahu', 30), W('Push-up dinding 8x', 30), W('Superman 8x', 30), W('Regang dada', 30)],
    lower: [W('Jalan di tempat 30 dtk', 30), W('Leg swing samping', 30), W('Squat ringan 10x', 30), W('Calf raise 15x', 30), W('Regang paha & betis', 30)],
    full: [W('Jumping jack 30 dtk', 30), W('Arm circle', 30), W('Squat ringan 10x', 30), W('Hip circle', 30), W('Cat-cow 8x', 30)],
    rest: [W('Peregangan leher', 45), W('Peregangan punggung', 45), W('Nap dalam 4-4-4', 45), W('Peregangan kaki', 45), W('Jalan santai singkat', 45)]
  };

  /* ---------- template jadwal siap pakai ----------
     hari: {jenis, nama, list:[{slug,sets,reps,rest}]} — jenis 'rest' tanpa list */
  const day = (jenis, nama, items) => ({ jenis, nama, list: items.map(([slug, sets, reps, rest]) => ({ slug, sets, reps, rest })) });
  const rest = (nama) => ({ jenis: 'rest', nama: nama || 'Rest & Recovery', list: [] });

  const TEMPLATES = [
    {
      id: 'mw-full-body-3', nama: 'Full Body 3x/Minggu', level: 'pemula', daysPerWeek: 3, home: true,
      deskripsi: 'Tiga sesi full body tanpa alat. Kombinasi gerakan mendorong, menarik, dan kaki tiap sesi.',
      days: [
        day('full', 'Full Body A', [['squat-dasar', 3, 12, 60], ['wall-push-up', 3, 10, 45], ['bird-dog', 3, 8, 40], ['glute-bridge', 3, 12, 45], ['plank-lutut', 2, '30 dtk', 40]]),
        rest(),
        day('full', 'Full Body B', [['lunge-mundur', 3, 10, 45], ['incline-push-up', 3, 10, 45], ['dead-bug', 3, 10, 40], ['calf-raise', 3, 15, 40], ['superman', 3, '30 dtk', 40]]),
        rest(),
        day('full', 'Full Body A (ulang)', [['squat-dasar', 3, 12, 60], ['wall-push-up', 3, 10, 45], ['bird-dog', 3, 8, 40], ['glute-bridge', 3, 12, 45], ['plank-lutut', 2, '30 dtk', 40]]),
        day('rest', 'Rest aktif', []),
        rest()
      ]
    },
    {
      id: 'mw-santai-2', nama: 'Pemula Santai 2x/Minggu', level: 'pemula', daysPerWeek: 2, home: true,
      deskripsi: 'Untuk yang jarang gerak. Dua sesi minimal, sisa hari recovery.',
      days: [
        day('full', 'Sesi Ringan A', [['wall-push-up', 2, 8, 40], ['squat-dasar', 2, 10, 45], ['bird-dog', 2, 8, 40]]),
        rest(), rest(),
        day('full', 'Sesi Ringan B', [['incline-push-up', 2, 8, 40], ['glute-bridge', 2, 10, 45], ['heel-tap-plank', 2, 10, 40]]),
        rest(), rest(), rest()
      ]
    },
    {
      id: 'mw-upper-lower-4', nama: 'Upper/Lower 4x/Minggu', level: 'menengah', daysPerWeek: 4, home: true,
      deskripsi: 'Dua hari tubuh atas, dua hari tubuh bawah. Seimbang tanpa butuh banyak alat.',
      days: [
        day('upper', 'Upper Body A', [['push-up', 4, 10, 60], ['superman', 3, '30 dtk', 45], ['pike-push-up', 3, 8, 60]]),
        day('lower', 'Lower Body A', [['jump-squat', 4, 12, 60], ['calf-raise', 4, 15, 40], ['plank', 3, '40 dtk', 45]]),
        rest(),
        day('upper', 'Upper Body B', [['mountain-climber', 3, '30 dtk', 40], ['shoulder-tap', 3, 12, 45], ['hollow-hold', 3, '25 dtk', 45]]),
        day('lower', 'Lower Body B', [['lunge-mundur', 3, 10, 60], ['glute-bridge', 4, 12, 45], ['burpees', 3, 8, 60]]),
        rest(), rest()
      ]
    },
    {
      id: 'mw-ppl-3', nama: 'Push/Pull/Legs 3x/Minggu', level: 'menengah', daysPerWeek: 3, home: true,
      deskripsi: 'Klasik Push-Pull-Legs versi rumah, 1x tiap pola.',
      days: [
        day('push', 'Push Day', [['push-up', 4, 10, 60], ['pike-push-up', 3, 8, 60], ['incline-push-up', 3, 12, 45], ['hollow-hold', 2, '25 dtk', 45]]),
        day('pull', 'Pull Day', [['superman', 4, '30 dtk', 45], ['reverse-snow-angel', 3, 12, 40], ['plank', 3, '40 dtk', 45], ['hollow-hold', 2, '25 dtk', 45]]),
        day('kaki', 'Leg Day', [['squat-dasar', 4, 14, 60], ['lunge-mundur', 3, 10, 60], ['calf-raise', 4, 18, 40], ['glute-bridge', 3, 14, 45]]),
        rest(), rest(), rest(), rest()
      ]
    },
    {
      id: 'mw-ppl-6', nama: 'PPL 6x/Minggu', level: 'mahir', daysPerWeek: 6, home: false,
      deskripsi: 'Push-Pull-Legs dua kali per minggu. Volume tinggi, butuh recovery disiplin.',
      days: [
        day('push', 'Push A', [['push-up', 4, 15, 60], ['pike-push-up', 4, 10, 60], ['diamond-push-up', 3, 8, 60], ['plank', 3, '45 dtk', 45]]),
        day('pull', 'Pull A', [['pull-up', 4, 6, 90], ['superman', 4, '30 dtk', 45], ['reverse-snow-angel', 3, 15, 40], ['hollow-hold', 3, '30 dtk', 45]]),
        day('kaki', 'Leg A', [['jump-squat', 4, 15, 60], ['norse-ct', 3, 6, 60], ['calf-raise', 4, 20, 40], ['glute-bridge', 3, 15, 45]]),
        day('push', 'Push B', [['dead-bug', 3, 12, 40], ['incline-push-up', 4, 15, 45], ['shoulder-tap', 3, 15, 45], ['plank', 3, '45 dtk', 45]]),
        day('pull', 'Pull B', [['side-plank', 3, '30 dtk', 40], ['reverse-snow-angel', 4, 15, 40], ['superman', 3, '40 dtk', 45], ['heel-tap-plank', 3, 15, 40]]),
        day('kaki', 'Leg B', [['squat-dasar', 4, 20, 60], ['lunge-mundur', 4, 12, 60], ['burpees', 3, 10, 60], ['calf-raise', 4, 20, 40]]),
        rest()
      ]
    },
    {
      id: 'mw-split-bro', nama: 'Split Bro (Gym)', level: 'mahir', daysPerWeek: 5, home: false,
      deskripsi: 'Dada, Punggung, Bahu, Lengan, Kaki — butuh dumbbell/barbell/pull-up bar.',
      days: [
        day('push', 'Dada + core', [['bb-bench-press', 5, 8, 90], ['db-bench-press', 3, 10, 75], ['diamond-push-up', 3, 8, 60], ['hollow-hold', 3, '30 dtk', 45]]),
        day('pull', 'Punggung', [['pull-up', 4, 8, 90], ['bb-bentover-row', 4, 8, 90], ['db-row', 3, 10, 60], ['side-plank', 3, '30 dtk', 40]]),
        day('push', 'Bahu', [['bb-overhead-press', 4, 8, 90], ['db-lateral-raise', 4, 12, 45], ['db-shrug', 3, 15, 40], ['band-face-pull', 3, 15, 40]]),
        day('pull', 'Lengan', [['bb-curl', 3, 10, 60], ['db-hammer-curl', 3, 12, 45], ['db-triceps-kickback', 3, 12, 40], ['chin-up', 3, 6, 90]]),
        day('kaki', 'Kaki', [['bb-squat', 5, 8, 120], ['db-rdl', 4, 10, 75], ['calf-raise', 4, 20, 40], ['db-lunge', 3, 10, 60]]),
        rest(), rest()
      ]
    },
    {
      id: 'mw-gym-ppl', nama: 'PPL Gym 5x/Minggu', level: 'menengah', daysPerWeek: 5, home: false,
      deskripsi: 'Versi pus dengan alat gym ringan: dumbbell, band, dan pull-up bar.',
      days: [
        day('push', 'Push (gym)', [['db-bench-press', 4, 10, 75], ['db-shoulder-press', 3, 10, 60], ['band-pushdown', 3, 15, 40]]),
        day('pull', 'Pull (gym)', [['australian-pullup', 4, 10, 60], ['db-row', 4, 10, 60], ['band-row', 3, 15, 45]]),
        day('kaki', 'Leg (gym)', [['db-goblet-squat', 4, 12, 60], ['db-rdl', 4, 10, 75], ['band-monster-walk', 3, 12, 40]]),
        rest(),
        day('upper', 'Upper (gym)', [['db-curl', 3, 12, 45], ['db-lateral-raise', 3, 12, 45], ['hanging-knee-raise', 3, 10, 60]]),
        day('lower', 'Lower (gym)', [['db-lunge', 3, 10, 60], ['calf-raise', 4, 18, 40], ['plank', 3, '40 dtk', 45]]),
        rest(), rest()
      ]
    },
    {
      id: 'mw-home-band', nama: 'Tanpa Alat / Dengan Band', level: 'pemula', daysPerWeek: 3, home: true,
      deskripsi: 'Seluruh gerakan pakai bodyweight atau resistance band ringan. Cocok di kamar kos.',
      days: [
        day('full', 'Band & BW A', [['band-pull-apart', 3, 15, 40], ['incline-push-up', 3, 12, 45], ['squat-dasar', 3, 12, 45], ['band-monster-walk', 3, 12, 40]]),
        rest(),
        day('full', 'Band & BW B', [['band-row', 3, 15, 45], ['wall-push-up', 3, 15, 45], ['glute-bridge', 3, 14, 45], ['plank-lutut', 2, '30 dtk', 40]]),
        rest(),
        day('full', 'Band & BW C', [['band-curl', 3, 15, 40], ['band-pushdown', 3, 15, 40], ['lunge-mundur', 3, 10, 45], ['dead-bug', 3, 12, 40]]),
        rest(), rest()
      ]
    }
  ];

  /* ---------- rekomendasi hari rest ---------- */
  const RECOVERY = [
    'Peregangan ringan 5 menit (lihat sesi mobilility hari rest)',
    'Jalan santai 10–15 menit',
    'Tidur 7–9 jam & hidrasi cukup',
    'Protein cukup & jangan latihan berat ulang maksimal'
  ];

  /* ---------- label ---------- */
  const MUSCLE_LABEL = {
    dada: 'Dada', punggung: 'Punggung', bahu: 'Bahu', lengan: 'Lengan',
    core: 'Core', kaki: 'Kaki', full: 'Full Body'
  };
  const EQUIPMENT_LABEL = {
    none: 'Tanpa Alat', dumbbell: 'Dumbbell', barbell: 'Barbell', band: 'Resistance Band', bar: 'Pull-Up Bar'
  };
  const JENIS_LABEL = { push: 'Push', pull: 'Pull', kaki: 'Kaki', upper: 'Upper', lower: 'Lower', full: 'Full Body', rest: 'Rest' };

  return { LEVELS, CATALOG, WARMUPS, TEMPLATES, RECOVERY, MUSCLE_LABEL, EQUIPMENT_LABEL, JENIS_LABEL };
})();
