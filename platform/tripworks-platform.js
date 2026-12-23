/**
 * TripWorks Platform page (/platform)
 * Webflow holds the structure and look (platform2_* classes); this file adds motion.
 *
 * Hooks:
 * - [data-tw-parallax]            visual wrapper (photo + front UI)
 *   > [data-tw-parallax-img]      photo inside an overflow-hidden frame: slow inner parallax
 *   > [data-tw-parallax-front]    front UI card floating above the photo: faster, opposite drift
 * - Count-up stat numbers on scroll ([data-tw-count] and stat value classes; data-tw-count="off" to skip)
 * - [data-tw-faq-item] / [data-tw-faq-q] / .faq1_answer: accordion, one open at a time
 *
 * Respects prefers-reduced-motion. No dependencies.
 */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initParallax() {
    var wraps = Array.prototype.slice.call(document.querySelectorAll('[data-tw-parallax]'));
    if (!wraps.length || reduce) return;

    var items = wraps.map(function (w) {
      var img = w.querySelector('[data-tw-parallax-img]');
      if (img) {
        img.style.willChange = 'transform';
        img.style.transform = 'scale(1.14)';
      }
      var front = w.querySelector('[data-tw-parallax-front]');
      if (front) front.style.willChange = 'transform';
      return { w: w, img: img, front: front, on: false };
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        items.forEach(function (it) { if (it.w === e.target) it.on = e.isIntersecting; });
      });
      tick();
    }, { rootMargin: '10% 0px' });
    items.forEach(function (it) { io.observe(it.w); });

    var queued = false;
    function tick() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        var vh = window.innerHeight;
        items.forEach(function (it) {
          if (!it.on) return;
          var r = it.w.getBoundingClientRect();
          // -1 when the wrapper enters at the bottom, +1 when it leaves at the top
          var p = Math.max(-1, Math.min(1, ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2)));
          if (it.img) it.img.style.transform = 'translate3d(0,' + (p * 6).toFixed(2) + '%,0) scale(1.14)';
          if (it.front) it.front.style.transform = 'translate3d(0,' + (p * 48).toFixed(1) + 'px,0)';
        });
      });
    }
    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', tick);
    tick();
  }

  function initFaq() {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-tw-faq-item]'));
    items.forEach(function (item) {
      var q = item.querySelector('[data-tw-faq-q]');
      var a = item.querySelector('.faq1_answer');
      if (!q || !a) return;
      a.style.overflow = 'hidden';
      a.style.height = '0px';
      a.style.transition = 'height .3s ease';
      q.setAttribute('role', 'button');
      q.setAttribute('tabindex', '0');
      q.setAttribute('aria-expanded', 'false');
      function toggle() {
        var open = item.classList.contains('is-open');
        items.forEach(function (o) {
          var oa = o.querySelector('.faq1_answer');
          o.classList.remove('is-open');
          if (oa) oa.style.height = '0px';
          var oq = o.querySelector('[data-tw-faq-q]');
          if (oq) oq.setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          item.classList.add('is-open');
          a.style.height = a.scrollHeight + 'px';
          q.setAttribute('aria-expanded', 'true');
        }
      }
      q.addEventListener('click', toggle);
      q.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
  }

  // Count-up numbers: [data-tw-count] plus the stat value classes used across the site.
  // Parses "prefix + number + suffix" (e.g. "+31%", "3.2x", "$232K+", "~$1.1M") and animates
  // from 0 the first time the number scrolls into view. Values with more than one number
  // (e.g. "60% -> 83%") are left as they are.
  function initCounters() {
    var sel = '[data-tw-count],.platform2_proof-value,.customers2_band-value,.casestudy2_stat-value,.platform2_visual-stat-value';
    var els = Array.prototype.slice.call(document.querySelectorAll(sel));
    if (!els.length || !('IntersectionObserver' in window)) return;
    var items = [];
    els.forEach(function (el) {
      if (el.getAttribute('data-tw-count') === 'off') return;
      var txt = (el.textContent || '').trim();
      var m = txt.match(/^([^\d]*?)(\d[\d,]*(?:\.\d+)?)([^\d]*)$/);
      if (!m) return;
      var raw = m[2].replace(/,/g, '');
      var target = parseFloat(raw);
      if (!isFinite(target) || target === 0) return;
      var dec = (raw.split('.')[1] || '').length;
      var comma = m[2].indexOf(',') > -1;
      items.push({ el: el, pre: m[1], suf: m[3], target: target, dec: dec, comma: comma, done: false });
    });
    if (!items.length) return;
    function fmt(it, v) {
      var s = v.toFixed(it.dec);
      if (it.comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return it.pre + s + it.suf;
    }
    if (reduce) return;
    items.forEach(function (it) {
      var w = it.el.getBoundingClientRect().width;
      if (w) it.el.style.minWidth = Math.ceil(w) + 'px';
      it.el.textContent = fmt(it, 0);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var it = items.filter(function (x) { return x.el === e.target; })[0];
        if (!it || it.done) return;
        it.done = true; io.unobserve(it.el);
        var start = null, dur = 1400;
        function step(t) {
          if (start === null) start = t;
          var p = Math.min(1, (t - start) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          it.el.textContent = fmt(it, it.target * eased);
          if (p < 1) requestAnimationFrame(step); else it.el.textContent = fmt(it, it.target);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    items.forEach(function (it) { io.observe(it.el); });
  }

  function init() { initParallax(); initFaq(); initCounters(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
