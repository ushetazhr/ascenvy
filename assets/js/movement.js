/* =========================================================
   Ascenvy — halaman gerakan
   ========================================================= */
(function () {
  'use strict';

  const slug = document.body.getAttribute('data-movement');
  const card = document.querySelector('[data-video-card]');

  if (card) {
    const play = card.querySelector('[data-video-play]');
    const note = card.querySelector('[data-video-note]');
    const fromLibrary = (window.LIBRARY && LIBRARY.get(slug)?.yt) || '';
    const youtube = (card.getAttribute('data-youtube') || '').trim() || fromLibrary;

    play?.addEventListener('click', () => {
      if (!youtube) {
        if (note) {
          note.hidden = false;
          note.textContent = 'Video demo belum ditautkan. Ikuti langkah di bawah—urutannya sudah lengkap dan bisa dipraktikkan tanpa video.';
        }
        return;
      }
      if (card.querySelector('iframe')) return;
      const iframe = document.createElement('iframe');
      iframe.className = 'video-iframe';
      iframe.title = `Video demo ${document.querySelector('h1')?.textContent || 'gerakan'}`;
      if (!GD.yt.mount(iframe, youtube)) {
        if (note) {
          note.hidden = false;
          note.innerHTML = 'Pemutar YouTube butuh alamat http(s). Halaman ini sedang dibuka lewat <code>file://</code>, jadi video tidak bisa di-embed. Jalankan <code>server statis lokal (mis. <code>npx serve .</code>)</code> lalu buka <code>http://localhost:4173</code>, atau <a href="https://www.youtube.com/watch?v=' + encodeURIComponent(youtube) + '" target="_blank" rel="noopener">tonton langsung di YouTube</a>.';
        }
        return;
      }
      card.appendChild(iframe);
      play.hidden = true;
      if (note) note.hidden = true;
      const caption = card.querySelector('.video-card__caption');
      if (caption) caption.hidden = true;
    });
  }

  function renderDone(stats) {
    const panel = document.querySelector('[data-session-done]');
    if (!panel || !slug) return;
    const todayKey = GD.dateKey(new Date());
    const today = GD.state.sessions.filter(
      (s) => s.movement === slug && GD.dateKey(new Date(s.date)) === todayKey
    );
    if (today.length) {
      const minutes = today.reduce((sum, s) => sum + Number(s.minutes || 0), 0);
      panel.hidden = false;
      const copy = panel.querySelector('[data-done-copy]');
      if (copy) {
        copy.textContent = `${today.length} sesi hari ini · ${minutes} menit · streak ${stats.streak} hari. Tambah sesi lagi kalau masih nyaman.`;
      }
    } else {
      panel.hidden = true;
    }
  }

  document.addEventListener('gd:change', (event) => renderDone(event.detail));
  renderDone(GD.getStats());
})();
