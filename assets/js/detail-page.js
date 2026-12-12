/* =========================================================
   Ascenvy — halaman detail generik (gerakan/detail.html?slug=)
   Merender LIBRARY ke markup yang sama dengan halaman statis.
   ========================================================= */

    (function () {
      'use strict';
      var slug = new URLSearchParams(location.search).get('slug') || 'squat-dasar';
      var mv = window.LIBRARY && LIBRARY.get(slug);
      var page = document.querySelector('[data-mv-page]');
      var $ = function (sel) { return page ? page.querySelector(sel) : null; };
      var text = function (sel, val) { var el = $(sel); if (el) el.textContent = val || ''; };

      if (!mv || !page) {
        var crumb = document.querySelector('[data-mv-crumb]');
        if (crumb) crumb.textContent = 'Gerakan tidak ditemukan';
        var host = document.querySelector('.breadcrumb');
        if (host) host.insertAdjacentHTML('afterend', '<p class="micro-note" style="padding:0 0 24px">Gerakan tidak ada di pustaka. <a href="../gerakan.html">Kembali ke katalog</a>.</p>');
        return;
      }

      var cat = mv.muscleLabel.replace(' &amp; ', ' & ');
      document.body.setAttribute('data-movement', mv.slug);
      document.title = mv.nama + ' — Ascenvy';

      /* ---- SEO per gerakan: deskripsi unik, canonical, OG/Twitter, JSON-LD ---- */
      var SITE = 'https://ascenvy.pages.dev';
      var canonUrl = mv.hasPage
        ? SITE + '/gerakan/' + mv.slug + '.html'
        : SITE + '/gerakan/detail.html?slug=' + mv.slug;
      var shorten = function (s, max) {
        s = String(s || '').replace(/\s+/g, ' ').trim();
        if (s.length <= max) return s;
        return s.slice(0, max - 5).replace(/[\s,;:.–-]+$/, '') + '…';
      };
      var equip = String(mv.equipLabel || 'tanpa alat').toLowerCase();
      var metaTail = ' · Level ' + mv.levelLabel + ' · ' + mv.sets + ' set × ' + mv.repsText
        + ' · ± ' + mv.menit + ' menit · ' + equip + '.';
      var metaLead = shorten(mv.desc, Math.max(40, 154 - (mv.nama.length + 3) - metaTail.length)) || 'panduan gerakan untuk pemula';
      var metaDesc = shorten(mv.nama + ' — ' + metaLead + metaTail, 158);
      var setHead = function (sel, val) {
        var el = document.head.querySelector(sel);
        if (el) el.setAttribute('content', val);
      };
      setHead('meta[name="description"]', metaDesc);
      setHead('meta[property="og:title"]', mv.nama + ' — Ascenvy');
      setHead('meta[property="og:description"]', metaDesc);
      setHead('meta[property="og:url"]', canonUrl);
      setHead('meta[name="twitter:title"]', mv.nama + ' — Ascenvy');
      setHead('meta[name="twitter:description"]', metaDesc);
      var canonEl = document.head.querySelector('link[rel="canonical"]');
      if (canonEl) canonEl.setAttribute('href', canonUrl);
      var ldEl = document.head.querySelector('script[type="application/ld+json"]');
      if (ldEl) ldEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage', '@id': canonUrl + '#webpage', 'url': canonUrl,
            'name': mv.nama + ' — Ascenvy', 'description': metaDesc,
            'inLanguage': 'id-ID',
            'isPartOf': { '@id': SITE + '/#website' }
          },
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Beranda', 'item': SITE + '/' },
              { '@type': 'ListItem', 'position': 2, 'name': 'Katalog Gerakan', 'item': SITE + '/gerakan.html' },
              { '@type': 'ListItem', 'position': 3, 'name': mv.nama, 'item': canonUrl }
            ]
          }
        ]
      });

      text('[data-mv-crumb]', mv.nama);
      var tag = $('[data-mv-tag]');
      if (tag) { tag.textContent = cat; tag.className = 'tag tag--' + mv.cat; }
      var tag2 = $('[data-mv-tag2]');
      if (tag2) { tag2.textContent = cat; tag2.className = 'tag tag--' + mv.cat; }
      text('[data-mv-title]', mv.nama);
      text('[data-mv-sub]', mv.levelLabel + ' · ' + cat);
      text('[data-mv-lede]', mv.desc || ('Panduan lengkap gerakan ' + mv.nama + '.'));
      text('[data-mv-note]', 'Level ' + mv.levelLabel + ' · ' + mv.sets + ' set × ' + mv.repsText + ' · ' + mv.equipLabel);
      text('[data-mv-stepintro]', 'Lakukan perlahan. Berhenti di rentang yang nyaman, bukan di titik yang menyakitkan.');
      text('[data-mv-muscleintro]', 'Area utama yang bekerja saat ' + mv.nama.toLowerCase() + ' dilakukan dengan benar.');
      text('[data-mv-safety]', mv.safety);
      text('[data-mv-min]', '± ' + mv.menit + ' menit');
      text('[data-mv-dose]', mv.sets + ' set × ' + mv.repsText);
      text('[data-mv-focus]', cat);
      text('[data-mv-equip]', mv.equipLabel);
      text('[data-mv-videocap]', 'Demo ' + mv.nama);
      text('[data-mv-videosub]', mv.yt ? 'Tutorial YouTube · tanpa autoplay' : 'Video demo belum ditautkan');
      var lv = $('[data-mv-level]');
      if (lv) { lv.textContent = mv.levelLabel; lv.className = 'level-dot level-dot--' + mv.level; }

      var steps = $('[data-mv-steps]');
      if (steps) steps.innerHTML = mv.steps.map(function (s, i) {
        return '<li><span class="step-list__num" aria-hidden="true">' + String(i + 1).padStart(2, '0') + '</span><p>' + s + '</p></li>';
      }).join('');

      var muscles = $('[data-mv-muscles]');
      if (muscles) muscles.innerHTML = (mv.muscles.length ? mv.muscles : [cat])
        .map(function (m) { return '<span class="detail-chip">' + m + '</span>'; }).join('');

      var fill = function (sel, list) {
        var el = $(sel);
        if (!el) return;
        el.innerHTML = (list && list.length ? list : ['Belum ada catatan khusus—ikuti langkah di atas.'])
          .map(function (s) { return '<li>' + s + '</li>'; }).join('');
      };
      fill('[data-mv-mistakes]', mv.mistakes);
      fill('[data-mv-tips]', mv.tips);

      var card = $('[data-video-card]');
      if (card && mv.yt) {
        card.setAttribute('data-youtube', mv.yt);
        var play = $('[data-video-play]');
        if (play) play.setAttribute('aria-label', 'Putar video demo ' + mv.nama);
      } else if (card) {
        var btn = $('[data-video-play]');
        if (btn) btn.hidden = true;
        var cap = $('[data-mv-videosub]');
        if (cap) cap.textContent = 'Belum ada video';
      }

      var done = $('[data-complete]');
      if (done) {
        done.setAttribute('data-slug', mv.slug);
        done.setAttribute('data-minutes', String(mv.menit));
      }
      [$('[data-mv-playlist]'), $('[data-mv-playlist2]')].forEach(function (btn) {
        if (btn) btn.setAttribute('data-playlist', mv.slug);
      });

      var list = LIBRARY.list;
      var idx = list.findIndex(function (m) { return m.slug === mv.slug; });
      var next = list[(idx + 1) % list.length];
      if (next && next.slug !== mv.slug) {
        var block = $('[data-mv-next]');
        if (block) {
          block.hidden = false;
          text('[data-mv-nextmeta]', next.muscleLabel.replace(' &amp; ', ' & ') + ' · ' + next.levelLabel + ' · ' + next.menit + ' menit');
          text('[data-mv-nextname]', next.nama);
          text('[data-mv-nextdesc]', next.desc || ('Lanjut ke ' + next.nama + '.'));
          var link = $('[data-mv-nextlink]');
          if (link) link.href = next.hasPage ? (next.slug + '.html') : ('detail.html?slug=' + next.slug);
        }
      }

      page.hidden = false;
    })();
