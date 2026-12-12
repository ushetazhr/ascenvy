/* theme.js — pengalih mode terang/gelap.
   Inisialisasi awal (anti-kedip) ada inline di <head> setiap halaman;
   file ini hanya mengurus tombol, label aksesibilitas, dan theme-color. */
(function () {
  'use strict';

  var KEY = 'gd-theme';
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function stored() {
    try {
      return localStorage.getItem(KEY);
    } catch (error) {
      return null;
    }
  }

  function save(value) {
    try {
      localStorage.setItem(KEY, value);
    } catch (error) {
      /* mode privat / storage penuh: tetap jalan tanpa menyimpan */
    }
  }

  function current() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncButtons(theme) {
    var dark = theme === 'dark';
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < buttons.length; i += 1) {
      buttons[i].setAttribute('aria-pressed', dark ? 'true' : 'false');
      buttons[i].setAttribute(
        'aria-label',
        dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
      );
      buttons[i].setAttribute(
        'title',
        dark ? 'Mode terang' : 'Mode gelap'
      );
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#1b201d' : '#fbf7ef');
  }

  function apply(theme, persist) {
    root.setAttribute('data-theme', theme);
    syncButtons(theme);
    if (persist) save(theme);
  }

  function init() {
    syncButtons(current());
    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-theme-toggle]');
      if (!button) return;
      event.preventDefault();
      apply(current() === 'dark' ? 'light' : 'dark', true);
    });

    /* ikut sistem hanya kalau pengguna belum pernah memilih */
    var onChange = function (event) {
      if (stored()) return;
      apply(event.matches ? 'dark' : 'light', false);
    };
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange);
    } else if (typeof media.addListener === 'function') {
      media.addListener(onChange);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
