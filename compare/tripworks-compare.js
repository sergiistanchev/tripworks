/* TripWorks compare pages (/compare/<slug>) — CMS template helpers.
   Webflow holds the structure and all copy (Compares + Compare Rows collections).
   This file only: sorts the single rows list into its three groups, styles status pills,
   fills competitor labels and icons, adds the FAQPage schema. */
(function () {
  'use strict';

  var GROUPS = { 'growth tools': 'growth', 'build and ai': 'build', 'integration': 'integration' };
  var STATUS = {
    'built in': 'is-built',
    'partial': 'is-partial',
    'through partners': 'is-partners',
    'not offered': 'is-none'
  };
  var SVG = {
    spark: '<svg viewBox="0 0 16 16" width="100%" height="100%" fill="currentColor" aria-hidden="true"><path d="M8 0c.4 3.9 2.1 5.6 6 6-3.9.4-5.6 2.1-6 6-.4-3.9-2.1-5.6-6-6 3.9-.4 5.6-2.1 6-6Z" transform="translate(0 2)"/></svg>',
    check: '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 6.3 4.8 8.8 9.8 3.4"/></svg>',
    half: '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 1.4a4.6 4.6 0 0 1 0 9.2Z" fill="currentColor"/></svg>',
    link: '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M5 7 7 5"/><path d="M6.3 3.2 7.4 2.1a2.1 2.1 0 0 1 3 3L9.3 6.2"/><path d="M5.7 8.8 4.6 9.9a2.1 2.1 0 0 1-3-3l1.1-1.1"/></svg>',
    dash: '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 6h6"/></svg>'
  };
  var ICON_FOR = { 'is-built': 'check', 'is-partial': 'half', 'is-partners': 'link', 'is-none': 'dash' };

  var CSS = [
    '.compare-status svg{flex:none;display:block}',
    '.compare-choose_rich ul{list-style:none;margin:0;padding:0}',
    '.compare-choose_rich li{position:relative;margin:0;padding:0.875rem 0 0.875rem 1.875rem;border-top:1px solid #e3e6ee;line-height:1.5}',
    '.compare-choose_rich li:first-child{border-top:0;padding-top:0.25rem}',
    '.compare-choose_rich li:first-child::before{top:0.375rem}',
    '.compare-choose_rich li::before{content:"";position:absolute;left:0;top:1.0625rem;width:1.125rem;height:1.125rem;border-radius:999px;background:#eef0f4 url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 12 12\'%3E%3Cpath d=\'M3 6.3l2 2 4-4.6\' fill=\'none\' stroke=\'%2344464b\' stroke-width=\'1.6\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E") center/0.75rem no-repeat}',
    '.compare-choose_card.is-tripworks .compare-choose_rich{color:#fff}',
    '.compare-choose_card.is-tripworks .compare-choose_rich li{border-top-color:rgba(255,255,255,0.18)}',
    '.compare-choose_card.is-tripworks .compare-choose_rich li::before{background-color:#3355ff;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 12 12\'%3E%3Cpath d=\'M3 6.3l2 2 4-4.6\' fill=\'none\' stroke=\'%23ffffff\' stroke-width=\'1.6\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")}',
    '.compare-table_list-slot .w-dyn-items,.compare-table_list-slot [role="list"]{display:block}',
    '.compare-table_list-slot .w-dyn-empty{display:none}'
  ].join('\n');

  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function competitorName() {
    var parts = $$('.compare-hero_crumb-current .compare-inline');
    var last = parts[parts.length - 1];
    return txt(last) || txt($('.compare-choose_brand:not(.is-tripworks)'));
  }

  function sortRows() {
    var slots = {};
    $$('[data-slot-list]').forEach(function (s) { slots[s.getAttribute('data-slot-list')] = s; });
    var lists = {};
    function listFor(key) {
      if (lists[key]) return lists[key];
      var slot = slots[key];
      if (!slot) return null;
      var existing = $('.w-dyn-items', slot);
      if (existing) { lists[key] = existing; return existing; }
      var wrap = document.createElement('div');
      wrap.className = 'w-dyn-list';
      var list = document.createElement('div');
      list.className = 'w-dyn-items';
      list.setAttribute('role', 'list');
      wrap.appendChild(list);
      slot.appendChild(wrap);
      lists[key] = list;
      return list;
    }
    $$('[data-tw-group]').forEach(function (k) {
      var key = GROUPS[txt(k).toLowerCase()];
      var item = k.closest('.w-dyn-item') || k.closest('.compare-table_row');
      if (!key || !item) return;
      var list = listFor(key);
      if (list && item.parentNode !== list) list.appendChild(item);
    });
  }

  function styleStatus() {
    $$('[data-tw-status], .compare-legend .compare-status').forEach(function (el) {
      var label = txt(el);
      var cls = STATUS[label.toLowerCase()];
      if (!cls) return;
      Object.keys(ICON_FOR).forEach(function (c) { el.classList.remove(c); });
      el.classList.add(cls);
      if (!el.querySelector('svg')) {
        el.innerHTML = SVG[ICON_FOR[cls]] + '<span>' + label + '</span>';
      }
    });
  }

  function fillNames(name) {
    if (!name) return;
    $$('[data-tw-competitor-label]').forEach(function (el) { el.textContent = name; });
    // CTA subheading: "Bring an export…" → "Bring a <Name> export…"
    $$('p, div').forEach(function (el) {
      if (el.children.length) return;
      var t = el.textContent;
      if (t && t.indexOf('Bring an export') === 0) el.textContent = t.replace('Bring an export', 'Bring a ' + name + ' export');
    });
  }

  function fillIcons() {
    $$('[data-tw-icon="spark"]').forEach(function (el) { if (!el.firstElementChild) el.innerHTML = SVG.spark; });
  }

  function faqSchema() {
    var items = $$('.compare-faq_item').map(function (it) {
      var q = txt($('.compare-faq_question', it)), a = txt($('.compare-faq_answer', it));
      return q && a ? { '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } } : null;
    }).filter(Boolean);
    if (!items.length || $('script[data-tw-faq-schema]')) return;
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.setAttribute('data-tw-faq-schema', '');
    s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items });
    document.head.appendChild(s);
  }

  function init() {
    if (!$('[data-tw-compare-table]')) return;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    sortRows();
    styleStatus();
    fillNames(competitorName());
    fillIcons();
    faqSchema();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
