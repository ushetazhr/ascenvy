/* =========================================================
   Ascenvy — PUSTAKA GERAKAN (single source of truth)
   Dipakai: gerakan.html (katalog), mw-data.js (jadwal/sesi),
   sesi.html (demo), progres.html (statistik gerakan).
   Tambah gerakan di sini saja — katalog, jadwal, dan sesi ikut.
   ========================================================= */
window.LIBRARY = (function () {
  'use strict';

  /* video demo: repo hasaneyldrm/exercises-dataset (semua berupa GIF animasi) */
  const RAW = 'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/';
  const LOCAL = 'assets/images/gifs/';
  const LOCAL_FILE = {
    '1685-QChZi3x.gif': 1, '0659-LEH9jxP.gif': 1, '0276-iny3m5y.gif': 1,
    '3013-u0cNiij.gif': 1, '0630-RJgzwny.gif': 1, '0662-I4hDWkc.gif': 1,
    '0262-rbu5UUb.gif': 1, '1271-Uto7l43.gif': 1, '1368-uL9CsKm.gif': 1,
    '3223-HtfCpfi.gif': 1
  };

  const EQUIP_LABEL = {
    none: 'Tanpa alat', dumbbell: 'Dumbbell', barbell: 'Barbell',
    band: 'Band elastis', bar: 'Pull-up bar'
  };
  const MUSCLE_LABEL = {
    kaki: 'Kaki &amp; bokong', core: 'Inti tubuh', dada: 'Dada',
    punggung: 'Punggung', bahu: 'Bahu', lengan: 'Lengan', full: 'Seluruh tubuh'
  };
  const CAT_OF = {
    kaki: 'kaki', core: 'inti', lengan: 'lengan', dada: 'lengan',
    punggung: 'lengan', bahu: 'lengan', full: 'seluruh-tubuh'
  };

  /* [slug, nama, otot, level, alat, set, reps, rest, gif, youtube] */
  const ROWS = [
    ['squat-dasar', 'Squat Dasar', 'kaki', 'pemula', 'none', 3, 12, 45, '1685-QChZi3x.gif', 'P-yaD24bUE8'],
    ['plank-lutut', 'Plank Lutut', 'core', 'pemula', 'none', 3, '20 dtk', 40, '3239-h1ezqSu.gif', ''],
    ['wall-push-up', 'Push-Up Dinding', 'dada', 'pemula', 'none', 3, 10, 40, '0659-LEH9jxP.gif', '5NPvv40gd3Q'],
    ['glute-bridge', 'Glute Bridge', 'kaki', 'pemula', 'none', 3, 12, 45, '3013-u0cNiij.gif', 'XLXGydU5DdU'],
    ['bird-dog', 'Bird Dog', 'core', 'pemula', 'none', 3, 8, 40, '', 'xEDnlOxeJH4'],
    ['dead-bug', 'Dead Bug', 'core', 'pemula', 'none', 3, 10, 40, '0276-iny3m5y.gif', 'GbSC02oU3To'],
    ['lunge-mundur', 'Lunge Mundur', 'kaki', 'pemula', 'none', 3, 10, 45, '1460-IZVHb27.gif', 'xrPteyQLGAo'],
    ['mountain-climber', 'Mountain Climber', 'full', 'menengah', 'none', 3, '30 dtk', 40, '0630-RJgzwny.gif', 'ixxk9Qfn61o'],
    ['shoulder-tap', 'Shoulder Tap', 'bahu', 'pemula', 'none', 3, 12, 40, '3699-yRpV5TC.gif', 'amA9sc6dmH0'],
    ['jalan-cepat', 'Jalan Cepat 10 Menit', 'full', 'pemula', 'none', 1, '10 mnt', 0, '', ''],
    ['push-up', 'Push-Up Standar', 'dada', 'menengah', 'none', 4, 10, 60, '0662-I4hDWkc.gif', 'c-lBErfxszs'],
    ['incline-push-up', 'Push-Up Inclinasi', 'dada', 'pemula', 'none', 3, 10, 45, '0493-B1EVP9F.gif', ''],
    ['diamond-push-up', 'Push-Up Diamond', 'lengan', 'mahir', 'none', 4, 8, 60, '0283-soIB2rj.gif', 'kGhDnFwMY3E'],
    ['pike-push-up', 'Push-Up Pike', 'bahu', 'menengah', 'none', 4, 8, 60, '', 'lIZ_C4VJnmc'],
    ['plank', 'Plank Penuh', 'core', 'menengah', 'none', 3, '40 dtk', 45, '0464-CosupLu.gif', 'A2b2EmIg0dA'],
    ['side-plank', 'Side Plank', 'core', 'menengah', 'none', 3, '30 dtk', 40, '1775-VO2qeJg.gif', 'NXr4Fw8q60o'],
    ['jump-squat', 'Jump Squat', 'kaki', 'menengah', 'none', 4, 12, 60, '0514-LIlE5Tn.gif', 'XOTO2qWRy9U'],
    ['burpees', 'Burpees', 'full', 'mahir', 'none', 4, 10, 60, '1160-dK9394r.gif', 'mUYJqe_sJFE'],
    ['superman', 'Superman Hold', 'punggung', 'pemula', 'none', 3, '30 dtk', 40, '', ''],
    ['reverse-snow-angel', 'Reverse Snow Angel', 'punggung', 'pemula', 'none', 3, 12, 40, '', ''],
    ['norse-ct', 'Nordic Curl Ringan', 'kaki', 'mahir', 'none', 3, 6, 60, '', '_e9vFU9-tkc'],
    ['calf-raise', 'Calf Raise', 'kaki', 'pemula', 'none', 4, 15, 40, '1373-bJYHBIN.gif', 'k8ipHzKeAkQ'],
    ['heel-tap-plank', 'Heel Tap Plank', 'core', 'pemula', 'none', 3, 14, 35, '', ''],
    ['hollow-hold', 'Hollow Hold', 'core', 'menengah', 'none', 3, '25 dtk', 45, '', 'hf00_b2sRdc'],
    ['db-bench-press', 'Dumbbell Bench Press', 'dada', 'menengah', 'dumbbell', 4, 10, 75, '0289-SpYC0Kp.gif', '1V3vpcaxRYQ'],
    ['db-row', 'Dumbbell Row', 'punggung', 'menengah', 'dumbbell', 4, 10, 60, '0293-BJ0Hz5L.gif', 'gfUg6qWohTk'],
    ['db-shoulder-press', 'Dumbbell Shoulder Press', 'bahu', 'menengah', 'dumbbell', 4, 10, 60, '0405-znQUdHY.gif', '0JfYxMRsUCQ'],
    ['db-lateral-raise', 'Lateral Raise', 'bahu', 'pemula', 'dumbbell', 3, 12, 45, '0334-DsgkuIt.gif', ''],
    ['db-curl', 'Dumbbell Curl', 'lengan', 'pemula', 'dumbbell', 3, 12, 45, '0294-NbVPDMW.gif', ''],
    ['db-hammer-curl', 'Hammer Curl', 'lengan', 'pemula', 'dumbbell', 3, 12, 45, '0313-slDvUAU.gif', ''],
    ['db-triceps-kickback', 'Triceps Kickback', 'lengan', 'pemula', 'dumbbell', 3, 12, 40, '0333-W6PxUkg.gif', ''],
    ['db-goblet-squat', 'Goblet Squat', 'kaki', 'pemula', 'dumbbell', 4, 12, 60, '1760-yn8yg1r.gif', ''],
    ['db-rdl', 'Romanian Deadlift (DB)', 'kaki', 'menengah', 'dumbbell', 4, 10, 75, '1459-rR0LJzx.gif', 'hQgFixeXdZo'],
    ['db-lunge', 'Dumbbell Lunge', 'kaki', 'menengah', 'dumbbell', 3, 10, 60, '0381-SSsBDwB.gif', 'wrwwXE_x-pQ'],
    ['db-shrug', 'Dumbbell Shrug', 'bahu', 'pemula', 'dumbbell', 3, 15, 40, '0406-NJzBsGJ.gif', ''],
    ['db-crunch-weighted', 'Crunch Beban', 'core', 'menengah', 'dumbbell', 3, 15, 45, '0274-TFqbd8t.gif', '_nzyLUvtgvs'],
    ['bb-bench-press', 'Barbell Bench Press', 'dada', 'mahir', 'barbell', 5, 8, 90, '0025-EIeI8Vf.gif', '4Y2ZdHCOXok'],
    ['bb-deadlift', 'Barbell Deadlift', 'full', 'mahir', 'barbell', 4, 6, 120, '0032-ila4NZS.gif', 'XxWcirHIwVo'],
    ['bb-squat', 'Barbell Back Squat', 'kaki', 'mahir', 'barbell', 5, 8, 120, '0043-qXTaZnJ.gif', 'gcNh17Ckjgg'],
    ['bb-overhead-press', 'Overhead Press', 'bahu', 'mahir', 'barbell', 4, 8, 90, '0091-kTbSH9h.gif', 'KP1sYz2VICk'],
    ['bb-bentover-row', 'Bent-Over Row', 'punggung', 'mahir', 'barbell', 4, 8, 90, '0027-eZyBC3j.gif', 'qXrTDQG1oUQ'],
    ['bb-curl', 'Barbell Curl', 'lengan', 'menengah', 'barbell', 3, 10, 60, '0031-25GPyDY.gif', 'QZEqB6wUPxQ'],
    ['band-pull-apart', 'Band Pull-Apart', 'punggung', 'pemula', 'band', 3, 15, 40, '', ''],
    ['band-face-pull', 'Face Pull', 'bahu', 'pemula', 'band', 3, 15, 40, '', ''],
    ['band-monster-walk', 'Monster Walk', 'kaki', 'pemula', 'band', 3, 12, 40, '', ''],
    ['band-curl', 'Band Bicep Curl', 'lengan', 'pemula', 'band', 3, 15, 40, '0968-3omWx6P.gif', ''],
    ['band-pushdown', 'Band Triceps Pushdown', 'lengan', 'pemula', 'band', 3, 15, 40, '', ''],
    ['band-row', 'Band Row', 'punggung', 'pemula', 'band', 3, 15, 45, '', ''],
    ['pull-up', 'Pull-Up', 'punggung', 'mahir', 'bar', 4, 6, 90, '0652-lBDjFxJ.gif', '_hd2oTEOA1U'],
    ['chin-up', 'Chin-Up', 'lengan', 'mahir', 'bar', 4, 6, 90, '1326-T2mxWqc.gif', 'pspXcUhoygA'],
    ['australian-pullup', 'Pull-Up Australia', 'punggung', 'menengah', 'bar', 3, 10, 60, '2300-VPPtusI.gif', '5W8F6MzZ8Rk'],
    ['hanging-knee-raise', 'Hanging Knee Raise', 'core', 'menengah', 'bar', 3, 10, 60, '1761-BaE7O6U.gif', 'X-ACS9vpRyU'],
    /* --- tambahan: tanpa alat --- */
    ['crunch-dasar', 'Crunch Dasar', 'core', 'pemula', 'none', 3, 15, 35, '0274-TFqbd8t.gif', ''],
    ['lying-leg-raise', 'Angkat Kaki Berbaring', 'core', 'pemula', 'none', 3, 12, 40, '0620-WhuFnR7.gif', ''],
    ['russian-twist', 'Russian Twist', 'core', 'menengah', 'none', 3, 20, 40, '0687-XVDdcoj.gif', 'wkD8rjkodUI'],
    ['inchworm', 'Inchworm', 'full', 'menengah', 'none', 3, 8, 40, '1471-ZgsNQ6d.gif', 'ZY2ji_Ho0dA'],
    ['bear-crawl', 'Bear Crawl', 'full', 'menengah', 'none', 3, '30 dtk', 45, '3360-0Yz8WdV.gif', 'disJ_lTAmAg'],
    ['split-squat', 'Split Squat', 'kaki', 'menengah', 'none', 3, 10, 50, '2368-9E25EOx.gif', 'la0pLPq-3A8'],
    ['pistol-squat', 'Pistol Squat', 'kaki', 'mahir', 'none', 3, 5, 75, '1476-C31LMnP.gif', 'vq5-vdgJc0I'],
    ['glute-bridge-march', 'Glute Bridge March', 'kaki', 'pemula', 'none', 3, 10, 40, '3561-GibBPPg.gif', ''],
    ['high-knee', 'High Knee di Tempat', 'full', 'pemula', 'none', 3, '30 dtk', 35, '3636-ealLwvX.gif', ''],
    ['jumping-jack', 'Jumping Jack', 'full', 'pemula', 'none', 3, '40 dtk', 30, '3224-1g5bPpA.gif', ''],
    ['wall-sit', 'Wall Sit', 'kaki', 'pemula', 'none', 3, '30 dtk', 45, '', ''],
    ['reverse-lunge', 'Reverse Lunge Berpegangan', 'kaki', 'pemula', 'none', 3, 10, 45, '3470-kMzUs9Y.gif', ''],
    ['step-up', 'Step-Up Bangku Rendah', 'kaki', 'pemula', 'none', 3, 10, 45, '', ''],
    /* --- tambahan: berbeban --- */
    ['db-fly', 'Dumbbell Fly', 'dada', 'menengah', 'dumbbell', 3, 12, 60, '0308-yz9nUhF.gif', 'QENKPHhQVi4'],
    ['band-pallof', 'Pallof Press', 'core', 'menengah', 'band', 3, 12, 45, '0979-9pa4H5m.gif', '_2xWmYNnFS8'],
    ['hanging-leg-raise', 'Hanging Leg Raise', 'core', 'mahir', 'bar', 3, 8, 75, '0472-I3tsCnC.gif', 'Pr1ieGZ5atk']
  ];

  /* langkah ringkas untuk gerakan yang tidak punya halaman detail di data.js */
  const STEPS = {
    'push-up': ['Tangan di lantai selebar bahu, badan lurus dari kepala ke tumit.', 'Turunkan dada sampai segenggam dari lantai dengan siku ±45 derajat.', 'Dorong lantai menjauh sampai lengan hampir lurus, perut tetap kencang.'],
    'plank': ['Bertumpu pada lengan bawah dan ujung kaki, siku tepat di bawah bahu.', 'Ratakan badan: kencangkan perut dan bokong, jangan biarkan pinggang melengkung.', 'Tahan 30–40 detik dengan napas teratur, lalu turun perlahan.'],
    'burpees': ['Berdiri, turun ke squat dan letakkan tangan di lantai.', 'Lompat atau langkahkan kaki ke belakang ke posisi plank, lakukan satu push-up ringan.', 'Tarik kaki kembali ke tangan, berdiri dan lompat kecil; mendarat dengan lutut empuk.'],
    'calf-raise': ['Berdiri tegak di lantai rata, tangan memegang dinding atau kursi.', 'Angkat tumit setinggi mungkin, tahan 1 detik di puncak.', 'Turunkan tumit perlahan 2 detik; ulangi tanpa mengayun.'],
    'plank-lutut': ['Berlutut, tangan di lantai selebar bahu, badan lurus dari kepala ke lutut.', 'Kencangkan perut dan bokong; jangan biarkan pinggang melengkung.', 'Tahan 20 detik, napas biasa, lalu turun perlahan.'],
    'incline-push-up': ['Letakkan tangan di meja atau bangku stabil, badan lurus.', 'Tekuk siku sampai dada mendekati permukaan, siku ±45 derajat.', 'Dorong kembali tanpa mengunci siku.'],
    'diamond-push-up': ['Tangan rapat membentuk segitiga di bawah dada, badan lurus.', 'Turun perlahan sampai dada menyentuh tangan.', 'Dorong naik; kalau terlalu berat, taruh tangan di bangku.'],
    'pike-push-up': ['Posisi V terbalik: pinggul tinggi, tangan di lantai, tumit terangkat.', 'Tekuk siku, turunkan kepala ke arah lantai di antara tangan.', 'Dorong kembali; leher tetap netral.'],
    'side-plank': ['Berbaring miring, bertumpu pada siku dan sisi kaki.', 'Angkat pinggul sampai badan lurus, tahan 30 detik.', 'Turun perlahan, ulangi sisi lain dengan durasi sama.'],
    'jump-squat': ['Squat ringan, lalu lompat ke atas dengan kedua kaki.', 'Mendarat dengan lutut tertekuk dan empuk, jangan kaku.', 'Langsung masuk squat berikutnya; hentikan bila lutut nyeri.'],
    'superman': ['Tengkurap, lengan lurus ke depan, pandangan ke lantai.', 'Angkat dada, lengan, dan kaki bersamaan beberapa senti.', 'Tahan 2 detik, turun; leher jangan mendongak.'],
    'reverse-snow-angel': ['Tengkurap, lengan di samping badan, telapak menghadap lantai.', 'Angkat lengan sedikit, geser ke atas lalu ke samping seperti membuat malaikat salju.', 'Kembali ke posisi awal dengan gerakan lambat dan terkontrol.'],
    'norse-ct': ['Berlutut dengan tumit dikunci, minta bantuan menahan pergelangan kaki.', 'Jatuhkan badan ke depan perlahan, tahan dengan paha belakang.', 'Kembali dengan tangan mendorong lantai.'],
    'heel-tap-plank': ['Plank pada lutut atau kaki penuh, badan lurus.', 'Geser satu tumit ke samping menyentuh lantai, kembali ke tengah.', 'Ganti sisi; jaga pinggul jangan bergoyang.'],
    'hollow-hold': ['Berbaring, angkat bahu dan kaki beberapa senti, punggung bawah menempel lantai.', 'Lengan lurus di samping atau di atas kepala; tahan 25 detik.', 'Turun perlahan; kalau punggung melengkung, tekuk lutut.'],
    'db-bench-press': ['Berbaring di bangku, dumbbell di samping dada, telapak menghadap depan.', 'Dorong ke atas sampai lengan lurus, pergelangan stabil.', 'Turunkan perlahan sampai siku ±90 derajat.'],
    'db-row': ['Topang satu tangan di bangku, punggung netral, dumbbell di tangan lain.', 'Tarik dumbbell ke arah pinggang, siku dekat badan.', 'Turunkan perlahan; jangan memutar punggung.'],
    'db-shoulder-press': ['Duduk atau berdiri, dumbbell setinggi bahu, telapak menghadap depan.', 'Dorong ke atas sampai lengan hampir lurus.', 'Turunkan perlahan ke posisi awal; jangan melengkungkan punggung.'],
    'db-lateral-raise': ['Berdiri, dumbbell ringan di samping badan, siku sedikit tertekuk.', 'Angkat lengan ke samping sampai setinggi bahu.', 'Turunkan lambat; hindari mengayun.'],
    'db-curl': ['Berdiri tegak, dumbbell di samping, telapak menghadap depan.', 'Tekuk siku, angkat beban ke arah bahu tanpa mengayun badan.', 'Turunkan perlahan sampai lengan hampir lurus.'],
    'db-hammer-curl': ['Pegang dumbbell dengan telapak saling berhadapan.', 'Tekuk siku, jaga pergelangan tetap netral.', 'Turunkan terkontrol; siku menempel badan.'],
    'db-triceps-kickback': ['Bungkuk ringan, lengan atas sejajar badan, siku tertekuk.', 'Luruskan lengan ke belakang sampai trisep berkontraksi.', 'Kembali perlahan tanpa mengayun.'],
    'db-goblet-squat': ['Pegang satu dumbbell di depan dada, kaki selebar bahu.', 'Squat sampai paha mendekati sejajar lantai.', 'Dorong dengan tumit untuk berdiri; dada tetap tegak.'],
    'db-rdl': ['Berdiri, dumbbell di depan paha, lutut sedikit tertekuk.', 'Dorong pinggul ke belakang, turunkan beban sepanjang kaki.', 'Berhenti saat paha belakang terasa tertarik, lalu berdiri.'],
    'db-lunge': ['Berdiri dengan dumbbell di samping badan.', 'Langkah ke belakang, turunkan lutut belakang mendekati lantai.', 'Dorong kembali ke posisi berdiri; ganti kaki.'],
    'db-shrug': ['Berdiri, dumbbell di samping badan, bahu rileks.', 'Angkat bahu ke arah telinga tanpa menekuk siku.', 'Tahan 1 detik, turunkan perlahan.'],
    'db-crunch-weighted': ['Berbaring, pegang dumbbell ringan di dada.', 'Angkat bahu dari lantai dengan perut, bukan leher.', 'Turunkan perlahan; dagu tidak menempel dada.'],
    'bb-bench-press': ['Berbaring di bangku, grip barbell sedikit lebih lebar dari bahu.', 'Turunkan barbell ke dada dengan siku ±45 derajat.', 'Dorong ke atas sampai lengan lurus; pakai spotter.'],
    'bb-deadlift': ['Berdiri dengan barbell di atas tengah kaki, punggung netral.', 'Dorong lantai dengan kaki, angkat barbell dekat tulang kering.', 'Berdiri tegak, lalu turunkan dengan pola sama; mulai beban ringan.'],
    'bb-squat': ['Barbell di punggung atas, kaki selebar bahu.', 'Squat dengan pinggul mundur, lutut searah ujung kaki.', 'Dorong naik; gunakan rak pengaman dan spotter.'],
    'bb-overhead-press': ['Barbell di depan bahu, grip selebar bahu, perut dikencangkan.', 'Dorong barbell ke atas sampai lengan lurus.', 'Turunkan ke bahu dengan kontrol; jangan melengkungkan punggung.'],
    'bb-bentover-row': ['Bungkuk dengan punggung netral, barbell menggantung di bawah bahu.', 'Tarik barbell ke perut, siku dekat badan.', 'Turunkan perlahan; berhenti bila punggung mulai membulat.'],
    'bb-curl': ['Berdiri, barbell di depan paha, telapak menghadap depan.', 'Tekuk siku, angkat barbell ke arah dada.', 'Turunkan perlahan; badan tetap diam.'],
    'band-pull-apart': ['Pegang band dengan dua tangan, lengan lurus di depan dada.', 'Tarik band ke samping sampai lengan terbuka lebar.', 'Kembali perlahan; jaga bahu turun.'],
    'band-face-pull': ['Ikat band setinggi wajah, pegang dua ujungnya.', 'Tarik ke arah wajah, siku tinggi dan terbuka.', 'Kembali perlahan; perut dikencangkan.'],
    'band-monster-walk': ['Band di sekitar lutut atau pergelangan kaki, squat ringan.', 'Langkah ke samping dengan kaki tetap lebar.', 'Jaga lutut tidak masuk ke dalam sepanjang gerakan.'],
    'band-curl': ['Injak band, pegang ujungnya dengan dua tangan.', 'Tekuk siku mengangkat tangan ke arah bahu.', 'Turunkan lambat; tahan band tetap tegang.'],
    'band-pushdown': ['Ikat band di atas kepala, pegang dua ujungnya.', 'Luruskan siku ke bawah sampai lengan penuh.', 'Kembali perlahan; siku menempel badan.'],
    'band-row': ['Ikat band di depan setinggi dada, pegang dua ujungnya.', 'Tarik ke arah dada dengan siku ke belakang.', 'Kembali perlahan; punggung tidak membulat.'],
    'pull-up': ['Gantung di bar dengan grip lebih lebar dari bahu.', 'Tarik badan sampai dagu melewati bar, dada ke depan.', 'Turun perlahan sampai lengan hampir lurus.'],
    'chin-up': ['Gantung di bar dengan telapak menghadap badan.', 'Tarik badan sampai dagu melewati bar.', 'Turun terkontrol; jangan mengayun.'],
    'australian-pullup': ['Berbaring di bawah bar rendah, pegang bar, badan lurus.', 'Tarik dada ke arah bar dengan siku ke belakang.', 'Turun perlahan sampai lengan lurus.'],
    'hanging-knee-raise': ['Gantung di bar, badan stabil, kaki lurus ke bawah.', 'Angkat lutut ke arah dada tanpa mengayun.', 'Turunkan perlahan; perut tetap aktif.'],
    'crunch-dasar': ['Berbaring, lutut tertekuk, tangan di samping kepala.', 'Angkat bahu beberapa senti dengan perut, bukan leher.', 'Turunkan perlahan; dagu tidak menempel dada.'],
    'lying-leg-raise': ['Berbaring, tangan di samping badan, kaki lurus.', 'Angkat kedua kaki sampai tegak lurus tanpa mengangkat pinggang.', 'Turunkan lambat; tekuk lutut bila punggung melengkung.'],
    'russian-twist': ['Duduk, lutut tertekuk, badan sedikit miring ke belakang.', 'Putar badan ke satu sisi, sentuh lantai, lalu ke sisi lain.', 'Kaki tetap stabil; gerakan dari perut, bukan tangan.'],
    'inchworm': ['Berdiri, bungkuk dan letakkan tangan di lantai.', 'Jalan tangan ke depan sampai posisi plank, tahan 1 detik.', 'Jalan tangan kembali dan berdiri; lutut boleh sedikit tertekuk.'],
    'bear-crawl': ['Posisi merangkak, lutut melayang beberapa senti dari lantai.', 'Jalan dengan tangan dan kaki berlawanan, punggung datar.', 'Jaga pinggul rendah; berhenti bila pergelangan nyeri.'],
    'split-squat': ['Satu kaki di depan, satu di belakang, posisi seperti lunge statis.', 'Turunkan lutut belakang ke lantai, badan tegak.', 'Dorong naik dengan kaki depan; ganti sisi.'],
    'pistol-squat': ['Berdiri satu kaki, kaki lain lurus ke depan.', 'Squat perlahan sampai mendekati lantai sambil menjaga lutut searah ujung kaki.', 'Dorong naik; gunakan kursi sebagai target atau pegangan.'],
    'glute-bridge-march': ['Berbaring, lutut tertekuk, angkat pinggul jadi jembatan.', 'Angkat satu kaki beberapa senti, tahan 2 detik.', 'Turunkan dan ganti kaki; pinggul tetap tinggi.'],
    'high-knee': ['Berdiri tegak, jalan di tempat dengan lutut setinggi pinggul.', 'Ayunkan lengan berlawanan, napas teratur.', 'Lanjutkan 30 detik; hentikan bila mulai menghentak keras.'],
    'jumping-jack': ['Berdiri, lompat sambil membuka kaki dan mengangkat lengan.', 'Kembali ke posisi awal dengan lompatan kecil.', 'Mendarat empuk; kalau lutut sensitif, ganti dengan langkah samping.'],
    'wall-sit': ['Sandarkan punggung di dinding, lutut tertekuk ±90 derajat.', 'Tahan posisi dengan berat di tumit.', 'Tahan 30 detik, lalu berdiri perlahan.'],
    'reverse-lunge': ['Berdiri menghadap kursi, pegang sandaran bila perlu.', 'Langkah satu kaki ke belakang, turunkan lutut mendekati lantai.', 'Dorong kembali dengan kaki depan; ganti sisi.'],
    'step-up': ['Siapkan bangku rendah yang stabil di depan.', 'Naik dengan satu kaki, dorong tumit, berdiri tegak di atas.', 'Turun perlahan dengan kaki yang sama; ganti sisi.'],
    'db-fly': ['Berbaring, dumbbell di atas dada, siku sedikit tertekuk.', 'Buka lengan ke samping sampai terasa regang di dada.', 'Rapatkan kembali perlahan; jangan turun terlalu dalam.'],
    'band-pallof': ['Ikat band setinggi dada, berdiri menyamping ke arah ikatan.', 'Pegang band di dada dan dorong lurus ke depan.', 'Tahan, jangan berputar; kembali dan ulangi.'],
    'hanging-leg-raise': ['Gantung di bar, badan stabil.', 'Angkat kedua kaki lurus sampai sejajar pinggul.', 'Turunkan perlahan tanpa mengayun; mulai dari lutut tertekuk.'],
    'jalan-cepat': ['Pakai sepatu nyaman dan jalan di area aman.', 'Jalan cepat 10 menit, ayun lengan, napas masih bisa bicara.', 'Turunkan tempo 1 menit terakhir sebelum berhenti.'],
    'bird-dog': ['Posisi merangkak, tangan di bawah bahu, lutut di bawah pinggul.', 'Luruskan tangan kanan dan kaki kiri sampai sejajar badan.', 'Tahan 2 detik, kembali, ganti sisi.'],
    'lunge-mundur': ['Berdiri tegak, pegang kursi bila perlu.', 'Langkah satu kaki ke belakang, turunkan lutut mendekati lantai.', 'Dorong kembali ke posisi awal; ganti kaki.'],
    'shoulder-tap': ['Plank pada lutut atau kaki penuh, badan lurus.', 'Angkat satu tangan menyentuh bahu seberang.', 'Turunkan, ganti tangan; pinggul jangan bergoyang.']
  };

  const RICH = {};
  (window.GD_MOVEMENTS || []).forEach((m) => { RICH[m.slug] = m; });

  /* Detail per gerakan: d=deskripsi singkat, o=otot yang bekerja,
     m=kesalahan umum + cara memperbaikinya, t=tips aman/pemanasan.
     Hanya dipakai kalau data.js tidak punya versi lengkap. */
  const EXTRA = {
    'plank-lutut': {
      d: 'Variasi plank dari lutut: bertumpu pada lutut, tangan, dan lengan bawah, badan lurus dari kepala ke lutut. Pintu masuk sebelum plank penuh karena beban pada pinggang jauh lebih kecil.',
      o: ['Rectus abdominis', 'Oblique', 'Erector spinae', 'Bahu depan'],
      m: ['Pinggang melengkung ke bawah — tarik tulang rusuk ke bawah dan kencangkan bokong.', 'Bokong naik seperti tenda — turunkan sampai badan membentuk satu garis.', 'Menahan napas — napas pendek dan teratur lewat hidung.'],
      t: ['Gelar matras anti-slip, siku tepat di bawah bahu.', 'Mulai 3 × 15 detik, tambah 5 detik tiap minggu.', 'Kalau pergelangan nyeri, ganti bertumpu pada kepalan tangan.']
    },
    'jalan-cepat': {
      d: 'Jalan cepat 10 menit: langkah lebih panjang dan tempo lebih tinggi dari jalan biasa, tapi masih bisa berbicara. Latihan kardio paling aman untuk memulai rutinitas.',
      o: ['Otot kaki', 'Bokong', 'Core', 'Jantung & paru'],
      m: ['Melangkah terlalu pendek sehingga tempo tidak naik — dorong dari tumit dan luruskan kaki belakang.', 'Badan membungkuk — tegakkan dada, pandangan 5 meter ke depan.', 'Mulai langsung kencang — 2 menit pertama tetap santai.'],
      t: ['Pakai sepatu bersol empuk dan rute rata tanpa lubang.', 'Naikkan tempo bertahap, bukan mendadak di menit pertama.', 'Minum sebelum dan sesudah, bukan saat napas tersengal.']
    },
    'push-up': {
      d: 'Push-up standar: tubuh lurus bertumpu pada telapak tangan dan ujung kaki, turun sampai dada hampir menyentuh lantai lalu dorong kembali. Gerakan dasar untuk kekuatan dorong.',
      o: ['Pectoralis mayor', 'Trisep', 'Bahu depan', 'Core'],
      m: ['Pinggang melengkung atau bokong naik — kencangkan perut dan bokong sepanjang rep.', 'Siku melebar 90 derajat — rapatkan siku ±45 derajat dari badan.', 'Turun hanya 10 cm — dada turun sampai segenggam dari lantai.'],
      t: ['Pemanasan pergelangan tangan: putar dan tekan lembut 30 detik.', 'Kalau dada belum kuat, turunkan tangan ke bangku dulu.', 'Berhenti sebelum teknik rusak, bukan setelahnya.']
    },
    'incline-push-up': {
      d: 'Push-up dengan tangan di permukaan lebih tinggi (meja atau bangku), sehingga beban tubuh lebih ringan. Cara terbaik membangun kekuatan sebelum push-up lantai.',
      o: ['Pectoralis mayor (bagian bawah)', 'Trisep', 'Bahu depan'],
      m: ['Pinggul turun sehingga badan bengkok — jaga garis lurus dari kepala ke tumit.', 'Permukaan tidak stabil bergeser — pakai meja kokoh yang tidak beroda.', 'Kepala menunduk — pandangan sedikit ke depan, leher netral.'],
      t: ['Makin rendah permukaan, makin berat; turunkan bertahap.', 'Pegang tepi meja, bukan bagian yang mudah goyah.', 'Hentikan bila bahu terasa menusuk.']
    },
    'diamond-push-up': {
      d: 'Push-up dengan kedua tangan rapat membentuk segitiga di bawah dada. Beban pindah ke trisep dan dada bagian dalam, jadi lakukan hanya bila push-up standar sudah bersih.',
      o: ['Trisep', 'Pectoralis mayor', 'Bahu depan'],
      m: ['Tangan terlalu jauh ke depan — letakkan segitiga tepat di bawah dada.', 'Siku melebar keluar — biarkan siku bergerak dekat badan.', 'Pinggul melorot — kencangkan core, badan satu garis.'],
      t: ['Pemanasan siku dan pergelangan 1 menit sebelum mulai.', 'Mulai 2 set × 5 rep; turunkan tangan ke bangku bila nyeri siku.', 'Jangan lanjut bila siku berbunyi nyeri, bukan sekadar bunyi gesek.']
    },
    'pike-push-up': {
      d: 'Dari posisi V terbalik (pinggul tinggi, tangan dan kaki di lantai), tekuk siku dan turunkan kepala ke arah lantai. Latihan dorong vertikal untuk bahu dengan beban tubuh.',
      o: ['Deltoid depan', 'Trisep', 'Trapezius atas', 'Core'],
      m: ['Kepala turun lurus ke lantai — arahkan ubun-ubun ke depan, bukan ke bawah.', 'Pinggul turun sehingga jadi push-up biasa — pertahankan pinggul tinggi.', 'Tumit dipaksa menempel — biarkan tumit terangkat.'],
      t: ['Regangkan betis dan hamstring sebelum mulai.', 'Mulai dari pike hold 20 detik sebelum menambah repetisi.', 'Berhenti bila leher atau bahu terasa nyeri.']
    },
    'plank': {
      d: 'Plank penuh: bertumpu pada lengan bawah dan ujung kaki, badan lurus sejajar lantai. Menahan posisi statis untuk melatih kemampuan core menstabilkan tulang belakang.',
      o: ['Rectus abdominis', 'Oblique', 'Transverse abdominis', 'Gluteus', 'Bahu'],
      m: ['Pinggang melengkung — putar panggul ke belakang dan kencangkan perut.', 'Bokong terlalu tinggi — turunkan sampai badan rata.', 'Menahan napas — hitung napas, bukan detik.'],
      t: ['Siku tepat di bawah bahu, lengan bawah menempel lantai.', 'Berhenti saat teknik mulai goyah; tambah waktu, bukan jumlah set.', 'Pakai matras bila siku terasa sakit di lantai keras.']
    },
    'side-plank': {
      d: 'Plank menyamping bertumpu pada satu siku dan sisi kaki, pinggul terangkat sehingga badan lurus. Melatih oblique dan stabilitas pinggul kiri-kanan.',
      o: ['Oblique eksternal', 'Quadratus lumborum', 'Gluteus medius', 'Bahu'],
      m: ['Pinggul jatuh ke belakang — dorong pinggul ke atas sampai badan lurus.', 'Bahu menempel telinga — turunkan bahu menjauh dari telinga.', 'Kaki menumpuk tidak sejajar — susun kaki bertumpuk rapi.'],
      t: ['Mulai versi lutut tertekuk bila pinggul belum kuat.', 'Lakukan durasi sama di kedua sisi agar seimbang.', 'Hentikan bila bahu bawah terasa nyeri menusuk.']
    },
    'jump-squat': {
      d: 'Squat lalu melompat ke atas dengan kedua kaki, mendarat dengan lutut tertekuk empuk, langsung masuk squat berikutnya. Latihan daya ledak kaki dengan beban tubuh.',
      o: ['Quadriceps', 'Gluteus maximus', 'Hamstring', 'Betis'],
      m: ['Mendarat dengan lutut kaku — tekuk lutut dan pinggul saat mendarat.', 'Lutut masuk ke dalam saat mendarat — dorong lutut searah ujung kaki.', 'Melompat di lantai keras tanpa alas — pakai matras atau rumput.'],
      t: ['Pemanasan 5 menit dan 10 squat lambat sebelum melompat.', 'Volume kecil: 3 × 6–8 rep, jeda penuh 60 detik.', 'Berhenti bila lutut atau pergelangan terasa nyeri.']
    },
    'burpees': {
      d: 'Rangkaian squat–plank–push-up–lompat dalam satu tarikan napas. Latihan seluruh tubuh yang menaikkan detak jantung cepat, jadi tempatkan di akhir sesi.',
      o: ['Seluruh tubuh', 'Kaki', 'Dada', 'Core', 'Jantung & paru'],
      m: ['Punggung membulat saat turun ke plank — taruh tangan dulu, baru kaki ke belakang.', 'Mendarat dengan kaki kaku — tekuk lutut saat mendarat.', 'Napas ditahan sepanjang rep — hembuskan saat melompat.'],
      t: ['Pemanasan menyeluruh: pergelangan, bahu, pinggul.', 'Mulai versi tanpa push-up dan tanpa lompat.', 'Hentikan bila pusing atau napas tidak pulih dalam 60 detik.']
    },
    'superman': {
      d: 'Tengkurap dengan lengan lurus ke depan, angkat dada, lengan, dan kaki bersamaan beberapa senti dari lantai. Melatih otot punggung belakang yang jarang terpakai saat duduk.',
      o: ['Erector spinae', 'Gluteus maximus', 'Hamstring', 'Bahu belakang'],
      m: ['Leher mendongak — pandangan tetap ke lantai, dagu sedikit ditarik.', 'Mengangkat terlalu tinggi sampai pinggang nyeri — angkat 2–5 cm saja.', 'Menahan napas — napas biasa selama tahan 2 detik.'],
      t: ['Gelar matras tipis; lantai keras bisa menekan pinggul.', 'Mulai 8 rep dengan tahan 2 detik, bukan 20 rep cepat.', 'Berhenti bila pinggang terasa nyeri tajam.']
    },
    'reverse-snow-angel': {
      d: 'Tengkurap, angkat lengan sedikit lalu geser dari samping ke atas seperti membuat malaikat salju, tanpa mengangkat dada tinggi. Latihan punggung atas dan kontrol bahu.',
      o: ['Romboid', 'Trapezius tengah', 'Deltoid belakang', 'Erector spinae'],
      m: ['Dada diangkat tinggi sehingga jadi ekstensi pinggang — biarkan dada tetap rendah.', 'Gerakan terlalu cepat — geser lambat 3 detik per arah.', 'Bahu naik ke telinga — jaga bahu turun menjauh dari telinga.'],
      t: ['Lakukan di lantai rata dengan matras.', 'Mulai 8 rep lambat, tanpa beban tambahan.', 'Hentikan bila bahu terasa terjepit.']
    },
    'norse-ct': {
      d: 'Berlutut dengan tumit dikunci, jatuhkan badan ke depan perlahan dan tahan dengan paha belakang, lalu kembali dengan dorongan tangan. Latihan eksentrik hamstring yang kuat—dan mudah berlebihan.',
      o: ['Hamstring', 'Gluteus maximus', 'Core', 'Betis'],
      m: ['Jatuh terlalu cepat — turun 3–4 detik, jangan jatuh bebas.', 'Pinggul menekuk sehingga jadi hip hinge — jaga badan lurus dari lutut ke kepala.', 'Tanpa pengaman kaki — minta bantuan menahan pergelangan atau kunci kaki di bawah sofa.'],
      t: ['Wajib pemanasan hamstring 5 menit dan 10 glute bridge.', 'Mulai 2 set × 3 rep dengan jangkauan pendek.', 'Hentikan pada nyeri di belakang lutut atau hamstring.']
    },
    'calf-raise': {
      d: 'Berdiri lalu angkat tumit setinggi mungkin, tahan sebentar, turunkan perlahan. Bisa tanpa alat atau dengan dumbbell; melatih betis yang menopang setiap langkah.',
      o: ['Gastrocnemius', 'Soleus', 'Otot kaki'],
      m: ['Mengayun naik-turun cepat — naik 1 detik, tahan 1 detik, turun 2 detik.', 'Pergelangan menggulung ke luar — jaga kaki lurus ke depan.', 'Jangkauan pendek — angkat tumit sampai benar-benar di ujung jari.'],
      t: ['Pegang dinding atau kursi untuk keseimbangan.', 'Bisa dilakukan sambil sikat gigi sebagai latihan harian ringan.', 'Hentikan bila tendon Achilles terasa nyeri.']
    },
    'heel-tap-plank': {
      d: 'Plank dengan satu tumit digeser menyentuh lantai lalu kembali, bergantian sisi. Melatih core menahan putaran saat salah satu kaki bergerak.',
      o: ['Oblique', 'Rectus abdominis', 'Transverse abdominis', 'Bahu'],
      m: ['Pinggul bergoyang mengikuti kaki — kencangkan perut, jaga pinggul diam.', 'Kaki menyentuh lantai dengan hentakan — sentuh lembut.', 'Bahu turun — dorong lantai menjauh.'],
      t: ['Mulai dari versi lutut tertekuk.', 'Lakukan 10–14 tap per sesi, lebih lambat lebih baik.', 'Hentikan bila pinggang terasa nyeri.']
    },
    'hollow-hold': {
      d: 'Berbaring, angkat bahu dan kaki beberapa senti dengan punggung bawah tetap menempel lantai, lengan lurus. Posisi dasar banyak gerakan senam untuk melatih core depan.',
      o: ['Rectus abdominis', 'Transverse abdominis', 'Hip flexor', 'Core dalam'],
      m: ['Punggung bawah melengkung (celah besar) — tekuk lutut atau angkat kaki lebih tinggi.', 'Leher tegang — topang kepala dengan tangan, bukan menarik leher.', 'Menahan napas — napas pendek teratur.'],
      t: ['Uji dulu: punggung bawah harus menempel; kalau tidak, tekuk lutut.', 'Mulai 3 × 15 detik.', 'Berhenti bila punggung bawah nyeri.']
    },
    'db-bench-press': {
      d: 'Berbaring di bangku dengan dumbbell di samping dada, dorong ke atas sampai lengan lurus, turunkan terkontrol sampai siku ±90 derajat. Latihan dorong utama untuk dada.',
      o: ['Pectoralis mayor', 'Trisep', 'Bahu depan'],
      m: ['Siku melebar 90 derajat — rapatkan ±45 derajat dari badan.', 'Menurunkan terlalu dalam sampai bahu terasa terjepit — berhenti saat siku sejajar bangku.', 'Punggung melengkung berlebihan — pertahankan sedikit lengkung alami, kaki tetap di lantai.'],
      t: ['Gunakan dumbbell ringan dulu untuk belajar jalur gerak.', 'Minta bantuan menyerahkan dumbbell berat; jangan lempar dari lantai.', 'Hentikan bila bahu terasa nyeri menusuk.']
    },
    'db-row': {
      d: 'Topang satu tangan di bangku, punggung netral, tarik dumbbell ke arah pinggang dengan siku dekat badan. Latihan tarik satu sisi untuk punggung.',
      o: ['Latissimus dorsi', 'Romboid', 'Trapezius tengah', 'Bisep'],
      m: ['Badan ikut berputar saat menarik — kunci pinggul diam, tarik dengan siku.', 'Mengayun beban dengan momentum — turunkan beban dan tarik 1 detik.', 'Punggung membulat — tarik dada ke atas, pandangan ke lantai 1 meter depan.'],
      t: ['Pilih beban yang bisa ditarik 10 rep tanpa mengayun.', 'Tempelkan tangan penopang di bangku stabil.', 'Hentikan bila punggung bawah terasa nyeri.']
    },
    'db-shoulder-press': {
      d: 'Duduk atau berdiri dengan dumbbell setinggi bahu, dorong ke atas sampai lengan hampir lurus, turunkan perlahan. Latihan dorong vertikal untuk bahu.',
      o: ['Deltoid', 'Trisep', 'Trapezius atas', 'Core'],
      m: ['Punggung melengkung ke belakang — kencangkan perut dan bokong.', 'Beban dibenturkan di atas — berhenti sebelum siku terkunci keras.', 'Siku melebar jauh ke samping — jaga siku di bawah pergelangan.'],
      t: ['Duduk dengan punggung bersandar lebih aman untuk pemula.', 'Bahu dipanaskan dengan band pull-apart 2 × 15.', 'Hentikan bila bahu berbunyi nyeri.']
    },
    'db-lateral-raise': {
      d: 'Berdiri dengan dumbbell ringan di samping badan, angkat lengan ke samping sampai setinggi bahu dengan siku sedikit tertekuk. Isolasi bahu sisi luar.',
      o: ['Deltoid lateral', 'Trapezius atas', 'Supraspinatus'],
      m: ['Mengayun dengan badan — turunkan beban sampai bisa diangkat tanpa goyang.', 'Mengangkat melewati bahu — berhenti setinggi bahu.', 'Bahu naik ke telinga — jaga bahu turun.'],
      t: ['Beban ringan 2–4 kg sudah cukup; teknik dulu.', 'Lakukan lambat: naik 2 detik, turun 3 detik.', 'Hentikan bila ada nyeri di bahu depan.']
    },
    'db-curl': {
      d: 'Berdiri tegak, tekuk siku mengangkat dumbbell ke arah bahu tanpa mengayun badan, turunkan perlahan. Latihan dasar bisep.',
      o: ['Bisep brachii', 'Brachialis', 'Lengan bawah'],
      m: ['Mengayun badan ke belakang — kunci badan tegak, siku menempel badan.', 'Siku maju ke depan — jaga siku di tempat.', 'Turun terlalu cepat — 2–3 detik turun.'],
      t: ['Mulai beban yang bisa 12 rep bersih.', 'Pergelangan tetap netral, jangan menekuk.', 'Hentikan bila siku terasa nyeri.']
    },
    'db-hammer-curl': {
      d: 'Curl dengan telapak tangan saling berhadapan (grip netral), siku menempel badan. Melatih lengan bawah dan brachialis tanpa menekan pergelangan.',
      o: ['Brachialis', 'Bisep brachii', 'Lengan bawah'],
      m: ['Memutar pergelangan — pertahankan grip netral sepanjang gerakan.', 'Menggunakan momentum — gerakkan hanya siku.', 'Bahu ikut terangkat — rilekskan bahu.'],
      t: ['Grip netral lebih nyaman bila pergelangan sensitif.', 'Lakukan bergantian lengan agar fokus.', 'Hentikan bila siku nyeri.']
    },
    'db-triceps-kickback': {
      d: 'Bungkuk ringan dengan lengan atas sejajar badan, luruskan siku ke belakang sampai trisep berkontraksi, kembali perlahan. Isolasi trisep dengan beban ringan.',
      o: ['Trisep (ketiga kepala)', 'Bahu belakang'],
      m: ['Lengan atas ikut bergerak — kunci lengan atas menempel badan.', 'Beban terlalu berat sampai mengayun — turunkan 50%.', 'Punggung membulat — tarik dada ke atas, sedikit tekuk lutut.'],
      t: ['Pakai beban ringan 2–5 kg; gerakan kecil memang begitu.', 'Tahan 1 detik di posisi lurus.', 'Hentikan bila siku nyeri.']
    },
    'db-goblet-squat': {
      d: 'Pegang satu dumbbell di depan dada dengan dua tangan, squat sampai paha mendekati sejajar lantai, dorong dengan tumit untuk berdiri. Squat paling mudah dipelajari dengan beban.',
      o: ['Quadriceps', 'Gluteus maximus', 'Core', 'Punggung atas'],
      m: ['Beban menjauh dari dada — tempel dumbbell di depan dada sepanjang rep.', 'Tumit terangkat — kecilkan kedalaman atau regangkan betis dulu.', 'Lutut masuk ke dalam — dorong searah ujung kaki.'],
      t: ['Mulai 8–12 kg atau beban yang bisa dikontrol 12 rep.', 'Pemanasan 10 bodyweight squat dulu.', 'Berhenti bila lutut nyeri.']
    },
    'db-rdl': {
      d: 'Berdiri dengan dumbbell di depan paha, dorong pinggul ke belakang sambil menurunkan beban sepanjang kaki, berhenti saat paha belakang terasa tertarik. Latihan hamstring dan pinggul.',
      o: ['Hamstring', 'Gluteus maximus', 'Erector spinae', 'Core'],
      m: ['Menekuk lutut seperti squat — lutut hanya sedikit tertekuk dan tetap.', 'Punggung membulat — tarik dada ke atas, punggung netral sepanjang turun.', 'Menurunkan terlalu dalam sampai pinggang melengkung — berhenti saat hamstring tertarik.'],
      t: ['Latih pola hip hinge dengan tongkat menyentuh punggung dulu.', 'Mulai beban ringan; fokus jangkauan dan kontrol.', 'Hentikan bila punggung bawah nyeri.']
    },
    'db-lunge': {
      d: 'Berdiri dengan dumbbell di samping badan, langkah ke belakang dan turunkan lutut belakang mendekati lantai, lalu dorong kembali. Latihan kaki satu sisi plus keseimbangan.',
      o: ['Quadriceps', 'Gluteus maximus', 'Hamstring', 'Core'],
      m: ['Langkah terlalu pendek — lutut depan menembus jauh melewati ujung kaki.', 'Badan miring — tetap tegak, berat di tengah kaki depan.', 'Lutut belakang menghantam lantai — berhenti 2–3 cm di atas lantai.'],
      t: ['Pegang kursi bila keseimbangan belum stabil.', 'Mulai tanpa beban, lalu tambah dumbbell ringan.', 'Hentikan bila lutut nyeri.']
    },
    'db-shrug': {
      d: 'Berdiri dengan dumbbell di samping badan, angkat bahu ke arah telinga tanpa menekuk siku, tahan 1 detik lalu turunkan. Latihan trapezius atas.',
      o: ['Trapezius atas', 'Levator scapulae'],
      m: ['Memutar bahu — angkat lurus ke atas, bukan berputar.', 'Menekuk siku jadi curl — siku tetap lurus.', 'Beban terlalu berat sampai badan membungkuk — turunkan.'],
      t: ['Gerakan pendek 2–3 cm sudah benar.', 'Tahan 1–2 detik di atas.', 'Hentikan bila leher nyeri.']
    },
    'db-crunch-weighted': {
      d: 'Berbaring dengan dumbbell ringan di dada, angkat bahu dari lantai dengan perut, turunkan perlahan. Versi beban dari crunch untuk menambah tahanan.',
      o: ['Rectus abdominis', 'Oblique', 'Core dalam'],
      m: ['Menarik leher dengan tangan — topang kepala, gerakkan dari perut.', 'Duduk penuh setiap rep — angkat bahu saja beberapa senti.', 'Beban di leher — tempelkan dumbbell di dada.'],
      t: ['Mulai dumbbell 2–4 kg.', 'Buang napas saat naik, tarik napas saat turun.', 'Hentikan bila leher atau punggung nyeri.']
    },
    'bb-bench-press': {
      d: 'Berbaring di bangku, grip barbell sedikit lebih lebar dari bahu, turunkan ke dada dengan siku ±45 derajat, dorong kembali. Latihan dorong utama—wajib pakai pengaman.',
      o: ['Pectoralis mayor', 'Trisep', 'Bahu depan'],
      m: ['Tanpa spotter atau rak pengaman — selalu pakai salah satunya.', 'Siku melebar 90 derajat — rapatkan ke ±45 derajat.', 'Memantulkan barbell di dada — sentuh ringan lalu dorong.'],
      t: ['Pemanasan dengan bar kosong 1–2 set.', 'Kunci ibu jari mengelilingi bar (grip tertutup).', 'Hentikan bila bahu nyeri; jangan lanjut tanpa pengaman.']
    },
    'bb-deadlift': {
      d: 'Berdiri dengan barbell di atas tengah kaki, punggung netral, dorong lantai dengan kaki dan angkat bar dekat tulang kering, berdiri tegak lalu turunkan dengan pola sama. Gerakan seluruh tubuh paling teknis di daftar ini.',
      o: ['Hamstring', 'Gluteus maximus', 'Erector spinae', 'Trapezius', 'Core'],
      m: ['Punggung membulat — berhenti, turunkan beban, reset.', 'Bar menjauh dari badan — jaga bar menyentuh kaki.', 'Menarik dengan punggung, bukan kaki — dorong lantai dulu.'],
      t: ['Mulai dengan bar kosong atau tongkat untuk belajar pola.', 'Video dari samping untuk cek punggung netral.', 'Berhenti total bila punggung terasa nyeri.']
    },

    'bb-squat': {
      d: 'Barbell di punggung atas, kaki selebar bahu, squat dengan pinggul mundur dan lutut searah ujung kaki, lalu dorong naik. Raja gerakan kaki—tapi paling butuh pengaman.',
      o: ['Quadriceps', 'Gluteus maximus', 'Adduktor', 'Erector spinae', 'Core'],
      m: ['Lutut masuk ke dalam — dorong keluar searah ujung kaki sepanjang rep.', 'Punggung membulat di bawah — turunkan beban, pakai rak pengaman setinggi pinggang.', 'Pinggul naik lebih cepat dari dada — angkat dada dan pinggul bersamaan.'],
      t: ['Selalu set rak pengaman sebelum mulai.', 'Pemanasan bar kosong 2 set × 10.', 'Hentikan bila lutut atau punggung nyeri.']
    },
    'bb-overhead-press': {
      d: 'Barbell di depan bahu, grip selebar bahu, dorong ke atas sampai lengan lurus, turunkan ke bahu dengan kontrol. Latihan dorong vertikal berdiri yang menuntut core kuat.',
      o: ['Deltoid', 'Trisep', 'Trapezius atas', 'Core', 'Gluteus'],
      m: ['Punggung melengkung ke belakang — kencangkan perut dan bokong, rusuk ke bawah.', 'Bar melewati depan wajah dengan siku jauh ke belakang — jaga bar dekat, siku di bawah bar.', 'Kepala tidak mundur saat bar lewat — geser kepala sedikit ke belakang lalu kembali.'],
      t: ['Mulai dengan bar kosong sampai jalur gerak bersih.', 'Berdiri dengan kaki selebar pinggul, bukan terlalu lebar.', 'Hentikan bila bahu atau pinggang nyeri.']
    },
    'bb-bentover-row': {
      d: 'Bungkuk dengan punggung netral, barbell menggantung di bawah bahu, tarik ke perut dengan siku dekat badan, turunkan perlahan. Latihan tarik massal untuk punggung.',
      o: ['Latissimus dorsi', 'Romboid', 'Trapezius tengah', 'Bisep', 'Erector spinae'],
      m: ['Punggung membulat — berhenti, turunkan beban, tarik dada ke atas.', 'Badan terangkat saat menarik — jaga sudut punggung tetap.', 'Bar ditarik ke dada — tarik ke arah pusar.'],
      t: ['Mulai dengan bar kosong untuk melatih pola.', 'Sudut punggung 45 derajat cukup; makin rendah makin berat untuk pinggang.', 'Hentikan bila punggung bawah nyeri.']
    },
    'bb-curl': {
      d: 'Berdiri dengan barbell di depan paha, tekuk siku mengangkat bar ke arah dada tanpa mengayun badan, turunkan perlahan. Latihan bisep dengan beban simetris.',
      o: ['Bisep brachii', 'Brachialis', 'Lengan bawah'],
      m: ['Mengayun pinggang — kunci badan tegak, siku di tempat.', 'Beban turun terlalu cepat — 3 detik turun.', 'Pergelangan menekuk ke belakang — jaga netral.'],
      t: ['Pilih beban yang bisa 10–12 rep tanpa ayunan.', 'Pakai bar EZ bila pergelangan sensitif.', 'Hentikan bila siku nyeri.']
    },
    'band-pull-apart': {
      d: 'Pegang band dengan dua tangan di depan dada, tarik ke samping sampai lengan terbuka lebar, kembali perlahan. Pemanasan dan penguat punggung atas favorit sebelum latihan beban.',
      o: ['Romboid', 'Trapezius tengah', 'Deltoid belakang'],
      m: ['Bahu naik ke telinga — jaga bahu turun.', 'Band terlalu pendek sampai dada membuka berlebihan — longgarkan pegangan.', 'Mengayun cepat — tarik 2 detik, tahan 1 detik.'],
      t: ['Cocok sebagai pemanasan 2 × 15 sebelum latihan beban.', 'Pilih band ringan; kualitas tarikan lebih penting.', 'Hentikan bila bahu nyeri.']
    },
    'band-face-pull': {
      d: 'Band diikat setinggi wajah, tarik ke arah wajah dengan siku tinggi dan terbuka, kembali perlahan. Memperbaiki postur bahu dan punggung atas.',
      o: ['Deltoid belakang', 'Romboid', 'Trapezius tengah', 'Rotator cuff'],
      m: ['Siku turun — jaga siku setinggi bahu.', 'Menarik dengan tangan saja — tarik dengan siku ke belakang.', 'Badan bersandar ke belakang — kencangkan perut, badan tegak.'],
      t: ['Pasang band kokoh setinggi mata.', 'Lakukan 2 × 15 lambat, cocok tiap hari ringan.', 'Hentikan bila bahu nyeri.']
    },
    'band-monster-walk': {
      d: 'Band di sekitar lutut atau pergelangan kaki, squat ringan, langkah ke samping dengan kaki tetap lebar. Menguatkan bokong samping yang menjaga lutut stabil.',
      o: ['Gluteus medius', 'Gluteus maximus', 'Quadriceps', 'Core'],
      m: ['Lutut masuk ke dalam — dorong keluar sepanjang langkah.', 'Badan tegak seperti biasa — pertahankan squat ringan.', 'Langkah terlalu panjang sampai band lepas — langkah kecil stabil.'],
      t: ['Mulai band ringan; 2 × 10 langkah per arah.', 'Jaga kaki tetap selebar bahu.', 'Hentikan bila lutut nyeri.']
    },
    'band-curl': {
      d: 'Injak band, pegang ujungnya, tekuk siku mengangkat tangan ke arah bahu, turunkan lambat dengan band tetap tegang. Alternatif curl tanpa beban.',
      o: ['Bisep brachii', 'Brachialis', 'Lengan bawah'],
      m: ['Band mengendur di bawah — jaga tegangan sepanjang rep.', 'Mengayun badan — kunci badan tegak.', 'Siku menjauh dari badan — tempelkan siku.'],
      t: ['Berdiri di tengah band agar tegangan seimbang.', 'Lakukan 12–15 rep lambat.', 'Hentikan bila siku nyeri.']
    },
    'band-pushdown': {
      d: 'Band diikat di atas kepala, luruskan siku ke bawah sampai lengan penuh, kembali perlahan dengan siku menempel badan. Latihan trisep tanpa beban.',
      o: ['Trisep', 'Lengan bawah'],
      m: ['Siku bergerak maju-mundur — kunci siku di sisi badan.', 'Badan membungkuk menekan band — berdiri tegak.', 'Band terlalu pendek — atur titik ikat agar ada ruang gerak.'],
      t: ['Ikat band di titik kokoh setinggi kepala.', 'Lakukan 12–15 rep dengan tahan 1 detik di bawah.', 'Hentikan bila siku nyeri.']
    },
    'band-row': {
      d: 'Band diikat setinggi dada, tarik ke arah dada dengan siku ke belakang, kembali perlahan tanpa membulatkan punggung. Latihan tarik untuk postur.',
      o: ['Latissimus dorsi', 'Romboid', 'Trapezius tengah', 'Bisep'],
      m: ['Punggung membulat — tegakkan dada, tarik tulang belikat.', 'Badan bersandar ke belakang — berdiri tegak, tarik dengan lengan.', 'Bahu naik — jaga bahu turun.'],
      t: ['Bisa dilakukan sambil duduk untuk fokus punggung.', '2–3 × 15 lambat.', 'Hentikan bila punggung nyeri.']
    },
    'pull-up': {
      d: 'Gantung di bar dengan grip lebih lebar dari bahu, tarik badan sampai dagu melewati bar dengan dada ke depan, turun perlahan sampai lengan hampir lurus. Ukuran kekuatan tarik sebenarnya.',
      o: ['Latissimus dorsi', 'Bisep', 'Romboid', 'Core', 'Lengan bawah'],
      m: ['Mengayun (kipping) untuk naik — turunkan ke band atau negatif saja.', 'Dagu mendongak mengejar bar — tarik dada ke arah bar.', 'Turun terlalu cepat — 2–3 detik turun.'],
      t: ['Mulai dari negatif pull-up 3 × 3 atau band bantuan.', 'Pemanasan bahu dan grip sebelum menggantung.', 'Hentikan bila siku atau bahu nyeri.']
    },
    'chin-up': {
      d: 'Gantung di bar dengan telapak menghadap badan, tarik sampai dagu melewati bar, turun terkontrol tanpa mengayun. Versi pull-up yang lebih ramah bisep.',
      o: ['Bisep', 'Latissimus dorsi', 'Romboid', 'Core'],
      m: ['Mengayun badan — kencangkan core, gerakkan lambat.', 'Hanya setengah jangkauan — turun sampai lengan hampir lurus.', 'Bahu naik ke telinga di posisi bawah — gantung aktif dengan bahu turun.'],
      t: ['Mulai dengan band bantuan atau negatif.', 'Grip selebar bahu, bukan terlalu rapat.', 'Hentikan bila siku nyeri.']
    },
    'australian-pullup': {
      d: 'Berbaring di bawah bar rendah (atau meja kokoh), pegang bar, tarik dada ke arah bar dengan badan lurus, turun perlahan. Langkah menuju pull-up pertama.',
      o: ['Latissimus dorsi', 'Romboid', 'Bisep', 'Core'],
      m: ['Pinggul turun sehingga badan bengkok — jaga garis lurus dari kepala ke tumit.', 'Bar terlalu tinggi sehingga beban terlalu ringan — pilih bar setinggi pinggang.', 'Menarik dengan leher — tarik dada ke bar.'],
      t: ['Naikkan kaki ke bangku untuk versi lebih sulit.', '3 × 8–12 rep terkontrol.', 'Pastikan bar atau meja benar-benar kokoh.']
    },
    'hanging-knee-raise': {
      d: 'Gantung di bar dengan badan stabil, angkat lutut ke arah dada tanpa mengayun, turunkan perlahan. Latihan perut bawah dengan traksi ringan untuk punggung.',
      o: ['Rectus abdominis (bawah)', 'Hip flexor', 'Oblique', 'Lengan bawah'],
      m: ['Mengayun seperti pendulum — hentikan ayunan, mulai dari diam.', 'Hanya mengangkat kaki sedikit — angkat lutut sampai setinggi pinggul minimal.', 'Bahu naik ke telinga — gantung aktif, bahu turun.'],
      t: ['Mulai dari hanging knee tuck 3 × 5.', 'Gunakan grip kuat; kalau tangan lelah, pakai strap.', 'Hentikan bila bahu atau punggung nyeri.']
    },
    'crunch-dasar': {
      d: 'Berbaring dengan lutut tertekuk, angkat bahu beberapa senti dari lantai dengan perut, turunkan perlahan. Gerakan core paling dasar.',
      o: ['Rectus abdominis', 'Oblique'],
      m: ['Menarik kepala dengan tangan — letakkan tangan di samping kepala, bukan menarik.', 'Duduk penuh setiap rep — angkat bahu saja.', 'Kaki dilempar — kaki tetap di lantai.'],
      t: ['Lakukan di matras; lantai keras bikin punggung tidak nyaman.', 'Buang napas saat naik.', 'Hentikan bila leher nyeri.']
    },
    'lying-leg-raise': {
      d: 'Berbaring dengan tangan di samping badan, angkat kedua kaki sampai tegak lalu turunkan lambat tanpa mengangkat pinggang. Latihan perut bawah.',
      o: ['Rectus abdominis (bawah)', 'Hip flexor', 'Oblique'],
      m: ['Pinggang melengkung dan terangkat — tekuk lutut atau batasi ketinggian.', 'Menurunkan kaki terlalu cepat — 3 detik turun.', 'Mengayun kaki untuk naik — gerakan dari perut.'],
      t: ['Mulai dengan lutut tertekuk 90 derajat.', 'Tangan boleh di bawah bokong untuk menopang pinggang.', 'Hentikan bila pinggang nyeri.']
    },
    'russian-twist': {
      d: 'Duduk dengan lutut tertekuk dan badan sedikit miring ke belakang, putar badan menyentuh lantai di satu sisi lalu sisi lain. Melatih oblique dengan rotasi.',
      o: ['Oblique', 'Rectus abdominis', 'Core dalam'],
      m: ['Hanya menggerakkan tangan — putar dari tulang rusuk, bukan lengan.', 'Punggung membulat — tegakkan dada, panjang tulang belakang.', 'Terlalu cepat sampai pinggang terasa aneh — perlambat.'],
      t: ['Mulai tanpa beban, kaki tetap di lantai.', 'Lakukan 10 sentuhan per sisi, lambat.', 'Hentikan bila pinggang nyeri.']
    },
    'inchworm': {
      d: 'Berdiri, bungkuk letakkan tangan di lantai, jalan tangan ke depan sampai plank, tahan 1 detik, lalu jalan tangan kembali dan berdiri. Pemanasan seluruh tubuh dan core.',
      o: ['Bahu', 'Core', 'Hamstring', 'Betis'],
      m: ['Lutut dikunci kaku — tekuk sedikit lutut agar tangan sampai lantai.', 'Pinggul melorot di posisi plank — kencangkan perut.', 'Berdiri dengan punggung membulat — gulung tulang belakang perlahan.'],
      t: ['Cocok sebagai pemanasan 6–8 rep.', 'Gerakkan tangan bergantian, bukan melompat.', 'Hentikan bila pergelangan nyeri.']
    },
    'bear-crawl': {
      d: 'Posisi merangkak dengan lutut melayang beberapa senti dari lantai, jalan dengan tangan dan kaki berlawanan sambil menjaga punggung datar. Latihan core dan koordinasi.',
      o: ['Core', 'Bahu', 'Quadriceps', 'Punggung'],
      m: ['Pinggul naik seperti downward dog — turunkan sampai punggung datar.', 'Lutut menyentuh lantai — angkat konsisten.', 'Langkah terlalu cepat sampai punggung bergoyang — perlambat.'],
      t: ['Mulai 3 × 20 detik, ruang 2 meter.', 'Lakukan di permukaan tidak licin.', 'Hentikan bila pergelangan nyeri.']
    },
    'split-squat': {
      d: 'Posisi kaki terbelah seperti lunge statis, turunkan lutut belakang ke lantai, dorong naik dengan kaki depan. Latihan kaki satu sisi tanpa berpindah tempat.',
      o: ['Quadriceps', 'Gluteus maximus', 'Hamstring', 'Core'],
      m: ['Lutut depan menembus jauh melewati ujung kaki — atur jarak kaki lebih lebar.', 'Badan miring — tetap tegak, berat di tengah kaki depan.', 'Lutut belakang menghantam lantai — berhenti 2 cm di atas lantai.'],
      t: ['Pegang kursi untuk keseimbangan dulu.', 'Selesaikan semua rep satu sisi, lalu ganti.', 'Hentikan bila lutut nyeri.']
    },
    'pistol-squat': {
      d: 'Berdiri satu kaki dengan kaki lain lurus ke depan, squat perlahan sampai mendekati lantai dengan lutut searah ujung kaki, lalu dorong naik. Kekuatan kaki satu sisi tingkat lanjut.',
      o: ['Quadriceps', 'Gluteus maximus', 'Core', 'Pergelangan & betis'],
      m: ['Pinggul dan tumit terangkat — pakai target kursi dan turunkan bertahap.', 'Lutut masuk ke dalam — dorong keluar dari lutut ke ujung kaki.', 'Jatuh di bagian bawah — kendalikan turun 3 detik.'],
      t: ['Latih dari box squat satu kaki setinggi kursi.', 'Pegang tiang pintu sebagai bantuan sementara.', 'Hentikan bila lutut nyeri.']
    },
    'glute-bridge-march': {
      d: 'Angkat pinggul jadi jembatan, lalu angkat satu kaki beberapa senti tanpa menurunkan pinggul, bergantian sisi. Menguatkan bokong dengan stabilisasi panggul.',
      o: ['Gluteus maximus', 'Hamstring', 'Core'],
      m: ['Pinggul turun saat kaki diangkat — tahan tinggi pinggul.', 'Punggung melengkung untuk mengangkat — dorong dengan tumit dan bokong.', 'Gerakan terlalu cepat — angkat lambat.'],
      t: ['Mulai tanpa beban, 2 × 10 per sisi.', 'Rapatkan tulang rusuk ke bawah agar pinggang tidak melengkung.', 'Hentikan bila pinggang nyeri.']
    },
    'high-knee': {
      d: 'Jalan atau jogging di tempat dengan lutut diangkat setinggi pinggul dan lengan diayun berlawanan. Pemanasan kardio cepat yang tidak butuh ruang.',
      o: ['Hip flexor', 'Quadriceps', 'Betis', 'Core'],
      m: ['Mendarat dengan hentakan keras — mendarat di ujung kaki dengan empuk.', 'Badan membungkuk ke belakang — tegakkan badan.', 'Lutut rendah — angkat ke setinggi pinggul.'],
      t: ['Pakai sepatu dengan bantalan.', 'Mulai 20 detik, tambah bertahap.', 'Hentikan bila lutut atau betis nyeri.']
    },
    'jumping-jack': {
      d: 'Berdiri, lompat membuka kaki dan mengangkat lengan, kembali ke posisi awal dengan lompatan kecil. Kardio sederhana untuk menaikkan detak jantung.',
      o: ['Seluruh tubuh', 'Betis', 'Bahu', 'Jantung & paru'],
      m: ['Mendarat kaku — tekuk lutut sedikit saat mendarat.', 'Lengan tidak terangkat penuh — angkat sampai atas kepala.', 'Lompat di lantai licin — pakai alas anti-slip.'],
      t: ['Ganti versi tanpa lompat bila lutut sensitif.', 'Mulai 30 detik, jeda 30 detik.', 'Hentikan bila pusing atau sesak.']
    },
    'wall-sit': {
      d: 'Sandarkan punggung di dinding, lutut tertekuk ±90 derajat, tahan posisi dengan berat di tumit. Isometrik kaki yang sederhana namun menguras.',
      o: ['Quadriceps', 'Gluteus maximus', 'Core'],
      m: ['Lutut melewati ujung kaki — atur posisi kaki lebih jauh dari dinding.', 'Pinggul terlalu tinggi sehingga tidak ada beban — turunkan sampai paha sejajar lantai.', 'Menahan napas — napas teratur.'],
      t: ['Mulai 3 × 20 detik.', 'Pastikan dinding bersih dan tidak licin.', 'Hentikan bila lutut nyeri.']
    },
    'reverse-lunge': {
      d: 'Berdiri menghadap kursi, pegang sandaran bila perlu, langkah satu kaki ke belakang dan turunkan lutut, lalu dorong kembali dengan kaki depan. Lebih ramah lutut dari lunge depan.',
      o: ['Quadriceps', 'Gluteus maximus', 'Hamstring', 'Core'],
      m: ['Langkah terlalu pendek — lutut depan menembus jauh ke depan.', 'Badan miring ke samping — tetap tegak.', 'Bergantung penuh pada kursi — kurangi bantuan bertahap.'],
      t: ['Pegang kursi sampai keseimbangan stabil.', 'Langkah ke belakang, bukan ke samping.', 'Hentikan bila lutut nyeri.']
    },
    'step-up': {
      d: 'Naik ke bangku rendah stabil dengan satu kaki, dorong tumit sampai berdiri tegak di atas, turun perlahan dengan kaki yang sama. Latihan kaki satu sisi yang praktis.',
      o: ['Quadriceps', 'Gluteus maximus', 'Hamstring', 'Betis'],
      m: ['Mendorong dengan kaki bawah — angkat badan murni dari kaki di atas bangku.', 'Bangku terlalu tinggi — pilih setinggi betis.', 'Turun dengan hentakan — turun lambat 2 detik.'],
      t: ['Pakai bangku stabil, bukan kursi beroda.', 'Mulai 2 × 8 per kaki tanpa beban.', 'Hentikan bila lutut nyeri.']
    },
    'db-fly': {
      d: 'Berbaring dengan dumbbell di atas dada dan siku sedikit tertekuk, buka lengan ke samping sampai terasa regang di dada, rapatkan kembali perlahan. Isolasi dada tanpa menekan siku.',
      o: ['Pectoralis mayor', 'Bahu depan'],
      m: ['Siku dikunci lurus — pertahankan tekukan ringan untuk melindungi siku.', 'Membuka terlalu dalam — berhenti saat lengan sejajar bangku.', 'Beban terlalu berat sampai jadi press — turunkan beban.'],
      t: ['Gunakan beban jauh lebih ringan dari press.', 'Fokus pada peregangan dan kontraksi, bukan angka.', 'Hentikan bila bahu nyeri.']
    },
    'band-pallof': {
      d: 'Band diikat setinggi dada, berdiri menyamping, pegang band di dada lalu dorong lurus ke depan dan tahan tanpa berputar. Latihan anti-rotasi core.',
      o: ['Oblique', 'Transverse abdominis', 'Core dalam', 'Gluteus'],
      m: ['Badan berputar mengikuti band — kencangkan perut, tahan posisi.', 'Berdiri terlalu dekat sehingga band kendor — atur jarak.', 'Kaki rapat — buka selebar bahu untuk stabil.'],
      t: ['Mulai 3 × 10 per sisi, tahan 2 detik di depan.', 'Lakukan lambat; ini gerakan menahan, bukan mengayun.', 'Hentikan bila pinggang nyeri.']
    },
    'hanging-leg-raise': {
      d: 'Gantung di bar, angkat kedua kaki lurus sampai sejajar pinggul, turunkan perlahan tanpa mengayun. Versi lanjutan dari hanging knee raise.',
      o: ['Rectus abdominis', 'Hip flexor', 'Oblique', 'Lengan bawah'],
      m: ['Mengayun untuk mengangkat kaki — mulai dari posisi diam.', 'Kaki hanya tertekuk separuh — luruskan sesuai kemampuan, bukan memaksa.', 'Bahu naik — gantung aktif dengan bahu turun.'],
      t: ['Kuasai hanging knee raise 3 × 10 dulu.', 'Mulai dari lutut tertekuk lalu luruskan bertahap.', 'Hentikan bila bahu atau punggung nyeri.']
    }
  };

  /* otot untuk gerakan yang datanya berasal dari data.js (belum punya daftar otot) */
  const MUSCLES = {
    'squat-dasar': ['Quadriceps', 'Gluteus maximus', 'Hamstring', 'Core'],
    'wall-push-up': ['Pectoralis mayor', 'Trisep', 'Bahu depan'],
    'glute-bridge': ['Gluteus maximus', 'Hamstring', 'Core'],
    'bird-dog': ['Erector spinae', 'Gluteus maximus', 'Core', 'Bahu'],
    'dead-bug': ['Rectus abdominis', 'Transverse abdominis', 'Hip flexor'],
    'lunge-mundur': ['Quadriceps', 'Gluteus maximus', 'Hamstring', 'Core'],
    'mountain-climber': ['Core', 'Bahu', 'Hip flexor', 'Quadriceps'],
    'shoulder-tap': ['Core', 'Bahu', 'Oblique'],
    'plank-lutut': ['Rectus abdominis', 'Oblique', 'Bahu depan'],
    'jalan-cepat': ['Otot kaki', 'Bokong', 'Core', 'Jantung & paru']
  };

  function repsText(reps) {
    return typeof reps === 'number' ? `${reps} rep` : String(reps);
  }
  function minutesOf(reps, sets, rest) {
    const secs = /mnt/.test(String(reps)) ? parseInt(reps, 10) * 60
      : /dtk/.test(String(reps)) ? parseInt(reps, 10)
      : Number(reps) * 3;
    const total = sets * (secs + Number(rest || 0));
    return Math.max(3, Math.min(14, Math.round(total / 60)));
  }

  const list = ROWS.map((row, i) => {
    const [slug, nama, otot, level, alat, sets, reps, rest, gif, yt] = row;
    const rich = RICH[slug];
    const extra = EXTRA[slug] || {};
    const steps = (rich && rich.steps) || STEPS[slug] || [];
    return {
      slug, nama, otot, level, alat, sets, reps, rest,
      cat: CAT_OF[otot] || 'seluruh-tubuh',
      muscleLabel: MUSCLE_LABEL[otot] || 'Seluruh tubuh',
      equipLabel: EQUIP_LABEL[alat] || 'Tanpa alat',
      levelLabel: level.charAt(0).toUpperCase() + level.slice(1),
      menit: minutesOf(reps, sets, rest),
      repsText: repsText(reps),
      gif: gif || '',
      yt: yt || '',
      steps,
      mistakes: (rich && rich.mistakes) || extra.m || [],
      tips: (rich && rich.tips) || extra.t || [],
      safety: (rich && rich.safety) || extra.s || 'Berhenti jika nyeri tajam, pusing, atau sesak. Jangan lanjutkan bila sendi terasa mengunci.',
      desc: (rich && rich.goal) || extra.d || '',
      muscles: extra.o || MUSCLES[slug] || [],
      hasPage: Boolean(rich),
      idx: i
    };
  });

  const bySlug = {};
  list.forEach((m) => { bySlug[m.slug] = m; });

  /* URL demo: file lokal dulu (kalau ada), lalu raw GitHub */
  function demoOf(mv) {
    const m = typeof mv === 'string' ? bySlug[mv] : mv;
    if (!m || !m.gif) return null;
    return {
      local: LOCAL_FILE[m.gif] ? LOCAL + m.gif : '',
      remote: RAW + m.gif,
      alt: 'Demonstrasi gerakan ' + m.nama
    };
  }

  return {
    list, bySlug, demoOf, RAW, LOCAL,
    get: (slug) => bySlug[slug] || null,
    search(query) {
      const q = String(query || '').toLowerCase().trim();
      if (!q) return list;
      return list.filter((m) => (m.nama + ' ' + m.muscleLabel + ' ' + m.equipLabel + ' ' + m.levelLabel).toLowerCase().includes(q));
    }
  };
})();
