// DealHound — renders the checked deals from deals.js. No network request:
// all data is local, all filtering happens in the browser.
(function () {
  'use strict';

  var DATA = window.DEALS;
  var deals = DATA.deals.slice();

  var money = function (n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  var pct = function (d) { return Math.round((1 - d.sale / d.usual) * 100); };
  var saving = function (d) { return d.usual - d.sale; };
  var verdict = function (d) {
    var p = pct(d);
    if (p >= 40) return { label: 'REAL DEAL', cls: 'v-real' };
    if (p >= 25) return { label: 'GOOD DEAL', cls: 'v-good' };
    if (p >= 15) return { label: 'OK', cls: 'v-ok' };
    return { label: 'WEAK', cls: 'v-weak' };
  };

  // Original category glyphs: simple inline SVGs drawn for this site.
  var GLYPHS = {
    'TVs': '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    'Audio': '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="13" width="5" height="7" rx="2"/><rect x="17" y="13" width="5" height="7" rx="2"/></svg>',
    'Computing': '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
    'Gaming': '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 8h10a5 5 0 0 1 5 5v1a3 3 0 0 1-5.4 1.8L15 14H9l-1.6 1.8A3 3 0 0 1 2 14v-1a5 5 0 0 1 5-5Z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="11.5" r="0.6" fill="currentColor"/><circle cx="18" cy="13.5" r="0.6" fill="currentColor"/></svg>',
    'Smart Home': '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11 12 4l9 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/></svg>',
    'Kitchen & Home': '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10h16v2a8 8 0 0 1-16 0v-2Z"/><path d="M8 10V6h8v4M12 14v3"/></svg>',
    'Tablets & E-Readers': '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M10 17.5h4"/></svg>'
  };

  var $ = function (id) { return document.getElementById(id); };
  var qEl = $('q'), storeEl = $('store'), mindiscEl = $('mindisc'),
      verdictEl = $('verdict'), sortEl = $('sort'),
      catsEl = $('cats'), gridEl = $('deals'), countEl = $('count'),
      emptyEl = $('empty');

  // ---- summary stats, computed from the data ----
  var totalSaving = deals.reduce(function (s, d) { return s + saving(d); }, 0);
  var pcts = deals.map(pct).sort(function (a, b) { return a - b; });
  var median = pcts[Math.floor(pcts.length / 2)];
  var realCount = deals.filter(function (d) { return pct(d) >= 40; }).length;
  var stores = Array.from(new Set(deals.map(function (d) { return d.store; }))).sort();
  var categories = Array.from(new Set(deals.map(function (d) { return d.category; })));

  $('stats').innerHTML =
    '<div><dt>Deals checked</dt><dd>' + deals.length + '</dd></div>' +
    '<div><dt>Stores</dt><dd>' + stores.length + '</dd></div>' +
    '<div><dt>Real deals (40%+ off)</dt><dd>' + realCount + '</dd></div>' +
    '<div><dt>Median discount</dt><dd>' + median + '%</dd></div>' +
    '<div><dt>Total savings</dt><dd>' + money(totalSaving) + '</dd></div>';

  $('checked-line').textContent =
    'Prices checked on the live web on 28 Nov 2026, 09:20–09:35 WAT (08:20–08:35 UTC). ' +
    'Sale ends vary by store — most run through Cyber Monday, 30 Nov 2026.';

  // ---- filter controls ----
  stores.forEach(function (s) {
    var o = document.createElement('option');
    o.value = s; o.textContent = s; storeEl.appendChild(o);
  });

  var activeCat = '';
  categories.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = c;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      activeCat = (activeCat === c) ? '' : c;
      syncChips(); apply();
    });
    catsEl.appendChild(b);
  });
  function syncChips() {
    Array.prototype.forEach.call(catsEl.children, function (b) {
      b.setAttribute('aria-pressed', String(b.textContent === activeCat));
    });
  }

  // Hash state so a view can be linked: #cat=TVs&q=airpods&sort=saving
  function readHash() {
    var h = new URLSearchParams(location.hash.slice(1));
    if (h.get('cat')) activeCat = h.get('cat');
    if (h.get('q') !== null) qEl.value = h.get('q');
    if (h.get('store')) storeEl.value = h.get('store');
    if (h.get('mindisc')) mindiscEl.value = h.get('mindisc');
    if (h.get('verdict')) verdictEl.value = h.get('verdict');
    if (h.get('sort')) sortEl.value = h.get('sort');
    syncChips();
  }

  function filtered() {
    var q = qEl.value.trim().toLowerCase();
    var min = Number(mindiscEl.value);
    var vmin = verdictEl.value;
    var list = deals.filter(function (d) {
      if (activeCat && d.category !== activeCat) return false;
      if (storeEl.value && d.store !== storeEl.value) return false;
      if (pct(d) < min) return false;
      if (vmin === 'REAL DEAL' && pct(d) < 40) return false;
      if (vmin === 'GOOD DEAL' && pct(d) < 25) return false;
      if (vmin === 'OK' && pct(d) < 15) return false;
      if (q) {
        var hay = (d.product + ' ' + d.brand + ' ' + d.store + ' ' + d.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var s = sortEl.value;
    list.sort(function (a, b) {
      if (s === 'discount') return pct(b) - pct(a);
      if (s === 'saving') return saving(b) - saving(a);
      if (s === 'price-asc') return a.sale - b.sale;
      if (s === 'price-desc') return b.sale - a.sale;
      return 0;
    });
    return list;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function render(list) {
    gridEl.innerHTML = list.map(function (d) {
      var v = verdict(d);
      return '<article class="card">' +
        '<div class="card-top"><span class="glyph" aria-hidden="true">' + (GLYPHS[d.category] || '') + '</span>' +
        '<span class="badge ' + v.cls + '">' + v.label + '</span></div>' +
        '<h3>' + esc(d.product) + '</h3>' +
        '<p class="meta">' + esc(d.brand) + ' · ' + esc(d.category) + ' · ' + esc(d.store) + '</p>' +
        '<p class="prices"><span class="sale">' + money(d.sale) + '</span>' +
        '<span class="usual">' + money(d.usual) + '</span>' +
        '<span class="save">Save ' + money(saving(d)) + ' (' + pct(d) + '% off)</span></p>' +
        '<p class="note">' + esc(d.note) + '</p>' +
        '<p class="checked">Price checked 28 Nov 2026, 09:20–09:35 WAT.</p>' +
        '<p class="source">Source: ' + esc(d.source) + '</p>' +
        '<a class="store-link" href="' + esc(d.link) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + ' ↗</a>' +
        '</article>';
    }).join('');
    countEl.textContent = list.length === deals.length
      ? 'Showing all ' + deals.length + ' checked deals.'
      : 'Showing ' + list.length + ' of ' + deals.length + ' deals.';
    emptyEl.hidden = list.length !== 0;
  }

  function apply() { render(filtered()); }

  [qEl, storeEl, mindiscEl, verdictEl, sortEl].forEach(function (el) {
    el.addEventListener('input', apply);
    el.addEventListener('change', apply);
  });

  readHash();
  apply();
  window.__shotReady = true;
})();
