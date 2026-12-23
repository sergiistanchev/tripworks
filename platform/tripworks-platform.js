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
 * - [data-tw-app-demo]: looping app walkthrough in the hero phone (notifications, taps, screen pushes)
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
      // On a dark section (light text) use a translucent card instead of a white one.
      var rgb = (getComputedStyle(list).color.match(/\d+(\.\d+)?/g) || [0, 0, 0]).map(Number);
      if ((0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255 > 0.6) {
        hl.style.background = 'color-mix(in srgb, currentColor 9%, transparent)';
        hl.style.boxShadow = 'none';
      }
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

  // Hero app demo: a looping walkthrough of the app inside the phone.
  // [data-tw-app-demo] (the screen box) > img[data-tw-demo-screen="calendar|manifest|checkin|booking|payment|reports"].
  // Push notifications, taps, toasts and iOS-style screen pushes are drawn on top by this script.
  var DEMO_CSS = '[data-tw-app-demo]{position:relative;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,Helvetica,Arial,sans-serif}' +
    '[data-tw-app-demo] [data-tw-demo-screen]{position:absolute;top:0;left:0;width:100%;height:100%;will-change:transform,opacity}' +
    '.twd-notif{position:absolute;left:3.5%;right:3.5%;top:6.4%;z-index:20;display:flex;gap:.6em;align-items:flex-start;padding:.75em .8em;border-radius:1.1em;' +
    'background:rgba(246,247,250,.92);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 10px 30px rgba(1,19,109,.18);' +
    'transform:translateY(-140%);opacity:0;transition:transform .55s cubic-bezier(.32,.72,0,1),opacity .35s ease;font-size:var(--twd-fs,11px);line-height:1.3;color:#222}' +
    '.twd-notif.is-in{transform:translateY(0);opacity:1}' +
    '.twd-notif-icon{flex:none;width:2.6em;height:2.6em;border-radius:.65em;background:#3355FF;display:flex;align-items:center;justify-content:center}' +
    '.twd-notif-body{flex:1;min-width:0}.twd-notif-top{display:flex;justify-content:space-between;font-size:.85em;color:#6B6E75;margin-bottom:.15em}' +
    '.twd-notif-title{font-weight:600}.twd-notif-text{color:#44464B}' +
    '.twd-tap{position:absolute;z-index:30;width:3.4em;height:3.4em;margin:-1.7em 0 0 -1.7em;border-radius:50%;background:rgba(51,85,255,.28);border:2px solid rgba(255,255,255,.9);' +
    'box-shadow:0 2px 10px rgba(1,19,109,.25);opacity:0;transform:scale(1.4);transition:transform .35s ease,opacity .25s ease;pointer-events:none;font-size:var(--twd-fs,11px)}' +
    '.twd-tap.is-on{opacity:1;transform:scale(1)}.twd-tap.is-press{transform:scale(.78);background:rgba(51,85,255,.45)}' +
    '.twd-toast{position:absolute;left:50%;bottom:20%;z-index:25;display:flex;align-items:center;gap:.5em;padding:.7em 1.1em;border-radius:999px;background:#0B1230;color:#fff;' +
    'font-size:var(--twd-fs,11px);font-weight:600;white-space:nowrap;box-shadow:0 10px 24px rgba(1,19,109,.25);opacity:0;transform:translate(-50%,40%) scale(.96);transition:transform .45s cubic-bezier(.32,.72,0,1),opacity .3s ease}' +
    '.twd-toast.is-in{opacity:1;transform:translate(-50%,0) scale(1)}.twd-toast-dot{width:1.4em;height:1.4em;border-radius:50%;background:#2F8F4E;display:flex;align-items:center;justify-content:center}' +
    '.twd-scan{position:absolute;left:24.4%;width:51.1%;height:.35%;top:31%;z-index:5;background:#3355FF;box-shadow:0 0 12px 2px rgba(51,85,255,.7);border-radius:2px;opacity:0}' +
    '.twd-scan.is-on{opacity:1;animation:twdScan 1.1s ease-in-out infinite alternate}@keyframes twdScan{from{top:31%}to{top:54%}}';

  var ICON_SVG = '<svg width="58%" height="58%" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 11.5L22 3l-6.5 18-3.8-7.7L2 11.5z" fill="#fff"/></svg>';
  var CHECK_SVG = '<svg width="70%" height="70%" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  // Coordinates are in the 393 x 852 screen space of the SVG screens.
  var DEMO_STEPS = [
    { at: 600, notif: ['New booking request', 'Dana W. wants 3 seats on the 4:30 PM Sunset flight.'] },
    { at: 2600, tap: [196, 604], go: 'booking' },
    { at: 4900, tap: [196, 693] },
    { at: 5300, toast: 'Booking created \u00b7 $558.62', notifOut: true },
    { at: 7000, notif: ['Text from Okafor party', '\u201cWe just parked, heading to the dock now!\u201d'] },
    { at: 8800, tap: [196, 90], go: 'manifest' },
    { at: 10600, tap: [106, 212], go: 'checkin', scan: true },
    { at: 12600, toast: 'Okafor party \u00b7 3 checked in' },
    { at: 14200, notif: ['Brandt party arrived', 'Balance due on arrival: $264.00'] },
    { at: 15900, tap: [196, 90], go: 'payment' },
    { at: 17800, tap: [196, 693] },
    { at: 18200, toast: 'Payment approved \u00b7 $264.00' },
    { at: 19900, tap: [269, 786], go: 'reports' },
    { at: 21000, notif: ['Live reports', 'Sales are up 12% on last Saturday.'] },
    { at: 23800, tap: [52, 786], go: 'calendar', back: true },
    { at: 25200, end: true }
  ];

  function initAppDemo() {
    Array.prototype.slice.call(document.querySelectorAll('[data-tw-app-demo]')).forEach(function (root) {
      var screens = {};
      Array.prototype.slice.call(root.querySelectorAll('[data-tw-demo-screen]')).forEach(function (img) { screens[img.getAttribute('data-tw-demo-screen')] = img; });
      if (!screens.calendar) return;
      if (!document.getElementById('tw-demo-css')) {
        var st = document.createElement('style'); st.id = 'tw-demo-css'; st.textContent = DEMO_CSS; document.head.appendChild(st);
      }
      Object.keys(screens).forEach(function (k) {
        var s = screens[k]; s.style.zIndex = k === 'calendar' ? '2' : '1'; s.style.transform = k === 'calendar' ? 'translateX(0)' : 'translateX(100%)';
      });
      if (reduce) return;
      function el(cls, html) { var d = document.createElement('div'); d.className = cls; if (html) d.innerHTML = html; root.appendChild(d); return d; }
      var notif = el('twd-notif', '<div class="twd-notif-icon">' + ICON_SVG + '</div><div class="twd-notif-body"><div class="twd-notif-top"><span>TRIPWORKS</span><span>now</span></div><div class="twd-notif-title"></div><div class="twd-notif-text"></div></div>');
      var tap = el('twd-tap'), toast = el('twd-toast', '<span class="twd-toast-dot">' + CHECK_SVG + '</span><span class="twd-toast-text"></span>'), scan = el('twd-scan');
      function size() { root.style.setProperty('--twd-fs', Math.max(8, root.clientWidth / 30) + 'px'); }
      size(); window.addEventListener('resize', size);
      var cur = 'calendar', timers = [], running = false, ease = 'cubic-bezier(.32,.72,0,1)';
      function go(name, back) {
        var inS = screens[name], outS = screens[cur]; if (!inS || inS === outS) return;
        inS.style.transition = 'none'; outS.style.transition = 'none';
        inS.style.zIndex = back ? '1' : '3'; outS.style.zIndex = back ? '3' : '2';
        inS.style.transform = back ? 'translateX(-28%)' : 'translateX(100%)'; inS.style.opacity = back ? '.6' : '1';
        void inS.offsetWidth;
        var tr = 'transform 520ms ' + ease + ', opacity 520ms ' + ease;
        inS.style.transition = tr; outS.style.transition = tr;
        inS.style.transform = 'translateX(0)'; inS.style.opacity = '1';
        outS.style.transform = back ? 'translateX(100%)' : 'translateX(-28%)'; outS.style.opacity = back ? '1' : '.6';
        Object.keys(screens).forEach(function (k) { var s = screens[k]; if (s !== inS && s !== outS) { s.style.transition = 'none'; s.style.transform = 'translateX(100%)'; s.style.zIndex = '1'; } });
        cur = name;
      }
      function doTap(x, y, then) {
        tap.style.left = (x / 393 * 100) + '%'; tap.style.top = (y / 852 * 100) + '%';
        tap.classList.add('is-on');
        later(function () { tap.classList.add('is-press'); }, 320);
        later(function () { tap.classList.remove('is-press'); if (then) then(); }, 520);
        later(function () { tap.classList.remove('is-on'); }, 760);
      }
      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      function run() {
        if (running) return; running = true;
        DEMO_STEPS.forEach(function (s) {
          later(function () {
            if (s.notif) {
              notif.querySelector('.twd-notif-title').textContent = s.notif[0];
              notif.querySelector('.twd-notif-text').textContent = s.notif[1];
              notif.classList.add('is-in');
            }
            if (s.notifOut) notif.classList.remove('is-in');
            if (s.toast) {
              toast.querySelector('.twd-toast-text').textContent = s.toast; toast.classList.add('is-in');
              later(function () { toast.classList.remove('is-in'); }, 1500);
            }
            if (s.tap) {
              doTap(s.tap[0], s.tap[1], function () {
                notif.classList.remove('is-in');
                if (s.go) go(s.go, s.back);
                scan.classList.toggle('is-on', !!s.scan);
                if (s.scan) later(function () { scan.classList.remove('is-on'); }, 1700);
              });
            }
            if (s.end) { running = false; timers = []; if (inView) run(); }
          }, s.at);
        });
      }
      function stop() { timers.forEach(clearTimeout); timers = []; running = false; notif.classList.remove('is-in'); toast.classList.remove('is-in'); tap.className = 'twd-tap'; scan.classList.remove('is-on'); if (cur !== 'calendar') go('calendar', true); }
      var inView = true;
      if ('IntersectionObserver' in window) {
        inView = false;
        new IntersectionObserver(function (es) {
          inView = es[0].isIntersecting;
          if (inView) run(); else stop();
        }, { threshold: 0.3 }).observe(root);
      } else run();
    });
  }

  function init() { initParallax(); initFaq(); initCounters(); initAppShowcase(); initAppDemo(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
