/* Places map pages: map and list views, search, "Show" filter, base maps and the place panel.
   Needs Leaflet 1.9 and places-data.js. The page sets <body data-kind="villages"> or <body data-kind="camps">. */
(function () {
  var KIND = document.body.getAttribute('data-kind');
  var V = KIND === 'villages';
  var ARROW = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 9h13M10 4l5 5-5 5"/></svg>';
  var PH = '<div class="ph"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>Image placeholder</span></div>';

  /* ---------- Data ---------- */
  var places = (V ? PLACES.villages : PLACES.camps).map(function (r, i) {
    return V
      ? { id: i, name: r[0], ar: r[1], group: r[2], district: r[3], lat: r[4], lon: r[5], pop: r[6], status: 'village' }
      : { id: i, name: r[0], ar: r[1], group: r[2], lat: r[3], lon: r[4], status: r[5], est: r[6] };
  }).sort(function (a, b) { return key(a.name).localeCompare(key(b.name)); });
  function key(s) { return s.replace(/^(al-|el-|Al-|El-)/, '').replace(/['’]/g, ''); }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ'’ʿʾ-]/g, '').replace(/\s+/g, ' '); }

  var GROUP_ORDER = V
    ? ['Acre', 'Safad', 'Tiberias', 'Nazareth', 'Baysan', 'Haifa', 'Jenin', 'Tulkarm', 'Jaffa', 'Ramla', 'Jerusalem', 'Hebron', 'Gaza', 'Beersheba']
    : ['West Bank', 'Gaza Strip', 'Jordan', 'Lebanon', 'Syria'];
  var groups = GROUP_ORDER.filter(function (g) { return places.some(function (p) { return p.group === g; }); });

  /* ---------- State ---------- */
  var state = { q: '', group: 'all', mode: 'map', sel: null };
  function visible() {
    var q = norm(state.q);
    return places.filter(function (p) {
      if (state.group !== 'all' && p.group !== state.group) return false;
      if (q && norm(p.name).indexOf(q) < 0 && p.ar.indexOf(state.q.trim()) < 0) return false;
      return true;
    });
  }

  /* ---------- Controls ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var search = $('search'), groupSel = $('group'), baseSel = $('base'), baseGroup = $('base-group');
  groupSel.innerHTML = '<option value="all">' + (V ? 'All subdistricts' : 'All host countries') + '</option>' +
    groups.map(function (g) { return '<option value="' + g + '">' + g + '</option>'; }).join('');

  /* ---------- Map ---------- */
  var map = L.map('map', { zoomControl: false, attributionControl: true, minZoom: 6, maxZoom: 16, scrollWheelZoom: true });
  L.control.zoom({ position: 'topright' }).addTo(map);
  var ResetCtl = L.Control.extend({
    options: { position: 'topright' },
    onAdd: function () {
      var c = L.DomUtil.create('div', 'leaflet-bar');
      c.innerHTML = '<a href="#" role="button" title="Show all" aria-label="Show all places"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/></svg></a>';
      L.DomEvent.on(c.firstChild, 'click', function (e) { L.DomEvent.preventDefault(e); fitAll(); });
      L.DomEvent.disableClickPropagation(c);
      return c;
    }
  });
  map.addControl(new ResetCtl());

  var ATTR_OSM = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  var ARC = 'https://tiles.arcgis.com/tiles/jMnXlmCSqcY4Li2J/arcgis/rest/services/';
  var bases = {
    light: L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { attribution: ATTR_OSM + ' &copy; <a href="https://carto.com/attributions">CARTO</a>', subdomains: 'abcd', maxZoom: 19 }),
    osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: ATTR_OSM, maxZoom: 19 }),
    p1940: L.tileLayer(ARC + 'ipsmap1940/MapServer/tile/{z}/{y}/{x}', { attribution: 'Palestine 1940, 1:20,000 &middot; IPS', maxZoom: 16 }),
    ltr1940: L.tileLayer(ARC + 'LandTransferZones/MapServer/tile/{z}/{y}/{x}', { attribution: 'Land Transfer Regulations 1940 &middot; IPS', maxZoom: 16 })
  };
  var base = bases.light.addTo(map);
  baseSel.addEventListener('change', function () {
    map.removeLayer(base); base = bases[baseSel.value].addTo(map); base.bringToBack();
  });

  function styleFor(p, hover) {
    var on = state.sel === p.id;
    var r = V ? 5 : 7;
    if (hover || on) r += 2;
    var s = { radius: r, weight: on ? 3 : 1.5, opacity: 1, fillOpacity: 1, color: '#fff' };
    if (V) s.fillColor = '#b3205e';
    else if (p.status === 'active') s.fillColor = '#06281e';
    else { s.fillColor = '#fff'; s.color = '#06281e'; s.weight = on ? 3 : 2; }
    if (on && p.status !== 'dismantled') s.color = '#06281e';
    return s;
  }

  var layer = L.featureGroup().addTo(map);
  var markers = {};
  places.forEach(function (p) {
    var m = L.circleMarker([p.lat, p.lon], L.extend({ bubblingMouseEvents: false }, styleFor(p)));
    m.bindTooltip('<span>' + p.name + '</span><span class="tip__ar" lang="ar" dir="rtl">' + p.ar + '</span><span class="tip__go">→</span>',
      { className: 'tip', direction: 'top', offset: [0, -8], opacity: 1 });
    m.on('mouseover', function () { m.setStyle(styleFor(p, true)); });
    m.on('mouseout', function () { m.setStyle(styleFor(p)); });
    m.on('click', function (e) { L.DomEvent.stopPropagation(e); openPanel(p, m.getElement()); });
    m.on('add', function () {
      var el = m.getElement();
      if (!el || el._wired) return;
      el._wired = true;
      el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
      el.setAttribute('aria-label', p.name + ', ' + (V ? p.group + ' subdistrict' : p.group));
      el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openPanel(p, el); } });
    });
    markers[p.id] = m;
  });

  function fitAll() {
    var b = layer.getBounds();
    if (b.isValid()) map.fitBounds(b, { padding: [48, 48], maxZoom: 12 });
  }

  /* ---------- Legend ---------- */
  function renderLegend(list) {
    var html;
    if (V) {
      html = '<div class="legend__row"><span class="dot"></span>Villages destroyed in 1948<span class="legend__n">' + list.length + '</span></div>';
    } else {
      var a = list.filter(function (p) { return p.status === 'active'; }).length;
      html = '<div class="legend__row"><span class="dot dot--active"></span>Active refugee camps<span class="legend__n">' + a + '</span></div>' +
             '<div class="legend__row"><span class="dot dot--dismantled"></span>Dismantled refugee camps<span class="legend__n">' + (list.length - a) + '</span></div>';
    }
    $('legend').innerHTML = html;
  }

  /* ---------- List ---------- */
  function rowMeta(p) { return V ? p.district : (p.status === 'active' ? 'Active' : 'Dismantled') + ' · est. ' + p.est; }
  function renderList(list) {
    var el = $('plist');
    if (!list.length) { el.innerHTML = '<p class="empty">No ' + (V ? 'villages' : 'camps') + ' match “' + esc(state.q) + '”.</p>'; return; }
    el.innerHTML = groups.map(function (g) {
      var items = list.filter(function (p) { return p.group === g; });
      if (!items.length) return '';
      return '<section class="pgroup"><h2>' + g + (V ? ' <small>subdistrict</small>' : '') + ' <small>' + items.length + '</small></h2>' +
        items.map(function (p) {
          var dot = V ? '' : '<span class="dot dot--' + p.status + '" aria-hidden="true"></span>';
          return '<button class="prow" type="button" data-id="' + p.id + '"><span class="prow__t">' + dot + p.name + '</span>' +
            '<span class="prow__ar" lang="ar" dir="rtl">' + p.ar + '</span><span class="prow__m">' + rowMeta(p) + '</span><span class="prow__go" aria-hidden="true">→</span></button>';
        }).join('') + '</section>';
    }).join('');
  }
  $('plist').addEventListener('click', function (e) {
    var b = e.target.closest('.prow');
    if (b) { e.stopPropagation(); openPanel(byId(+b.dataset.id), b); }
  });
  function byId(id) { return places.filter(function (p) { return p.id === id; })[0]; }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- Render ---------- */
  function render(fit) {
    var list = visible();
    layer.clearLayers();
    list.forEach(function (p) { layer.addLayer(markers[p.id]); });
    renderLegend(list);
    renderList(list);
    if (fit && list.length) fitAll();
  }

  search.addEventListener('input', function () { state.q = search.value; render(false); });
  search.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var list = visible();
    if (list.length === 1) openPanel(list[0], search);
    if (list.length && state.mode === 'map') fitAll();
  });
  groupSel.addEventListener('change', function () { state.group = groupSel.value; render(true); });

  var segBtns = [].slice.call(document.querySelectorAll('.seg__btn'));
  function setMode(mode) {
    state.mode = mode;
    segBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mode === mode); });
    $('mapwrap').hidden = mode !== 'map';
    $('plist').hidden = mode !== 'list';
    baseGroup.hidden = mode !== 'map';
    if (mode === 'map') setTimeout(function () { map.invalidateSize(); }, 0);
  }
  segBtns.forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });

  /* ---------- Panel ---------- */
  var panel = $('place'), lastFocus = null;
  function openPanel(p, from) {
    var prev = state.sel;
    state.sel = p.id;
    if (prev != null && markers[prev]) markers[prev].setStyle(styleFor(byId(prev)));
    markers[p.id].setStyle(styleFor(p)); markers[p.id].bringToFront(); markers[p.id].closeTooltip();
    lastFocus = from || document.activeElement;

    var kind = V ? '<span class="dot" aria-hidden="true"></span>Village' : '<span class="dot dot--' + p.status + '" aria-hidden="true"></span>Refugee camp · ' + (p.status === 'active' ? 'Active' : 'Dismantled');
    var meta = V
      ? [['District', p.district], ['Subdistrict', p.group], ['Population (1944/45)', p.pop.toLocaleString('en')], ['Occupied', '1948']]
      : [['Host country', p.group], ['Status', p.status === 'active' ? 'Active' : 'Dismantled'], ['Established', p.est], ['Registered refugees', '—']];
    var text = V
      ? '<p>Short introduction to the village from All That Remains: where it stood, its people and livelihood before 1948, how it was occupied and depopulated, and what remains of it today. The full entry, with figures on population and land, opens on the village page.</p>'
      : '<p>Short introduction to the camp: when and why it was set up, where its first residents came from, its population and living conditions, and the main events in its history. The full entry opens on the camp page.</p>';
    $('pp-body').innerHTML =
      '<p class="pp__kind">' + kind + '</p>' +
      '<h2 id="pp-title">' + p.name + '</h2>' +
      '<p class="pp__ar" lang="ar" dir="rtl">' + p.ar + '</p>' +
      '<dl class="meta">' + meta.map(function (m) { return '<div><dt>' + m[0] + '</dt><dd>' + m[1] + '</dd></div>'; }).join('') + '</dl>' +
      '<figure class="pp__fig">' + PH + '<figcaption>Caption and source of the picture</figcaption></figure>' +
      '<div class="pp__text">' + text + '</div>' +
      '<div class="pp__act"><a class="ev-open" href="#">Open ' + (V ? 'village' : 'camp') + ' page ' + ARROW + '</a>' +
      (state.mode === 'list' ? '<button class="pp__onmap" type="button" id="pp-onmap">Show on map</button>' : '') + '</div>' +
      '<h3>Related Events</h3>' +
      '<a class="rel" href="chronologies-overall.html"><span class="rel__y">' + (V ? '1948' : p.est) + '</span><span class="rel__t">Related event in the overall chronology</span></a>';
    var onmap = $('pp-onmap');
    if (onmap) onmap.addEventListener('click', function () { setMode('map'); showOnMap(p); });
    if (state.mode === 'map') showOnMap(p, true);

    panel.classList.add('is-open'); panel.setAttribute('aria-hidden', 'false');
    panel.scrollTop = 0;
    setTimeout(function () { panel.querySelector('.panel__close').focus({ preventScroll: true }); }, 50);
  }
  function showOnMap(p, soft) {
    var ll = L.latLng(p.lat, p.lon);
    if (soft && map.getBounds().pad(-0.15).contains(ll)) return;
    // keep the place clear of the panel on wide screens
    var shift = window.innerWidth > 960 ? Math.min(560, window.innerWidth) / 2 : 0;
    var z = Math.max(map.getZoom(), V ? 11 : 10);
    var pt = map.project(ll, z).add([shift, 0]);
    map.flyTo(map.unproject(pt, z), z, { duration: .6 });
  }
  function closePanel() {
    if (!panel.classList.contains('is-open')) return;
    panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true');
    var prev = state.sel; state.sel = null;
    if (prev != null) markers[prev].setStyle(styleFor(byId(prev)));
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  panel.querySelector('.panel__close').addEventListener('click', closePanel);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
  document.addEventListener('click', function (e) {
    if (!panel.classList.contains('is-open')) return;
    if (panel.contains(e.target) || e.target.closest('.leaflet-interactive, .prow, .leaflet-control')) return;
    closePanel();
  });
  map.on('click', closePanel);

  render(true);
})();
