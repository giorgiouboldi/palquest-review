/* Places map pages: map and list views, search, "Show" filter, base maps and the place panel.
   Needs Leaflet 1.9 and places-data.js. The page sets <body data-kind="villages"> or <body data-kind="camps">. */
(function () {
  var KIND = document.body.getAttribute('data-kind');
  var V = KIND === 'villages';
  var ARROW = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 9h13M10 4l5 5-5 5"/></svg>';
  var PH = '<div class="ph"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>Image placeholder</span></div>';

  /* ---------- Data ----------
     Camps come from places-data.js. Villages are loaded from the IPS map service, as on the live map:
     the village lands layer (All That Remains villages are the ones with Is_atr_village > 0) and the 1949 armistice lines. */
  var GIS = 'https://services8.arcgis.com/jMnXlmCSqcY4Li2J/arcgis/rest/services/';
  var VILLAGES_URL = GIS + 'palQuest_geoservice/FeatureServer/2/query';
  var ARMISTICE_URL = GIS + 'MyMapService3/FeatureServer/7/query';
  var places = [], groups = [];
  function key(s) { return s.replace(/^(al-|el-|Al-|El-)/, '').replace(/['’‘`]/g, ''); }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ'’‘`ʿʾ-]/g, '').replace(/\s+/g, ' '); }
  function title(s) { return (s || '').toLowerCase().replace(/(^|[\s-])\S/g, function (c) { return c.toUpperCase(); }); }

  var GROUP_ORDER = V
    ? ['Acre', 'Safad', 'Tiberias', 'Nazareth', 'Beisan', 'Baysan', 'Haifa', 'Jenin', 'Tulkarm', 'Jaffa', 'Ramle', 'Ramla', 'Jerusalem', 'Hebron', 'Gaza', 'Beersheba', 'Beer Sheba']
    : ['West Bank', 'Gaza Strip', 'Jordan', 'Lebanon', 'Syria'];
  function setPlaces(list) {
    places = list.sort(function (a, b) { return key(a.name).localeCompare(key(b.name)); });
    places.forEach(function (p, i) { p.id = i; });
    var seen = {};
    places.forEach(function (p) { seen[p.group] = 1; });
    groups = GROUP_ORDER.filter(function (g) { return seen[g]; })
      .concat(Object.keys(seen).filter(function (g) { return GROUP_ORDER.indexOf(g) < 0; }).sort());
  }

  /* ---------- State ---------- */
  var state = { q: '', group: 'all', mode: 'map', sel: null };
  function visible() {
    var q = norm(state.q);
    return places.filter(function (p) {
      var g = state.group;
      if (g !== 'all') {
        if (g.indexOf('d:') === 0) { if (p.district !== g.slice(2)) return false; }
        else if (p.group !== g.replace(/^s:/, '')) return false;
      }
      if (q && norm(p.name).indexOf(q) < 0 && p.ar.indexOf(state.q.trim()) < 0) return false;
      return true;
    });
  }

  /* ---------- Controls ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var search = $('search'), groupSel = $('group'), baseSel = $('base'), baseGroup = $('base-group');
  // Villages: one menu with each district followed by its subdistricts, indented. Camps: countries.
  var DISTRICT_ORDER = ['Galilee', 'Haifa', 'Samaria', 'Lydda', 'Jerusalem', 'Gaza'];
  function fillGroups() {
    if (!V) {
      groupSel.innerHTML = '<option value="all">All countries</option>' +
        groups.map(function (g) { return '<option value="' + g + '">' + g + '</option>'; }).join('');
      return;
    }
    var byD = {};
    places.forEach(function (p) { (byD[p.district] = byD[p.district] || {})[p.group] = 1; });
    var ds = DISTRICT_ORDER.filter(function (d) { return byD[d]; })
      .concat(Object.keys(byD).filter(function (d) { return DISTRICT_ORDER.indexOf(d) < 0; }).sort());
    groupSel.innerHTML = '<option value="all">All districts</option>' + ds.map(function (d) {
      return '<option value="d:' + d + '">' + d + '</option>' +
        groups.filter(function (g) { return byD[d][g]; }).map(function (g) {
          return '<option value="s:' + g + '">\u00a0\u00a0\u00a0\u00a0' + g + '</option>';
        }).join('');
    }).join('');
  }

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

  /* Keep the map on the area of interest: no panning away, no zooming out past it */
  var AREA = V ? L.latLngBounds([29.2, 33.8], [33.6, 36.3])   /* historic Palestine */
               : L.latLngBounds([28.9, 33.6], [34.9, 39.6]);  /* Palestine, Jordan, Lebanon */
  map.setMaxBounds(AREA);
  map.options.maxBoundsViscosity = 1;
  function limitZoom() {
    var s = map.getSize();
    if (!s.x || !s.y) return;
    map.setMinZoom(map.getBoundsZoom(AREA, false));
  }
  map.on('resize', limitZoom);
  map.whenReady(limitZoom);

  var ATTR_OSM = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  var ARC = 'https://tiles.arcgis.com/tiles/jMnXlmCSqcY4Li2J/arcgis/rest/services/';
  var bases = {
    osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: ATTR_OSM, maxZoom: 19 }),
    p1940: L.tileLayer(ARC + 'ipsmap1940/MapServer/tile/{z}/{y}/{x}', { attribution: 'Palestine 1940, 1:20,000 &middot; IPS', maxZoom: 16 }),
    ltr1940: L.tileLayer(ARC + 'LandTransferZones/MapServer/tile/{z}/{y}/{x}', { attribution: 'Land Transfer Regulations 1940 &middot; IPS', maxZoom: 16 })
  };
  var base = bases.osm.addTo(map);
  baseSel.addEventListener('change', function () {
    map.removeLayer(base); base = bases[baseSel.value].addTo(map); if (base.bringToBack) base.bringToBack();
  });

  function styleFor(p, hover) {
    var on = state.sel === p.id;
    if (V) {
      // Village lands: pink areas, darker on hover, outlined in dark green when selected
      return { fillColor: '#b3205e', fillOpacity: on ? .95 : hover ? .9 : .7, color: on ? '#06281e' : '#7d1642', weight: on ? 2.5 : hover ? 1.5 : .8, opacity: 1 };
    }
    var r = 7 + (hover || on ? 2 : 0);
    var s = { radius: r, weight: on ? 3 : 1.5, opacity: 1, fillOpacity: 1, color: '#fff' };
    if (p.status === 'active') s.fillColor = '#06281e';
    else { s.fillColor = '#fff'; s.color = '#06281e'; s.weight = on ? 3 : 2; }
    if (on && p.status !== 'dismantled') s.color = '#06281e';
    return s;
  }

  map.createPane('lands').style.zIndex = 380;      // other village lands, under everything
  map.createPane('armistice').style.zIndex = 390;  // 1949 armistice lines, under the villages
  var layer = L.featureGroup().addTo(map);
  var markers = {};
  function tipHtml(p) {
    return '<span>' + p.name + '</span><span class="tip__ar" lang="ar" dir="rtl">' + p.ar + '</span><span class="tip__go">→</span>';
  }
  function wire(p, m, el) {
    if (!el || el._wired) return;
    el._wired = true;
    el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
    el.setAttribute('aria-label', p.name + ', ' + (V ? p.group + ' subdistrict' : p.group));
    el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openPanel(p, el); } });
  }
  function buildMarkers() {
    places.forEach(function (p) {
      var m;
      if (V) {
        m = L.geoJSON(p.feature, { style: function () { return styleFor(p); }, bubblingMouseEvents: false });
        var c = m.getBounds().getCenter(); p.lat = c.lat; p.lon = c.lng;
        m.bindTooltip(tipHtml(p), { className: 'tip', sticky: true, direction: 'top', offset: [0, -10], opacity: 1 });
        m.on('add', function () { m.eachLayer(function (l) { wire(p, m, l.getElement && l.getElement()); }); });
      } else {
        m = L.circleMarker([p.lat, p.lon], L.extend({ bubblingMouseEvents: false }, styleFor(p)));
        m.bindTooltip(tipHtml(p), { className: 'tip', direction: 'top', offset: [0, -8], opacity: 1 });
        m.on('add', function () { wire(p, m, m.getElement()); });
      }
      m.on('mouseover', function () { m.setStyle(styleFor(p, true)); });
      m.on('mouseout', function () { m.setStyle(styleFor(p)); });
      m.on('click', function (e) { L.DomEvent.stopPropagation(e); openPanel(p, e.originalEvent && e.originalEvent.target); });
      markers[p.id] = m;
    });
  }

  function fitAll() {
    var b = layer.getBounds();
    if (b.isValid()) map.fitBounds(b, { padding: [48, 48], maxZoom: 12 });
  }

  /* ---------- Legend ---------- */
  function renderLegend(list) {
    var html;
    if (V) {
      html = '<div class="legend__row"><span class="sw sw--village"></span>Villages destroyed in 1948<span class="legend__n">' + list.length + '</span></div>' +
             '<div class="legend__row"><span class="sw sw--armistice"></span>1949 Armistice Lines</div>';
    } else {
      var a = list.filter(function (p) { return p.status === 'active'; }).length;
      html = '<div class="legend__row"><span class="dot dot--active"></span>Active refugee camps<span class="legend__n">' + a + '</span></div>' +
             '<div class="legend__row"><span class="dot dot--dismantled"></span>Dismantled refugee camps<span class="legend__n">' + (list.length - a) + '</span></div>';
    }
    $('legend').innerHTML = html;
  }

  /* ---------- List: a sortable table, as on the live list pages ---------- */
  var COLS = V
    ? [{ k: 'name', t: 'Village name', w: '30%' }, { k: 'district', t: 'District', w: '20%' }, { k: 'group', t: 'Subdistrict', w: '20%' }, { k: 'pop', t: 'Population in 1944/45', w: '30%', num: true }]
    : [{ k: 'name', t: 'Camp name', w: '49%' }, { k: 'group', t: 'Country', w: '16%' }, { k: 'est', t: 'Year established', w: '18%', num: true }, { k: 'area', t: 'Area (dunums)', w: '9%', num: true }, { k: 'status', t: 'Status', w: '8%' }];
  state.sort = { k: 'name', dir: 1 };
  function cell(p, c) {
    if (c.k === 'name') return '<span class="ptab__n">' + p.name + '</span> <span class="ptab__ar" lang="ar" dir="rtl">' + p.ar + '</span>';
    if (c.k === 'status') return '<span class="dot dot--' + p.status + '" aria-hidden="true"></span>' + (p.status === 'active' ? 'Active' : 'Dismantled');
    var v = p[c.k];
    return v == null || v === '' ? '' : (c.num && c.k !== 'est' ? n(+v) : v);
  }
  function sorted(list) {
    var c = COLS.filter(function (x) { return x.k === state.sort.k; })[0], d = state.sort.dir;
    return list.slice().sort(function (a, b) {
      var x = a[c.k], y = b[c.k];
      if (x == null || x === '') return 1;          // empty values always last
      if (y == null || y === '') return -1;
      var r = c.num ? (+x) - (+y) : (c.k === 'name' ? key(x).localeCompare(key(y)) : String(x).localeCompare(String(y)));
      return (r || key(a.name).localeCompare(key(b.name))) * (r ? d : 1);
    });
  }
  function renderList(list) {
    var el = $('plist');
    var head = '<thead><tr>' + COLS.map(function (c) {
      var on = state.sort.k === c.k;
      return '<th scope="col" style="width:' + c.w + '" aria-sort="' + (on ? (state.sort.dir > 0 ? 'ascending' : 'descending') : 'none') + '">' +
        '<button type="button" class="ptab__sort' + (on ? ' is-on' : '') + '" data-k="' + c.k + '">' + c.t +
        '<span class="ptab__arr" aria-hidden="true">' + (on ? (state.sort.dir > 0 ? '↑' : '↓') : '↕') + '</span></button></th>';
    }).join('') + '</tr></thead>';
    var body = list.length
      ? sorted(list).map(function (p) {
          return '<tr class="prow" tabindex="0" data-id="' + p.id + '">' + COLS.map(function (c) { return '<td class="ptab__' + c.k + '">' + cell(p, c) + '</td>'; }).join('') + '</tr>';
        }).join('')
      : '<tr><td class="empty" colspan="' + COLS.length + '">No ' + (V ? 'villages' : 'camps') + ' match your search.</td></tr>';
    el.innerHTML = '<div class="ptab__wrap"><table class="ptab"><caption class="visually-hidden">' + (V ? 'Villages destroyed during the Nakba' : 'Refugee camps') +
      ', click a column title to sort</caption>' + head + '<tbody>' + body + '</tbody></table></div>';
  }
  $('plist').addEventListener('click', function (e) {
    var s = e.target.closest('.ptab__sort');
    if (!s) return;
    state.sort = { k: s.dataset.k, dir: state.sort.k === s.dataset.k ? -state.sort.dir : 1 };
    renderList(visible());
    var again = $('plist').querySelector('.ptab__sort[data-k="' + s.dataset.k + '"]');
    if (again && e.detail === 0) again.focus(); // keep focus for keyboard users only
  });
  $('plist').addEventListener('keydown', function (e) {
    var r = e.target.closest('tr.prow');
    if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPanel(byId(+r.dataset.id), r); }
  });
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
    if (mode === 'map') setTimeout(function () { map.invalidateSize(); limitZoom(); }, 0);
  }
  segBtns.forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });


  /* ---------- Panel content ---------- */
  function head(p, kind) {
    return '<p class="pp__kind">' + kind + '</p>' +
      '<h2 id="pp-title">' + p.name + '</h2>' +
      '<p class="pp__ar" lang="ar" dir="rtl">' + p.ar + '</p>';
  }
  function dl(rows, cls) {
    return '<dl class="meta' + (cls ? ' ' + cls : '') + '">' + rows.map(function (m) { return '<div><dt>' + m[0] + '</dt><dd>' + m[1] + '</dd></div>'; }).join('') + '</dl>';
  }
  function n(x) { return x.toLocaleString('en'); }

  function villageBody(p) {
    return head(p, '<span class="sw sw--village" aria-hidden="true"></span>Village') +
      '<figure class="pp__fig">' + PH + '</figure>' +
      dl([['District', p.district || '—'], ['Subdistrict', p.group || '—'], ['Population (1944/45)', p.pop != null ? n(p.pop) : '—']]);
  }


  function campBody(p, kind) {
    return head(p, kind) +
      dl([['Country', p.group], ['Year established', p.est], ['Area', n(p.area) + ' dunums'], ['Status', p.status === 'active' ? 'Active' : 'Dismantled']]);
  }


  /* ---------- Panel ---------- */
  var panel = $('place'), lastFocus = null;
  function openPanel(p, from) {
    var prev = state.sel;
    state.sel = p.id;
    if (prev != null && markers[prev]) markers[prev].setStyle(styleFor(byId(prev)));
    markers[p.id].setStyle(styleFor(p)); markers[p.id].bringToFront(); markers[p.id].closeTooltip();
    lastFocus = from || document.activeElement;

    var kind = V ? '<span class="dot" aria-hidden="true"></span>Village' : '<span class="dot dot--' + p.status + '" aria-hidden="true"></span>' + (p.status === 'active' ? 'Active' : 'Dismantled') + ' refugee camp';
    $('pp-body').innerHTML = (V ? villageBody(p) : campBody(p, kind)) +
      '<div class="pp__act"><a class="ev-open" href="' + (V ? 'places-village-page.html' : 'places-camp-page.html') + '">Open ' + (V ? 'village' : 'camp') + ' page ' + ARROW + '</a></div>';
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
  // Prototype: the place pages and About pages are not linked, so empty links do nothing
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href="#"]'); if (a) e.preventDefault(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
  document.addEventListener('click', function (e) {
    if (!panel.classList.contains('is-open')) return;
    if (panel.contains(e.target) || e.target.closest('.leaflet-interactive, .prow, .leaflet-control')) return;
    closePanel();
  });
  map.on('click', closePanel);

  /* ---------- Start ---------- */
  function start(list) {
    setPlaces(list); fillGroups(); buildMarkers(); render(true);
  }
  function geojson(url, params) {
    var q = L.extend({ where: '1=1', outSR: 4326, f: 'geojson', geometryPrecision: 5 }, params);
    return fetch(url + '?' + new URLSearchParams(q)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  if (!V) {
    start(PLACES.camps.map(function (r) {
      return { name: r[0], ar: r[1], group: r[2], lat: r[3], lon: r[4], status: r[5], est: r[6], area: r[7], node: r[8] };
    }));
  } else {
    var loading = $('loading');
    loading.hidden = false;
    map.setView([31.9, 35.0], 8);
    fillGroups();
    geojson(ARMISTICE_URL, { outFields: 'Name_1', maxAllowableOffset: .0005 }).then(function (gj) {
      L.geoJSON(gj, { pane: 'armistice', interactive: false,
        style: { fillColor: '#4ca487', fillOpacity: .3, color: '#06281e', weight: 2, opacity: 1 } }).addTo(map);
    }).catch(function () {});
    geojson(VILLAGES_URL, {
      outFields: 'Is_atr_village,Village_atr_en,Village_English,IPS_Village_Na,village_ar,village_ar_with_marks,village_atr_ar,district_atr_en,subdistrict_atr_en,Avg__Elevation,TotalPopulation,Occupation_Date,Atr_NodeID_en',
      resultRecordCount: 2000, maxAllowableOffset: .0002 // simplified shapes (about 20 m) so the map loads faster
    }).then(function (gj) {
      var atr = [], other = [];
      gj.features.forEach(function (f) { (f.properties.Is_atr_village > 0 ? atr : other).push(f); });
      // Other village lands: thin outlines for context, not clickable
      // Other villages (not destroyed): thin outlines with a hover label, no panel
      var LAND = { fillColor: '#fff', fillOpacity: .35, color: '#06281e', weight: .5, opacity: .5 };
      L.geoJSON({ type: 'FeatureCollection', features: other }, { pane: 'lands', style: LAND,
        onEachFeature: function (f, l) {
          var a = f.properties, nm = a.IPS_Village_Na || a.Village_atr_en || title(a.Village_English), ar = a.village_ar_with_marks || a.village_atr_ar || a.village_ar || '';
          if (!nm && !ar) return;
          l.bindTooltip('<span>' + (nm || '') + '</span>' + (ar ? '<span class="tip__ar" lang="ar" dir="rtl">' + ar + '</span>' : ''),
            { className: 'tip', sticky: true, direction: 'top', offset: [0, -10], opacity: 1 });
          l.on('mouseover', function () { l.setStyle({ weight: 1.5, opacity: 1, fillOpacity: .55 }); });
          l.on('mouseout', function () { l.setStyle(LAND); });
        } }).addTo(map);
      loading.hidden = true;
      start(atr.filter(function (f) { return f.properties.Village_atr_en || f.properties.Village_English; }).map(function (f) {
        var a = f.properties;
        return { name: a.Village_atr_en || a.Village_English || '—', ar: a.village_ar_with_marks || a.village_atr_ar || '',
          group: title(a.subdistrict_atr_en), district: title(a.district_atr_en), elev: a.Avg__Elevation, pop: a.TotalPopulation,
          occ: a.Occupation_Date, node: a.Atr_NodeID_en, feature: f };
      }));
    }).catch(function () {
      loading.classList.add('is-error');
      loading.innerHTML = 'The villages could not be loaded. Check the connection and reload the page.';
    });
  }
})();
