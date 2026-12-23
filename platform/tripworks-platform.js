/**
 * TripWorks Platform page (/platform)
 * Webflow holds the structure and look (platform2_* classes); this file adds motion.
 *
 * Hooks:
 * - [data-tw-parallax]            visual wrapper (photo + front UI)
 *   > [data-tw-parallax-img]      photo inside an overflow-hidden frame: slow inner parallax
 *   > [data-tw-parallax-front]    front UI card floating above the photo: faster, opposite drift
 * - Count-up stat numbers on scroll ([data-tw-count] and stat value classes; data-tw-count="off" to skip)
 * - App showcase: accordion that switches phone screens ([data-tw-app], see initAppShowcase); a white card floats to the open item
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

  // FAQ: same behaviour and look as the Studio page (studio/tripworks-studio.js).
  // [data-tw-faq-item] > [data-tw-faq-q] (+ .faq1_icon-wrapper[data-tw-icon="plus"]) and .faq1_answer.
  // One open at a time, all closed at start, plus icon turns into an X when open.
  var FAQ_CSS = '[data-tw-faq-item] .faq1_answer{height:0;overflow:hidden;transition:height .35s cubic-bezier(.2,.7,.2,1)}' +
    '[data-tw-faq-item] .faq1_icon-wrapper{justify-content:center;align-items:center;transition:transform .3s cubic-bezier(.2,.7,.2,1)}' +
    '[data-tw-faq-item].is-open .faq1_icon-wrapper{transform:rotate(45deg)}';
  var PLUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

  function initFaq() {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-tw-faq-item]'));
    if (!items.length) return;
    if (!document.getElementById('tw-faq-css')) {
      var st = document.createElement('style'); st.id = 'tw-faq-css'; st.textContent = FAQ_CSS; document.head.appendChild(st);
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-tw-icon="plus"]'), function (el) {
      if (!el.innerHTML.trim()) el.innerHTML = PLUS;
    });
    function openIt(it) {
      var a = it.querySelector('.faq1_answer');
      it.classList.add('is-open');
      it.querySelector('[data-tw-faq-q]').setAttribute('aria-expanded', 'true');
      a.style.height = a.scrollHeight + 'px';
      setTimeout(function () { if (it.classList.contains('is-open')) a.style.height = 'auto'; }, 360);
    }
    function close(it) {
      var a = it.querySelector('.faq1_answer');
      a.style.height = a.scrollHeight + 'px';
      void a.offsetHeight;
      it.classList.remove('is-open');
      it.querySelector('[data-tw-faq-q]').setAttribute('aria-expanded', 'false');
      a.style.height = '0px';
    }
    items.forEach(function (it, i) {
      var q = it.querySelector('[data-tw-faq-q]');
      var a = it.querySelector('.faq1_answer');
      if (!q || !a) return;
      q.setAttribute('role', 'button');
      q.setAttribute('tabindex', '0');
      q.setAttribute('aria-expanded', 'false');
      a.id = a.id || 'tw-faq-' + i;
      q.setAttribute('aria-controls', a.id);
      a.style.height = '0px';
      function toggle() {
        var open = !it.classList.contains('is-open');
        items.forEach(function (o) { if (o !== it && o.classList.contains('is-open')) close(o); });
        open ? openIt(it) : close(it);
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

  // App showcase: accordion on the left switches the phone screen on the right.
  // [data-tw-app] wraps it all. Items: [data-tw-app-item] containing [data-tw-app-q] (the button),
  // [data-tw-app-panel] (collapsible text) and optional [data-tw-app-progress] (bar).
  // Screens: [data-tw-app-screen] stacked inside the phone, in the same order as the items.
  // The screen change is an iOS-style push: new screen slides in from the right while the old one
  // shifts left and dims. Auto-advances every 5s while in view; stops once someone clicks.
  function initAppShowcase() {
    Array.prototype.slice.call(document.querySelectorAll('[data-tw-app]')).forEach(function (root) {
      var items = Array.prototype.slice.call(root.querySelectorAll('[data-tw-app-item]'));
      var screens = Array.prototype.slice.call(root.querySelectorAll('[data-tw-app-screen]'));
      if (!items.length || !screens.length) return;
      var ease = 'cubic-bezier(.32,.72,0,1)', dur = reduce ? 0 : 520, cur = -1, timer = null, auto = !reduce, inView = false, PERIOD = 5000;
      screens.forEach(function (s, i) {
        s.style.position = 'absolute'; s.style.top = '0'; s.style.left = '0'; s.style.width = '100%'; s.style.height = '100%';
        s.style.willChange = 'transform, opacity';
        s.style.transform = i === 0 ? 'translateX(0)' : 'translateX(100%)';
        s.style.zIndex = i === 0 ? '2' : '1';
        s.style.boxShadow = '-12px 0 24px rgba(1,19,109,.08)';
      });
      items.forEach(function (it) {
        var p = it.querySelector('[data-tw-app-panel]');
        if (p) { p.style.overflow = 'hidden'; p.style.height = '0px'; p.style.transition = 'height .4s ' + ease; }
        var bar = it.querySelector('[data-tw-app-progress]');
        if (bar) { bar.style.transformOrigin = 'left center'; bar.style.transform = 'scaleX(0)'; }
      });
      // White card that floats to the active item and takes its height (1rem wider on each side).
      var list = items[0].parentNode, hl = document.createElement('div'), raf = 0;
      if (getComputedStyle(list).position === 'static') list.style.position = 'relative';
      hl.setAttribute('aria-hidden', 'true');
      hl.className = 'tw-app-highlight';
      hl.style.cssText = 'position:absolute;left:-1rem;right:-1rem;top:0;height:0;z-index:0;pointer-events:none;background:#fff;border-radius:1rem;' +
        'box-shadow:0 12px 32px rgba(1,19,109,.10),0 2px 6px rgba(1,19,109,.05);opacity:0;' +
        (reduce ? '' : 'transition:top .45s ' + ease + ', height .45s ' + ease + ', opacity .3s ease;');
      list.insertBefore(hl, list.firstChild);
      items.forEach(function (it) { it.style.position = 'relative'; it.style.zIndex = '1'; });
      function placeHl() {
        var it = items[cur]; if (!it) return;
        var p = it.querySelector('[data-tw-app-panel]');
        var h = it.offsetHeight - (p ? p.offsetHeight : 0) + (p && it.classList.contains('is-active') ? p.scrollHeight : 0);
        hl.style.top = it.offsetTop + 'px'; hl.style.height = h + 'px'; hl.style.opacity = '1';
      }
      function trackHl() { cancelAnimationFrame(raf); var t0 = Date.now(); (function f() { placeHl(); if (Date.now() - t0 < 500) raf = requestAnimationFrame(f); })(); }
      function setBar(it, run) {
        var bar = it.querySelector('[data-tw-app-progress]');
        if (!bar) return;
        bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)';
        if (run) { void bar.offsetWidth; bar.style.transition = 'transform ' + PERIOD + 'ms linear'; bar.style.transform = 'scaleX(1)'; }
      }
      function show(i, dir) {
        if (i === cur) return;
        var prev = cur; cur = i;
        items.forEach(function (it, k) {
          var on = k === i, p = it.querySelector('[data-tw-app-panel]'), q = it.querySelector('[data-tw-app-q]');
          it.classList.toggle('is-active', on);
          if (q) q.setAttribute('aria-expanded', on ? 'true' : 'false');
          if (p) p.style.height = on ? p.scrollHeight + 'px' : '0px';
          setBar(it, on && auto && inView);
        });
        trackHl();
        var inS = screens[i % screens.length], outS = prev >= 0 ? screens[prev % screens.length] : null;
        if (!outS || outS === inS) return;
        var back = dir < 0;
        inS.style.transition = 'none'; outS.style.transition = 'none';
        inS.style.zIndex = back ? '1' : '3'; outS.style.zIndex = back ? '3' : '2';
        inS.style.transform = back ? 'translateX(-28%)' : 'translateX(100%)';
        inS.style.opacity = back ? '.6' : '1';
        void inS.offsetWidth;
        var tr = 'transform ' + dur + 'ms ' + ease + ', opacity ' + dur + 'ms ' + ease;
        inS.style.transition = tr; outS.style.transition = tr;
        inS.style.transform = 'translateX(0)'; inS.style.opacity = '1';
        outS.style.transform = back ? 'translateX(100%)' : 'translateX(-28%)';
        outS.style.opacity = back ? '1' : '.6';
        screens.forEach(function (s) { if (s !== inS && s !== outS) { s.style.transition = 'none'; s.style.transform = 'translateX(100%)'; s.style.zIndex = '1'; } });
      }
      function next() { show((cur + 1) % items.length, 1); }
      function loop() { clearTimeout(timer); if (auto && inView) timer = setTimeout(function () { next(); loop(); }, PERIOD); }
      items.forEach(function (it, k) {
        var q = it.querySelector('[data-tw-app-q]') || it;
        q.setAttribute('role', 'button'); q.setAttribute('tabindex', '0');
        function go() { auto = false; clearTimeout(timer); items.forEach(function (x) { setBar(x, false); }); show(k, k < cur ? -1 : 1); }
        q.addEventListener('click', go);
        q.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      show(0, 1);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          inView = es[0].isIntersecting;
          if (inView && auto) { setBar(items[cur], true); loop(); } else { clearTimeout(timer); }
        }, { threshold: 0.35 }).observe(root);
      }
      window.addEventListener('resize', function () {
        var p = items[cur] && items[cur].querySelector('[data-tw-app-panel]');
        if (p) p.style.height = p.scrollHeight + 'px';
        placeHl();
      });
    });
  }

  function init() { initParallax(); initFaq(); initCounters(); initAppShowcase(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
