/* Village and camp pages: the small map in the head, image placeholders, the sidebar fold (desktop)
   and the two bottom drawers (mobile), as on the biography page. Needs Leaflet 1.9.
   <div class="pmap" id="pmap" data-lat data-lon data-zoom [data-village]> sets the map; data-village loads
   the village's lands from IPS's map service, as on the live page. */
(function () {
  var PH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>';

  /* Image placeholders: <div class="ph" data-label="..."></div>, and <div class="photos" data-n="10"></div> */
  document.querySelectorAll('.photos[data-n]').forEach(function (g) {
    for (var i = 0; i < +g.dataset.n; i++) {
      var a = document.createElement('a'); a.href = 'media-page.html'; a.className = 'ph'; a.setAttribute('aria-label', 'Photograph ' + (i + 1));
      g.appendChild(a);
    }
  });
  document.querySelectorAll('.ph').forEach(function (el) {
    if (el.children.length) return;
    var label = el.dataset.label;
    el.innerHTML = '<span>' + PH_ICON + (label ? label : '') + '</span>';
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });

  /* Head map */
  var el = document.getElementById('pmap');
  if (el && window.L) {
    var lat = +el.dataset.lat, lon = +el.dataset.lon, zoom = +el.dataset.zoom || 13;
    var map = L.map(el, { zoomControl: false, scrollWheelZoom: false, attributionControl: true }).setView([lat, lon], zoom);
    L.control.zoom({ position: 'topright' }).addTo(map);
    var ARC = 'https://tiles.arcgis.com/tiles/jMnXlmCSqcY4Li2J/arcgis/rest/services/';
    var bases = {
      p1940: L.tileLayer(ARC + 'ipsmap1940/MapServer/tile/{z}/{y}/{x}', { attribution: 'Palestine 1940, 1:20,000 &middot; IPS', maxZoom: 16 }),
      osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19 })
    };
    var sel = el.querySelector('.pmap__base');
    var current = bases[sel ? sel.value : 'osm'].addTo(map);
    if (sel) {
      L.DomEvent.disableClickPropagation(sel);
      sel.addEventListener('change', function () { map.removeLayer(current); current = bases[sel.value].addTo(map); });
    }
    L.marker([lat, lon], { icon: L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [14, 14], iconAnchor: [7, 7] }), keyboard: false, interactive: false }).addTo(map);

    var village = el.dataset.village;
    if (village) {
      var url = 'https://services8.arcgis.com/jMnXlmCSqcY4Li2J/arcgis/rest/services/palQuest_geoservice/FeatureServer/2/query' +
        '?where=' + encodeURIComponent("Village_atr_en='" + village.replace(/'/g, "''") + "'") +
        '&outFields=Village_atr_en&outSR=4326&f=geojson';
      fetch(url).then(function (r) { return r.json(); }).then(function (gj) {
        if (!gj.features || !gj.features.length) return;
        var lay = L.geoJSON(gj, { style: { color: '#b3205e', weight: 1.5, fillColor: '#b3205e', fillOpacity: .45 }, interactive: false }).addTo(map);
        map.fitBounds(lay.getBounds(), { padding: [24, 24], maxZoom: 14 });
      }).catch(function () { /* keep the marker only */ });
    }
  }

  /* Villages of origin (camp page): <div class="omap" data-villages="'Amqa|Ijzim">. The villages' lands load live from
     IPS's map service and get a tooltip, in the villages map's style. Clicking a village will open its page (not wired yet). */
  var om = document.querySelector('.omap[data-villages]');
  if (om && window.L) {
    var names = om.dataset.villages.split('|');
    var omap = L.map(om, { zoomControl: false, scrollWheelZoom: false }).setView([32.6, 35.1], 9);
    L.control.zoom({ position: 'topright' }).addTo(omap);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19 }).addTo(omap);
    var where = 'Village_atr_en IN (' + names.map(function (n) { return "'" + n.replace(/'/g, "''") + "'"; }).join(',') + ')';
    var q = 'https://services8.arcgis.com/jMnXlmCSqcY4Li2J/arcgis/rest/services/palQuest_geoservice/FeatureServer/2/query' +
      '?where=' + encodeURIComponent(where) + '&outFields=Village_atr_en,village_atr_ar,district_atr_en,subdistrict_atr_en&outSR=4326&f=geojson';
    var VSTYLE = { color: '#b3205e', weight: 1, fillColor: '#b3205e', fillOpacity: .7 };
    var title = function (t) { return (t || '').toLowerCase().replace(/(^|[\s(-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); };
    fetch(q).then(function (r) { return r.json(); }).then(function (gj) {
      if (!gj.features || !gj.features.length) return;
      var lay = L.geoJSON(gj, {
        style: function () { return VSTYLE; },
        onEachFeature: function (f, l) {
          var p = f.properties;
          l.bindTooltip('<span>' + p.Village_atr_en + '</span>' + (p.village_atr_ar ? '<span class="tip__ar" lang="ar" dir="rtl">' + p.village_atr_ar + '</span>' : '') +
            '<span class="tip__sub">' + [title(p.subdistrict_atr_en), title(p.district_atr_en)].filter(function (v, i, a) { return v && a.indexOf(v) === i; }).join(', ') + '</span>',
            { className: 'tip', sticky: true, direction: 'top', offset: [0, -10], opacity: 1 });
          l.on('mouseover', function () { l.setStyle({ fillOpacity: .9 }); });
          l.on('mouseout', function () { l.setStyle({ fillOpacity: .7 }); });
        }
      }).addTo(omap);
      omap.fitBounds(lay.getBounds(), { padding: [40, 40], maxZoom: 12 });
    }).catch(function () { /* the map stays on the area */ });
  }

  /* Sidebar fold (desktop) */
  var bodyEl = document.querySelector('.body');
  var railBtn = document.querySelector('.rail__btn');
  if (railBtn) railBtn.addEventListener('click', function () {
    var collapsed = bodyEl.classList.toggle('is-collapsed');
    railBtn.setAttribute('aria-expanded', String(!collapsed));
    railBtn.setAttribute('aria-label', collapsed ? 'Show data and related content' : 'Hide data and related content');
  });

  /* Mobile: two drawers pinned to the bottom, one for the data and one for related content */
  var mq = window.matchMedia('(max-width: 960px)');
  var side = document.getElementById('side');
  if (!side) return;
  var tabs = side.querySelectorAll('.side__tab');
  var drawers = { data: document.getElementById('side-data'), related: document.getElementById('side-rel') };
  var relScrim = document.getElementById('rel-scrim');
  var openTab = null;
  function setDrawer(name) {
    if (name) side.dataset.open = name; else delete side.dataset.open;
    relScrim.classList.toggle('is-open', !!name);
    tabs.forEach(function (t) { t.setAttribute('aria-expanded', String(t.dataset.drawer === name)); });
    Object.keys(drawers).forEach(function (k) { drawers[k].inert = mq.matches && k !== name; });
    if (name) drawers[name].scrollTop = 0;
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      openTab = t;
      setDrawer(side.dataset.open === t.dataset.drawer ? null : t.dataset.drawer);
    });
  });
  relScrim.addEventListener('click', function () { setDrawer(null); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && side.dataset.open) { setDrawer(null); if (openTab) openTab.focus(); }
  });
  mq.addEventListener('change', function () { setDrawer(null); });
  setDrawer(null);
})();
