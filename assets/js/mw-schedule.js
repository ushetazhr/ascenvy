/* =========================================================
   Ascenvy — jadwal: penyimpanan, CRUD, dan UI halaman jadwal.html
   Pasangan data: mw-data.js (window.MW)
   ========================================================= */
window.MW_SCHED = (function () {
  'use strict';
  const MW = window.MW;
  const KEY = 'movewell.schedule.v1';
  const DAYS_ID = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

  const EMPTY = { level: 'pemula', onboarded: false, activeId: null, customs: [], customMoves: [] };
  let mem = { ...EMPTY };
  let ok = true;
  let draft = null; /* salinan jadwal aktif saat diedit dgn dialog terbuka */

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      mem = raw && typeof raw === 'object' ? { ...EMPTY, ...raw } : { ...EMPTY };
      if (Array.isArray(mem.customMoves)) mem.customMoves = mem.customMoves.filter((m) => m && m.slug && m.nama);
    } catch (e) { mem = { ...EMPTY }; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {
      ok = false;
      window.GD?.toast?.('Penyimpanan penuh—jadwal hanya bertahan selama tab terbuka.', { type: 'warn' });
    }
  }
  const broadcast = () => document.dispatchEvent(new CustomEvent('mw:change', { detail: { level: getLevel(), id: mem.activeId } }));

  load();

  /* ---------- level ---------- */
  const getLevel = () => (MW.LEVELS[mem.level] ? mem.level : 'pemula');
  function setLevel(v) {
    if (!MW.LEVELS[v]) return;
    mem.level = v;
    if (!getSchedule() && MW.LEVELS[v].defaults) mem.activeId = MW.LEVELS[v].defaults;
    save(); broadcast();
  }
  const isOnboarded = () => Boolean(mem.onboarded);
  const setOnboarded = () => { mem.onboarded = true; save(); };

  /* ---------- schedule resolution ---------- */
  function findSchedule(id) {
    const custom = mem.customs.find((c) => c.id === id);
    if (custom) return custom;
    const tpl = MW.TEMPLATES.find((t) => t.id === id);
    return tpl ? { ...tpl, source: null } : null;
  }
  function getSchedule() {
    const cur = findSchedule(mem.activeId);
    if (cur) return cur;
    const fallback = MW.LEVELS[getLevel()].defaults;
    mem.activeId = fallback; save();
    return findSchedule(fallback);
  }
  function useTemplate(id) {
    const tpl = MW.TEMPLATES.find((t) => t.id === id);
    if (!tpl) return null;
    /* jadikan salinan custom biar bisa diedit bebas; "Reset ke template" mengembalikan */
    const hours = Date.now().toString(36).slice(-5);
    const custom = {
      id: `cus-${tpl.id}-${hours}`,
      nama: tpl.nama,
      dari: tpl.id,
      days: JSON.parse(JSON.stringify(tpl.days))
    };
    mem.customs = mem.customs.filter((c) => c.dari !== tpl.id).concat(custom);
    mem.activeId = custom.id; save(); broadcast();
    return custom;
  }
  function resetToTemplate(id) {
    const from = findSchedule(id)?.dari || id;
    const tpl = MW.TEMPLATES.find((t) => t.id === from);
    if (!tpl) return;
    const custom = findSchedule(id);
    if (custom?.custom) { custom.days = JSON.parse(JSON.stringify(tpl.days)); save(); broadcast(); }
    else useTemplate(from);
  }
  function saveCustom({ id = null, nama, days }) {
    if (!Array.isArray(days) || days.length !== 7) return null;
    if (id) {
      const cur = mem.customs.find((c) => c.id === id);
      if (cur) { cur.nama = nama; cur.days = days; save(); broadcast(); return cur; }
    }
    const hours = Date.now().toString(36).slice(-5);
    const custom = { id: `cus-edit-${hours}`, nama: nama || 'Jadwal Saya', custom: true, days: JSON.parse(JSON.stringify(days)) };
    mem.customs.push(custom); mem.activeId = custom.id; save(); broadcast();
    return custom;
  }
  const duplicateCustom = (id) => {
    const src = findSchedule(id); if (!src) return null;
    const hours = Date.now().toString(36).slice(-5);
    const copy = { id: `cus-copy-${hours}`,      nama: `${src.nama} (salinan)`, dari: src.dari || null, custom: true, days: JSON.parse(JSON.stringify(src.days)) };
    mem.customs.push(copy); save(); broadcast();
    return copy;
  };
  function deleteCustom(id) {
    mem.customs = mem.customs.filter((c) => c.id !== id);
    if (mem.activeId === id) mem.activeId = MW.LEVELS[getLevel()].defaults;
    save(); broadcast();
  }
  function addMovementToDay(dayIndex, slug) {
    const sch = getSchedule();
    if (!sch || sch.jenis === 'rest') return false;
    const m = getMovement(slug);
    if (!m) return false;
    const entry = { slug, sets: m.sets ?? 3, reps: m.reps ?? 10, rest: m.rest ?? MW.LEVELS[getLevel()].restSec };
    if (!sch.custom && !findSchedule(sch.id)?.custom) {
      /* perbahan template aktif jadi custom seharusnya lewat gunakanTemplate; kalau belum, buat salinan */
      useTemplate(sch.id);
    }
    const target = getSchedule().days[dayIndex];
    if (!target || target.jenis === 'rest') return false;
    const existing = target.list.some((e) => e.slug === slug);
    if (existing) return false; /* skip dupe */
    target.list.push(entry);
    save(); broadcast();
    return true;
  }
  function removeMovementFromDay(dayIndex, idxItem) {
    const sch = getSchedule().days[dayIndex];
    if (sch?.list?.[idxItem]) { sch.list.splice(idxItem, 1); save(); broadcast(); return true; }
    return false;
  }
  function reorderMovement(dayIndex, idxItem, dir) {
    const list = getSchedule().days[dayIndex]?.list;
    if (!list) return false;
    const to = idxItem + dir;
    if (to < 0 || to >= list.length) return false;
    [list[idxItem], list[to]] = [list[to], list[idxItem]];
    save(); broadcast();
    return true;
  }

  /* ---------- gerakan custom ---------- */
  function slugify(nama) {
    return (String(nama).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)) || `g-${Date.now().toString(36).slice(-4)}`;
  }
  function addCustomMove({ nama, muscle = 'full', equipment = 'none', note = '' }) {
    nama = String(nama || '').trim();
    if (!nama) return { ok: false, error: 'Nama gerakan tidak boleh kosong.' };
    const base = slugify(nama.replaceAll(' ', '-'));
    let slug = base;
    let n = 1;
    while (getMovement(slug)) slug = `${base}-${++n}`;
    const move = { slug, nama, muscle, equipment, note, custom: true, sets: 3, reps: '12', rest: MW.LEVELS[getLevel()].restSec, level: getLevel() };
    mem.customMoves.push(move); save(); broadcast();
    return { ok: true, move };
  }
  function getMovement(slug) {
    return MW.CATALOG.find((m) => m.slug === slug)
      || mem.customMoves.find((m) => m.slug === slug)
      || (window.GD?.getMovement ? ((g) => (g ? { ...g, slug, nama: g.name, muscle: g.muscle || 'full', level: g.level || 'pemula', custom: false } : null))(window.GD.getMovement(slug)) : null);
  }
  const listCustomMoves = () => [...mem.customMoves];
  function storageOk() { return ok; }

  const todayIndex = () => (new Date().getDay() + 6) % 7;

  /* ---------- util ---------- */
  const dayTitle = (i) => DAYS_ID[i];
  const today = new Date();

  /* =========================================================
     RENDER HALAMAN jadwal.html
     ========================================================= */
  function initPage() {
    const page = document.querySelector('[data-mw-page]');
    if (!page) return;

    const week = page.querySelector('[data-mw-week]');
    const levelLabel = () => MW.LEVELS[getLevel()].label;
    const paintLevel = () => {
      page.querySelectorAll('[data-mw-level-label]').forEach((el) => (el.textContent = levelLabel()));
      page.querySelectorAll('[data-mw-schedule-name]').forEach((el) => (el.textContent = getSchedule()?.nama || '-'));
    };

    function fmtEntry(e) {
      const m = getMovement(e.slug);
      return { nama: m?.nama || e.slug, ...e, otot: m?.muscle || 'full', alat: m?.equipment || 'none' };
    }

    function renderWeek() {
      const sch = getSchedule();
      if (!sch) return;
      const ti = todayIndex();
      week.innerHTML = sch.days.map((d, i) => {
        const isRest = d.jenis === 'rest';
        const isToday = i === ti;
        const rows = isRest
          ? `<ul class="mw-day__recovery">${MW.RECOVERY.map((r) => `<li>${r}</li>`).join('')}</ul>`
          : `<ol class="mw-day__list">${d.list.map((e0) => { const e = fmtEntry(e0); return `<li><span>${e.nama}</span><span class="mw-day__dose mono">${e.sets}&times;${e.reps} <em>istirahat ${e.rest}&nbsp;dtk</em></span></li>`; }).join('') || '<li class="mw-day__empty">Belum ada gerakan — <button class="text-link" type="button" data-mw-edit="'+ i +'">tambah</button></li>'}</ol>`;
        return `
        <article class="mw-day card ${isRest ? 'mw-day--rest' : ''} ${isToday ? 'is-today' : ''}" data-day="${i}">
          <header class="mw-day__head">
            <p class="mw-day__day">${dayTitle(i)}${isToday ? '<span class="mw-pill mw-pill--today">Hari Ini</span>' : ''}</p>
            <h3 class="mw-day__title">${d.nama}</h3>
            <span class="tag tag--${d.jenis === 'rest' ? 'inti' : d.jenis === 'kaki' ? 'kaki' : 'lengan'}">${MW.JENIS_LABEL[d.jenis] || d.jenis}</span>
          </header>
          ${rows}
          <footer class="mw-day__foot">
            ${isRest ? '' : (isToday
              ? `<a class="btn btn--lime btn--sm" href="sesi.html?mode=jadwal&amp;day=${i}">Mulai sesi</a>`
              : `<button class="btn btn--locked btn--sm" type="button" disabled aria-disabled="true" aria-label="Mulai hari ${dayTitle(i)} terkunci — hanya bisa dijalankan pada hari ${dayTitle(i)}" title="Jadwal ${dayTitle(i)} hanya bisa dijalankan pada hari ${dayTitle(i)}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="9" rx="2.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 11V8.2a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Terkunci</button>`)}
            <button class="btn btn--ghost btn--sm" type="button" data-mw-edit="${i}">Edit hari</button>
          </footer>
        </article>`;
      }).join('');
      paintLevel();
    }

    /* ---------- dialog level ---------- */
    const dlgLevel = page.querySelector('#mw-dialog-level');
    if (dlgLevel) {
      const lvCards = [...dlgLevel.querySelectorAll('[data-mw-level]')];
      const lvSave = dlgLevel.querySelector('[data-mw-level-save]');
      const lvPick = (val) => {
        lvCards.forEach((card) => {
          const on = card.dataset.mwLevel === val;
          card.classList.toggle('is-selected', on);
          card.setAttribute('aria-checked', String(on));
        });
        lvSave.dataset.level = val;
      };
      lvCards.forEach((card) => card.addEventListener('click', () => lvPick(card.dataset.mwLevel)));
      lvSave.addEventListener('click', () => {
        setLevel(lvSave.dataset.level || 'pemula');
        setOnboarded();
        GD.closeDialog(dlgLevel);
        GD.toast(`Level ${levelLabel()} disimpan. Template rekomendasi siap.`, { icon: '🎯' });
        renderWeek();
      });
      page.querySelector('[data-mw-open-level]')?.addEventListener('click', () => {
        lvPick(getLevel());
        GD.openDialog(dlgLevel);
      });
      lvPick(getLevel());
      if (!isOnboarded()) GD.openDialog(dlgLevel);
    }

    /* ---------- dialog template ---------- */
    const dlgTpl = page.querySelector('#mw-dialog-templates');
    const tplGrid = dlgTpl?.querySelector('[data-mw-tpl-grid]');
    function renderTemplates() {
      if (!tplGrid) return;
      tplGrid.innerHTML = MW.TEMPLATES.map((t) => `
        <article class="mw-tpl card ${t.home ? 'mw-tpl--home' : ''}">
          <header><h3>${t.nama}</h3>
            <div class="mw-tpl__meta"><span class="tag">${MW.LEVELS[t.level].label}</span><span class="tag">${t.daysPerWeek} hari/minggu</span>${t.home ? '<span class="tag tag--kaki">Tanpa Alat</span>' : ''}</div>
          </header>
          <p>${t.deskripsi}</p>
          <footer><button class="btn btn--lime btn--sm" type="button" data-mw-use-tpl="${t.id}">Gunakan Template</button></footer>
        </article>`).join('');
      tplGrid.querySelectorAll('[data-mw-use-tpl]').forEach((b) => b.addEventListener('click', () => {
        useTemplate(b.getAttribute('data-mw-use-tpl'));
        GD.closeDialog(dlgTpl);
        renderWeek();
        GD.toast(`Jadwal "${getSchedule().nama}" aktif.`, { icon: '📅' });
      }));
    }
    page.querySelector('[data-mw-open-tpl]')?.addEventListener('click', () => { renderTemplates(); GD.openDialog(dlgTpl); });

    /* ---------- dialog katalog + Filter ---------- */
    const dlgCat = page.querySelector('#mw-dialog-catalog');
    const catGrid = dlgCat?.querySelector('[data-mw-cat-grid]');
    const catCount = dlgCat?.querySelector('[data-mw-cat-count]');
    const catSearch = dlgCat?.querySelector('[data-mw-search]');
    const catAddDay = dlgCat?.querySelector('[data-mw-cat-day]');
    const filter = { grup: 'semua', otot: 'semua', level: 'semua', q: '' };

    function renderCatalog() {
      if (!catGrid) return;
      let list = MW.CATALOG.concat(listCustomMoves());
      if (filter.grup === 'tool') list = list.filter((m) => m.equipment !== 'none');
      if (filter.grup === 'none') list = list.filter((m) => m.equipment === 'none');
      if (filter.otot !== 'semua') list = list.filter((m) => m.muscle === filter.otot);
      if (filter.level !== 'semua') list = list.filter((m) => m.level === filter.level);
      if (filter.q) list = list.filter((m) => String(m.nama).toLowerCase().includes(filter.q));
      catCount.textContent = `${list.length} gerakan`;
      catGrid.innerHTML = list.length ? list.map((m) => `
        <article class="mw-move card">
          <header><h4>${m.nama}</h4>
            <div class="mw-move__badges">
              ${m.equipment === 'none' ? '<span class="tag tag--kaki">Tanpa Alat</span>' : `<span class="tag tag--inti">${MW.EQUIPMENT_LABEL[m.equipment] || 'Dengan Alat'}</span>`}
              <span class="tag">${MW.MUSCLE_LABEL[m.muscle] || m.muscle}</span>
              <span class="tag tag--lengan">${MW.LEVELS[m.level] ? MW.LEVELS[m.level].label : m.level}</span>
            </div></header>
          ${m.note ? `<p class="mw-move__note">${m.note}</p>` : ''}
          <footer>
            <span class="mw-day__dose mono">${m.sets}×${m.reps}${m.rest ? ` · istirahat ${m.rest} dtk` : ''}</span>
            <button class="btn btn--ink btn--sm" type="button" data-mw-add="${m.slug}">Tambah ke Jadwal</button>
          </footer>
        </article>`).join('')
        : `<p class="mw-empty">Tidak ada yang cocok. Coba longgarkan filter, atau bikin gerakan baru.</p>`;
      catGrid.querySelectorAll('[data-mw-add]').forEach((b) => b.addEventListener('click', () => {
        const di = Number(catAddDay.value);
        const slug = b.getAttribute('data-mw-add');
        const target = getSchedule().days[di];
        if (!target || target.jenis === 'rest') {
          GD.toast(`${dayTitle(di)} hari rest — pilih hari latihan dulu.`, { type: 'warn' });
          return;
        }
        if (addMovementToDay(di, slug)) {
          GD.toast(`"${getMovement(slug)?.nama || slug}" masuk ${dayTitle(di)}.`, { icon: '➕' });
          renderWeek();
        } else if (target.list.some((e) => e.slug === slug)) {
          GD.toast(`"${getMovement(slug)?.nama || slug}" sudah ada di ${dayTitle(di)}.`, { type: 'warn' });
        }
      }));
    }
    if (dlgCat) {
      page.querySelectorAll('[data-mw-filter-grup]')[0]?.addEventListener('change', (e) => { filter.grup = e.target.value; renderCatalog(); });
      page.querySelectorAll('[data-mw-filter-grup]')[1]?.addEventListener('change', (e) => { filter.otot = e.target.value; renderCatalog(); });
      page.querySelectorAll('[data-mw-filter-grup]')[2]?.addEventListener('change', (e) => { filter.level = e.target.value; renderCatalog(); });
      catSearch?.addEventListener('input', () => { filter.q = catSearch.value.trim().toLowerCase(); renderCatalog(); });
      catAddDay.value = String(todayIndex()); /* default: hari ini */
      page.querySelector('[data-mw-open-catalog]')?.addEventListener('click', () => { renderCatalog(); GD.openDialog(dlgCat); });
    }

    /* ---------- dialog form gerakan custom ---------- */
    const dlgMove = page.querySelector('#mw-dialog-move');
    const formMove = dlgMove?.querySelector('form');
    formMove?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const nama = formMove.querySelector('[name=nama]');
      const res = addCustomMove({
        nama: nama.value,
        muscle: formMove.querySelector('[name=otot]')?.value || 'full',
        equipment: formMove.querySelector('[name=alat]')?.value || 'none',
        note: formMove.querySelector('[name=catatan]')?.value || ''
      });
      if (!res.ok) { formMove.querySelector('[data-mw-move-err]').textContent = res.error; return; }
      formMove.reset();
      formMove.querySelector('[data-mw-move-err]').textContent = '';
      GD.closeDialog(dlgMove);
      renderCatalog();
      GD.toast(`"${res.move.nama}" masuk katalog.`, { icon: '✅' });
    });
    page.querySelector('[data-mw-open-move]')?.addEventListener('click', () => GD.openDialog(dlgMove));

    /* ---------- dialog editor hari (per user) ---------- */
    const dlgEdit = page.querySelector('#mw-dialog-edit');
    function openEditor(di) {
      if (!dlgEdit) return;
      draft = JSON.parse(JSON.stringify(getSchedule()));
      dlgEdit.querySelector('[data-mw-edit-title]').textContent = `Edit ${dayTitle(di)}`;
      paintEditor(di);
      dlgEdit.dataset.dayRow = String(di);
      if (!draft.custom && !findSchedule(draft.id)?.custom) useTemplate(getSchedule().dari || getSchedule().id);
      draft = JSON.parse(JSON.stringify(getSchedule()));
      GD.openDialog(dlgEdit);
    }
    function paintEditor(di) {
      const dayR = draft.days[di];
      const body = dlgEdit.querySelector('[data-mw-edit-body]');
      const isRest = dayR.jenis === 'rest';
      dlgEdit.querySelector('[data-mw-edit-name]').value = dayR.jenis === 'rest' ? '' : dayR.nama || '';
      dlgEdit.querySelectorAll('[data-mw-edit-restbtn]').forEach((b) => b.setAttribute('aria-pressed', String(bool(isRest))));
      body.innerHTML = isRest ? `<p class="mw-empty">Hari rest: saran recovery (peregangan, jalan santai, tidur, hidrasi) ditampilkan di kartu.</p>`
        : `<ol class="mw-edit-list">${dayR.list.map((e0, i) => {
          const e = fmtEntry(e0);
          return `<li>
            <div class="mw-edit-row">
              <span class="mw-edit-name">${e.nama}</span>
              <label>set <input class="input" type="number" min="1" max="10" value="${e.sets}" data-mw-e0="${i}" data-e0-field="sets"></label>
              <label>rep/durasi <input class="input" value="${e.reps}" data-mw-e0="${i}" data-e0-field="reps"></label>
              <label>istirahat dtk <input class="input" type="number" min="0" max="300" value="${e.rest}" data-mw-e0="${i}" data-e0-field="rest"></label>
              <button class="icon-btn" type="button" data-mw-ord="${i}" data-dir="-1" aria-label="Naik">↑</button>
              <button class="icon-btn" type="button" data-mw-ord="${i}" data-dir="1" aria-label="Turun">↓</button>
              <button class="icon-btn" type="button" data-mw-del="${i}" aria-label="Hapus">✕</button>
            </div>
          </li>`;
        }).join('')}</ol>
        <div class="mw-edit-line">
          <button class="btn btn--ghost btn--sm" type="button" data-mw-open-move-d>Gerakan custom baru</button>
          <button class="btn btn--ghost btn--sm" type="button" data-mw-open-catalog-d>Ambil dari katalog</button>
        </div>`;
      wireEditor(di, body);
    }
    const bool = (b) => (b ? 'true' : 'false');
    function wireEditor(di, body) {
      body.querySelectorAll('input[data-mw-e0]').forEach((inp) => inp.addEventListener('change', () => {
        draft.days[di].list[Number(inp.getAttribute('data-mw-e0'))][inp.getAttribute('data-e0-field')] = inp.type === 'number' ? Math.max(0, Number(inp.value)) : inp.value;
      }));
      body.querySelectorAll('[data-mw-ord]').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.getAttribute('data-mw-ord'));
        const d = Number(b.getAttribute('data-dir'));
        [draft.days[di].list[i], draft.days[di].list[i + d]] = [draft.days[di].list[i + d], draft.days[di].list[i]];
        paintEditor(di);
      }));
      body.querySelectorAll('[data-mw-del]').forEach((b) => b.addEventListener('click', () => {
        draft.days[di].list.splice(Number(b.getAttribute('data-mw-del')), 1);
        paintEditor(di);
      }));
    }

    if (dlgEdit) {
      dlgEdit.querySelectorAll('[data-mw-edit-restbtn]').forEach((b) => b.addEventListener('click', () => {
        draft.days[Number(dlgEdit.dataset.dayRow)] = { jenis: b.dataset.mode === 'rest' ? 'rest' : 'full', nama: 'Sesi Baru', list: [] };
        paintEditor(Number(dlgEdit.dataset.dayRow));
      }));
      dlgEdit.querySelector('[data-mw-save]').addEventListener('click', () => {
        const di = Number(dlgEdit.dataset.dayRow);
        const nameInp = dlgEdit.querySelector('[data-mw-edit-name]');
        if (draft.days[di].jenis !== 'rest' && !String(nameInp.value).trim()) { nameInp.focus(); GD.toast('Nama sesi tidak boleh kosong.', { type: 'warn' }); return; }
        draft.days[di].nama = draft.days[di].jenis === 'rest' ? 'Rest & Recovery' : String(nameInp.value).trim();
        saveCustom({ id: draft.custom ? draft.id : null, nama: draft.nama, days: draft.days });
        GD.closeDialog(dlgEdit);
        renderWeek();
        GD.toast('Jadwal disimpan.', { icon: '💾' });
      });
      dlgEdit.querySelector('[data-mw-reset-tpl]').addEventListener('click', () => {
        const sch = getSchedule();
        resetToTemplate(sch.id);
        draft = JSON.parse(JSON.stringify(getSchedule()));
        paintEditor(Number(dlgEdit.dataset.dayRow));
        renderWeek();
        GD.toast('Reset ke template asli.', { icon: '↺' });
      });
      dlgEdit.addEventListener('click', (ev) => {
        if (ev.target.closest('[data-mw-open-move-d]')) {
          GD.closeDialog(dlgEdit);
          if (dlgMove) { dlgMove.querySelector('form')?.reset(); GD.openDialog(dlgMove); }
        } else if (ev.target.closest('[data-mw-open-catalog-d]')) {
          GD.closeDialog(dlgEdit);
          renderCatalog();
          if (dlgCat) GD.openDialog(dlgCat);
        }
      });
    }

    /* delegation tombol edit (week dirender ulang tiap mw:change) */
    week?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-mw-edit]');
      if (btn) openEditor(Number(btn.getAttribute('data-mw-edit')));
    });
    document.addEventListener('mw:change', renderWeek);
    renderWeek();
    renderCatalog();
  }

  return {
    getSchedule, useTemplate, resetToTemplate,
    saveCustom, duplicateCustom, deleteCustom,
    addMovementToDay, removeMovementFromDay, reorderMovement,
    addCustomMove, getMovement, listCustomMoves,
    getLevel, setLevel, isOnboarded, setOnboarded,
    todayIndex, dayTitle, initPage, storageOk
  };
})();
