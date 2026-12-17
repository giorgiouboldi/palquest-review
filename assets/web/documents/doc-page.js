/* Documents: historic text page and media page.
   - Image viewer: zoom with the buttons, + and − keys, double click, pinch or Ctrl/⌘ + wheel; drag to pan; full screen.
   - Tabs above the document (Original document / Transcript).
   - On mobile the details sit inline above the document; related content is a bottom drawer.
   - Event panel for the related events, filled from window.PQ_EVENTS. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Image viewer ---------- */
  function Viewer(el) {
    var img = $('.viewer__img', el), level = $('.viewer__level', el), hint = $('.viewer__hint', el);
    var bIn = $('[data-zoom="in"]', el), bOut = $('[data-zoom="out"]', el), bFit = $('[data-zoom="fit"]', el), bFull = $('[data-zoom="full"]', el);
    var s = 1, x = 0, y = 0, fit = 1, MAX = 6;
    var pointers = {}, pinch = null, drag = null, hintTimer;

    function size() { return { w: el.clientWidth, h: el.clientHeight, iw: img.naturalWidth || img.width, ih: img.naturalHeight || img.height }; }
    function clamp() {
      var z = size(), w = z.iw * s, h = z.ih * s, pad = 24;
      /* Smaller than the stage: centred. Larger: the edges cannot be dragged past the stage */
      x = w + pad * 2 <= z.w ? (z.w - w) / 2 : Math.min(pad, Math.max(z.w - w - pad, x));
      y = h + pad * 2 <= z.h ? (z.h - h) / 2 : Math.min(pad, Math.max(z.h - h - pad, y));
    }
    function apply(anim) {
      clamp();
      el.classList.toggle('is-anim', !!anim && !reduce);
      img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
      var pct = Math.round(s / fit * 100);
      level.textContent = pct + '%';
      bOut.disabled = s <= fit * 1.001;
      bIn.disabled = s >= fit * MAX * .999;
      if (anim) setTimeout(function () { el.classList.remove('is-anim'); }, 300);
    }
    function toFit(anim) {
      var z = size(); if (!z.iw) return;
      fit = Math.min((z.w - 48) / z.iw, (z.h - 48) / z.ih);
      s = fit; x = (z.w - z.iw * s) / 2; y = (z.h - z.ih * s) / 2;
      apply(anim);
    }
    /* Zoom keeping the point under (cx, cy) in place */
    function zoomAt(ns, cx, cy, anim) {
      ns = Math.max(fit, Math.min(fit * MAX, ns));
      x = cx - (cx - x) * ns / s; y = cy - (cy - y) * ns / s; s = ns;
      apply(anim);
    }
    function centre() { return [el.clientWidth / 2, el.clientHeight / 2]; }
    function showHint(t) {
      hint.textContent = t; hint.classList.add('is-on');
      clearTimeout(hintTimer); hintTimer = setTimeout(function () { hint.classList.remove('is-on'); }, 1600);
    }

    bIn.addEventListener('click', function () { var c = centre(); zoomAt(s * 1.6, c[0], c[1], true); });
    bOut.addEventListener('click', function () { var c = centre(); zoomAt(s / 1.6, c[0], c[1], true); });
    bFit.addEventListener('click', function () { toFit(true); });
    bFull.addEventListener('click', function () { setFull(!el.classList.contains('is-full')); });
    function setFull(on) {
      el.classList.toggle('is-full', on);
      document.body.classList.toggle('is-viewer-full', on);
      bFull.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
      bFull.innerHTML = on
        ? '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 2v5H2M11 2v5h5M7 16v-5H2M11 16v-5h5"/></svg>'
        : '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 7V2h5M16 7V2h-5M2 11v5h5M16 11v5h-5"/></svg>';
      requestAnimationFrame(function () { toFit(false); el.focus({ preventScroll: true }); });
    }

    /* Wheel: page scroll by default; Ctrl/⌘ + wheel (and trackpad pinch) zooms */
    el.addEventListener('wheel', function (e) {
      if (!(e.ctrlKey || e.metaKey) && !el.classList.contains('is-full')) { if (s <= fit * 1.001) showHint('Use Ctrl + scroll, pinch or + to zoom'); return; }
      e.preventDefault();
      var r = el.getBoundingClientRect();
      zoomAt(s * Math.exp(-e.deltaY * .0025), e.clientX - r.left, e.clientY - r.top, false);
    }, { passive: false });
    el.addEventListener('dblclick', function (e) {
      if (e.target.closest('.vbtn')) return;
      var r = el.getBoundingClientRect();
      if (s >= fit * MAX * .99) toFit(true); else zoomAt(s * 2, e.clientX - r.left, e.clientY - r.top, true);
    });

    /* Pointer drag to pan, two fingers to pinch */
    el.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.vbtn')) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
      var ids = Object.keys(pointers);
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: s };
        drag = null;
      } else {
        drag = { x: e.clientX - x, y: e.clientY - y };
        el.classList.add('is-panning');
      }
    });
    el.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pointers);
      if (pinch && ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]], r = el.getBoundingClientRect();
        zoomAt(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, false);
      } else if (drag) {
        x = e.clientX - drag.x; y = e.clientY - drag.y; apply(false);
      }
    });
    function up(e) {
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2) pinch = null;
      if (!Object.keys(pointers).length) { drag = null; el.classList.remove('is-panning'); }
    }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    /* Keyboard when the viewer has focus: + − 0 and arrows */
    el.addEventListener('keydown', function (e) {
      var c = centre(), k = e.key, step = 80;
      if (k === '+' || k === '=') zoomAt(s * 1.6, c[0], c[1], true);
      else if (k === '-' || k === '_') zoomAt(s / 1.6, c[0], c[1], true);
      else if (k === '0') toFit(true);
      else if (k === 'ArrowLeft') { x += step; apply(true); }
      else if (k === 'ArrowRight') { x -= step; apply(true); }
      else if (k === 'ArrowUp') { y += step; apply(true); }
      else if (k === 'ArrowDown') { y -= step; apply(true); }
      else if (k === 'Escape' && el.classList.contains('is-full')) { setFull(false); e.stopPropagation(); }
      else return;
      e.preventDefault();
    });

    if (img.complete && img.naturalWidth) toFit(false); else img.addEventListener('load', function () { toFit(false); });
    var lastW = el.clientWidth, lastH = el.clientHeight;
    new ResizeObserver(function () {
      if (!el.clientWidth || (el.clientWidth === lastW && el.clientHeight === lastH)) return;
      var wasFit = s <= fit * 1.001; lastW = el.clientWidth; lastH = el.clientHeight;
      if (wasFit) toFit(false); else apply(false);
    }).observe(el);
    return { refit: function () { toFit(false); }, isFull: function () { return el.classList.contains('is-full'); }, exitFull: function () { setFull(false); } };
  }
  var viewers = $$('.viewer').map(Viewer);

  /* ---------- Tabs above the document ---------- */
  var tabs = $$('.dtab');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = tabs.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1);
      var n = tabs[(i + tabs.length) % tabs.length]; select(n); n.focus();
    });
  });
  function select(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    var hint = $('.dtabs__hint'); if (hint) hint.hidden = t.dataset.tab !== 'original';
    viewers.forEach(function (v) { v.refit(); });
  }

  /* ---------- Related events and event panel ---------- */
  var EVENTS = window.PQ_EVENTS || [];
  var list = $('#ev-list'), evp = $('#evp'), scrim = $('#scrim'), lastTrigger = null;
  if (list) {
    EVENTS.forEach(function (ev) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ev-item';
      b.innerHTML = '<span class="ev-date"></span><span class="ev-title"></span><svg class="ev-mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
      b.querySelector('.ev-date').textContent = ev.label;
      b.querySelector('.ev-title').textContent = ev.t;
      b.addEventListener('click', function () { openEvent(ev, b); });
      list.appendChild(b);
    });
  }
  function openEvent(ev, trigger) {
    lastTrigger = trigger;
    $('#evp-date').textContent = ev.date;
    $('#evp-title').textContent = ev.t;
    $('#evp-desc').textContent = ev.desc;
    var meta = $('#evp-meta'); meta.replaceChildren();
    [['Location', ev.loc], ['Actors', ev.actors], ['Subjects', ev.subjects]].forEach(function (kv) {
      var row = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = kv[0];
      var dd = document.createElement('dd'); dd.textContent = kv[1];
      row.append(dt, dd); meta.appendChild(row);
    });
    evp.classList.add('is-open'); evp.setAttribute('aria-hidden', 'false');
    scrim.classList.add('is-open');
    evp.scrollTop = 0;
    $('#evp-title').focus({ preventScroll: true });
  }
  function closeEvent() {
    if (!evp || !evp.classList.contains('is-open')) return false;
    evp.classList.remove('is-open'); evp.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('is-open');
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    return true;
  }
  if (evp) { $('#evp-close').addEventListener('click', closeEvent); scrim.addEventListener('click', closeEvent); }

  /* Counts on the mobile bars */
  var relCount = $('#rel-count');
  if (relCount) {
    var n = $$('#side-rel a.card, #side-rel a.doc, #side-rel .ev-item').length;
    relCount.textContent = n + (n === 1 ? ' item' : ' items');
  }

  /* ---------- Mobile: related content drawer pinned to the bottom ---------- */
  var mq = window.matchMedia('(max-width: 960px)');
  var side = $('#side'), stabs = $$('.side__tab', side);
  var drawers = { related: $('#side-rel') };
  var relScrim = $('#rel-scrim'), openTab = null;
  function setDrawer(name) {
    if (name) side.dataset.open = name; else delete side.dataset.open;
    relScrim.classList.toggle('is-open', !!name);
    stabs.forEach(function (t) { t.setAttribute('aria-expanded', String(t.dataset.drawer === name)); });
    Object.keys(drawers).forEach(function (k) { drawers[k].inert = mq.matches && k !== name; });
    if (name) drawers[name].scrollTop = 0;
  }
  stabs.forEach(function (t) {
    t.addEventListener('click', function () { openTab = t; setDrawer(side.dataset.open === t.dataset.drawer ? null : t.dataset.drawer); });
  });
  relScrim.addEventListener('click', function () { setDrawer(null); });
  mq.addEventListener('change', function () { setDrawer(null); });
  setDrawer(null);

  /* Escape closes the top layer first: full-screen viewer, event panel, then drawer */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    for (var i = 0; i < viewers.length; i++) if (viewers[i].isFull()) { viewers[i].exitFull(); return; }
    if (closeEvent()) return;
    if (side.dataset.open) { setDrawer(null); if (openTab) openTab.focus(); }
  });
})();
