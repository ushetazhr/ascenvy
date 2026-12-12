/* motion.js — lapisan gerak Ascenvy (GSAP + ScrollTrigger + IntersectionObserver).
   Progressive enhancement: tanpa GSAP / tanpa Lenis / reduced-motion,
   halaman tetap tampil utuh. Tidak ada konten yang bergantung pada JS. */
(function () {
  'use strict';

  var root = document.documentElement;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(pointer: coarse)').matches;

  /* Hanya elemen yang layak dianimasikan. Panel besar dilewati kalau isinya
     sudah punya reveal sendiri — hindari animasi bersarang. */
  var REVEAL_SEL = [
    '[data-reveal]', '.section-head', '.panel', '.movement-card', '.medal',
    '.misi-copy', '.resume-card', '.cta-band',
    '.challenge-card', '.schedule-day', '.class-ticket', '.tier-card',
    '.stat', '.week-day', '.next-card'
  ].join(',');

  function showEverything() {
    root.classList.remove('js-motion', 'has-motion');
    var nodes = document.querySelectorAll(REVEAL_SEL + ', .hero h1 .line, .hero__art');
    for (var i = 0; i < nodes.length; i += 1) {
      nodes[i].classList.add('is-in');
      nodes[i].style.opacity = '';
      nodes[i].style.visibility = '';
      nodes[i].style.transform = '';
    }
  }

  /* ---------------- IntersectionObserver: masuknya elemen ---------------- */

  var io = null;

  /* Satu jalur animasi untuk IO maupun elemen yang sudah terlihat saat boot.
     Sengaja pakai opacity (bukan autoAlpha/visibility) supaya IntersectionObserver
     tidak pernah "kehilangan" elemen yang sudah disembunyikan. */
  function reveal(el, order) {
    if (!el || el.dataset.revealed) return;
    el.dataset.revealed = '1';
    gsap.to(el, {
      y: 0, opacity: 1, duration: 0.7, ease: 'power2.out',
      delay: (order % 5) * 0.055,
      clearProps: 'transform,opacity',
      onComplete: function () { el.classList.add('is-in'); }
    });
  }

  function observe(scope) {
    var nodes = scope ? scope.querySelectorAll(REVEAL_SEL) : document.querySelectorAll(REVEAL_SEL);
    if (!gsap || reduce) {
      for (var i = 0; i < nodes.length; i += 1) nodes[i].classList.add('is-in');
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        var shown = 0;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          reveal(entry.target, shown++);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    }
    var order = 0;
    for (var j = 0; j < nodes.length; j += 1) {
      var el = nodes[j];
      if (el.dataset.revealBound) continue;
      if (el.classList.contains('panel') &&
          el.querySelector('.movement-card, .medal, .schedule-day, .week-day')) continue;
      el.dataset.revealBound = '1';
      /* disembunyikan hanya setelah JS siap — tanpa JS konten tetap terlihat */
      gsap.set(el, { y: 22, opacity: 0 });
      var box = el.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) {
        reveal(el, order++);           /* sudah di layar: tampil langsung */
      } else {
        io.observe(el);
      }
    }
  }

  /* ---------------- tilt 3D mikro (pointer presisi saja) ---------------- */

  function tilt() {
    if (!gsap || reduce || !fine) return;
    gsap.utils.toArray('.movement-card, .bento-card, .class-ticket, .challenge-card, .tier-card')
      .forEach(function (card) {
        if (card.dataset.tilt) return;
        card.dataset.tilt = '1';
        gsap.set(card, { transformPerspective: 820 });
        var rx = gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: 'power2.out' });
        var ry = gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: 'power2.out' });
        card.addEventListener('pointermove', function (event) {
          if (!card.classList.contains('is-in')) return;
          var box = card.getBoundingClientRect();
          ry(((event.clientX - box.left) / box.width - 0.5) * 6);
          rx((0.5 - (event.clientY - box.top) / box.height) * 6);
        });
        card.addEventListener('pointerenter', function () {
          gsap.to(card, { y: -3, duration: 0.3, ease: 'power2.out' });
        });
        card.addEventListener('pointerleave', function () {
          rx(0); ry(0);
          gsap.to(card, { y: 0, duration: 0.45, ease: 'power2.out' });
        });
      });
  }

  if (!gsap || !ScrollTrigger) {
    showEverything();
    window.MOTION = { observe: function () {}, tilt: function () {}, parallax: function () {}, refresh: function () {} };
    return;
  }

  try {
    gsap.registerPlugin(ScrollTrigger);
  } catch (error) {
    showEverything();
    window.MOTION = { observe: function () {}, tilt: function () {}, parallax: function () {}, refresh: function () {} };
    return;
  }

  var mm = gsap.matchMedia();

  /* ---------- bar progres + header ---------- */

  var bar = document.querySelector('.scroll-progress');
  var header = document.querySelector('[data-site-header]');

  function setProgress(value) {
    if (bar) bar.style.transform = 'scaleX(' + (value || 0) + ')';
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  setProgress(0);
  root.classList.add('has-motion');

  /* ---------- parallax berlapis (setiap halaman ber-.page-hero) ---------- */

  function parallax() {
    if (reduce) return;

    gsap.utils.toArray('.page-hero').forEach(function (hero) {
      [
        [hero.querySelector('h1'), -26, 0.28],
        [hero.querySelector('.lede'), -12, 0.28],
        [hero.querySelector('.page-hero__meta'), 18, 0.32],
        [hero.querySelector('.eyebrow'), 10, 0.32]
      ].forEach(function (layer) {
        var el = layer[0];
        if (!el || el.dataset.parallaxBound) return;
        el.dataset.parallaxBound = '1';
        gsap.to(el, {
          y: layer[1], ease: 'none',
          scrollTrigger: {
            trigger: hero, start: 'top top', end: 'bottom top',
            scrub: layer[2], invalidateOnRefresh: true
          }
        });
      });
    });

    var band = document.querySelector('.stats-band__grid');
    if (band && !band.dataset.parallaxBound) {
      band.dataset.parallaxBound = '1';
      gsap.to(band, {
        y: -28, ease: 'none',
        scrollTrigger: {
          trigger: band.closest('.stats-band'),
          start: 'top bottom', end: 'bottom top', scrub: true
        }
      });
    }

    gsap.utils.toArray('.misi-card, .bento-card').forEach(function (el, index) {
      if (el.dataset.parallaxBound) return;
      el.dataset.parallaxBound = '1';
      gsap.to(el, {
        y: index % 2 === 0 ? -16 : -32, ease: 'none',
        scrollTrigger: {
          trigger: el, start: 'top bottom', end: 'bottom top',
          scrub: true, invalidateOnRefresh: true
        }
      });
    });
  }

  /* ---------- hero: satu momen koreografi ---------- */

  mm.add('(prefers-reduced-motion: no-preference)', function () {
    var hero = document.querySelector('.hero');
    var lines = gsap.utils.toArray('.hero h1 .line');
    var art = document.querySelector('.hero__art');
    var preview = document.querySelector('.session-preview');
    var tags = gsap.utils.toArray('.float-tag');
    var blob = document.querySelector('.hero__blob');

    if (hero && lines.length) {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo('.hero .eyebrow', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 })
        .fromTo(lines, { yPercent: 105, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, duration: 0.85, stagger: 0.09 }, 0.08)
        .fromTo('.hero__sub, .hero__actions, .hero__note, .hero-onboard',
          { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.07 }, 0.42)
        .fromTo(art, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.3);
    }

    if (preview && fine) {
      var toX = gsap.quickTo(preview, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      var toY = gsap.quickTo(preview, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      var wrap = preview.closest('.hero__art');
      if (wrap) {
        wrap.addEventListener('pointermove', function (event) {
          var box = wrap.getBoundingClientRect();
          toX(((event.clientX - box.left) / box.width - 0.5) * 9);
          toY((0.5 - (event.clientY - box.top) / box.height) * 9);
        });
        wrap.addEventListener('pointerleave', function () { toX(0); toY(0); });
      }
    }

    if (hero && art) {
      gsap.to(art, {
        y: -34, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    if (blob) {
      gsap.to(blob, {
        yPercent: 24, scale: 1.08, ease: 'none',
        scrollTrigger: { trigger: hero || blob, start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    tags.forEach(function (tag, index) {
      gsap.to(tag, {
        y: index % 2 === 0 ? -26 : 18, ease: 'none',
        scrollTrigger: { trigger: hero || tag, start: 'top top', end: 'bottom top', scrub: true }
      });
    });

    /* tombol magnetik, hanya untuk pointer presisi */
    if (fine) {
      gsap.utils.toArray('.btn--lime, .btn--ink').forEach(function (btn) {
        var moveX = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
        var moveY = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
        btn.addEventListener('pointermove', function (event) {
          var box = btn.getBoundingClientRect();
          moveX((event.clientX - box.left - box.width / 2) * 0.14);
          moveY((event.clientY - box.top - box.height / 2) * 0.18);
        });
        btn.addEventListener('pointerleave', function () { moveX(0); moveY(0); });
      });
    }

    return function () {};
  });

  /* ---------- Lenis: gulir halus, disinkronkan ke ticker GSAP ---------- */

  var lenis = null;
  if (window.Lenis && !reduce && fine) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true, wheelMultiplier: 1.05, touchMultiplier: 1.4 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    root.classList.add('lenis');
  }

  /* ---------- progres gulir ---------- */

  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) { setProgress(self.progress); }
  });

  /* ---------- jangkar internal lewat Lenis ---------- */

  if (lenis) {
    document.addEventListener('click', function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) return;
      var id = link.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: -84 });
    });
  }

  /* ---------- jalan ---------- */

  parallax();
  observe(document);
  tilt();

  window.MOTION = {
    observe: function (scope) { observe(scope); tilt(); },
    tilt: tilt,
    parallax: parallax,
    refresh: function () { ScrollTrigger.refresh(); }
  };

  /* ---------- penyelesaian: font & gambar bisa mengubah tinggi ---------- */

  var raf = 0;
  function refresh() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () { ScrollTrigger.refresh(); });
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  window.addEventListener('load', refresh);
  window.addEventListener('orientationchange', refresh);

  /* jaring pengaman: kalau animasi tak pernah selesai, tampilkan semuanya */
  window.setTimeout(function () {
    document.querySelectorAll(REVEAL_SEL).forEach(function (el) {
      if (getComputedStyle(el).opacity === '0') {
        el.style.opacity = '1';
        el.style.visibility = 'visible';
        el.classList.add('is-in');
      }
    });
  }, 3200);
})();
