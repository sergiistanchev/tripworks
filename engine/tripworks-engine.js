/* TripWorks engine section (Webflow version).
   The markup and look live in Webflow (classes engine_*). This script only adds motion:
   - the turning border and shine on .engine_block, the flowing dot on .engine_line-dot, the edge fade on .engine_tabs
   - loops the tabs (.engine_tab) so the active one stays centred, and toggles the combo class .is-active
   - places the cards (.engine_card) in a 3D carousel, with drag, flick, click and autoplay
   Tabs and cards are matched by order: the 1st tab shows the 1st card, and so on.
   Options on .engine_component: data-hold-seconds="4" (seconds each app stays in front). */
(function () {
  var CSS = [
    '@property --tw-turn{syntax:"<angle>";initial-value:0deg;inherits:false}',
    '.engine_block{isolation:isolate}',
    '.engine_block::before,.engine_block::after{content:"";position:absolute;pointer-events:none;border-radius:inherit}',
    /* turning border: a ring drawn outside the block, so the block keeps its own Webflow background */
    '.engine_block::before{inset:-2px;z-index:-1;padding:2px;background:conic-gradient(from var(--tw-turn),#87aaff,#193cbd 18%,#668aff 36%,#fff 44%,#7ccaff 47%,#2347cc 58%,#526dff 83%,#fff 94%,#87aaff);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:twTurn 5s linear infinite}',
    /* angled shine sweeping across */
    '.engine_block::after{inset:0;z-index:0;background:linear-gradient(110deg,transparent 41%,rgba(169,216,255,.08) 46%,rgba(255,255,255,.22) 50%,rgba(169,216,255,.08) 54%,transparent 59%) 115% 0/350% 100% no-repeat;animation:twSheen 5.5s ease-in-out infinite}',
    '.engine_block>*{position:relative;z-index:1}',
    '@keyframes twTurn{to{--tw-turn:360deg}}',
    '@keyframes twSheen{0%,15%{background-position:115% 0}55%,100%{background-position:-15% 0}}',
    '@keyframes twFlow{0%{transform:translateY(-10px);opacity:0}25%{opacity:1}75%{opacity:1}100%{transform:translateY(40px);opacity:0}}',
    '.engine_line-dot{animation:twFlow 1.8s ease-in infinite}',
    '.engine_tabs{-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 18%,#000 82%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0%,#000 18%,#000 82%,transparent 100%)}',
    '.engine_tabs-track{will-change:transform}',
    '.engine_card{will-change:transform,opacity}',
    '.engine_component.is-ready .engine_card{transition:none}',
    '.engine_tab:focus-visible{outline:2px solid #3355FF;outline-offset:2px}',
    '@media (prefers-reduced-motion:reduce){.engine_block::before,.engine_block::after,.engine_line-dot{animation:none}}'
  ].join('\n');
  // by distance from the front: x offset (share of card width), scale, wash opacity, card opacity
  var T = [[0, 1, 0, 1], [0.32, 0.8, 0.22, 1], [0.52, 0.6, 0.42, 1], [0.62, 0.45, 0.6, 0]];

  function init(root) {
    if (root.__twEng) return; root.__twEng = 1;
    if (!document.getElementById('tw-engine-css')) {
      var st = document.createElement('style'); st.id = 'tw-engine-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    var rail = root.querySelector('.engine_tabs'), track = root.querySelector('.engine_tabs-track'),
        stage = root.querySelector('.engine_stage'), link = root.querySelector('.engine_stage-line');
    if (!rail || !track || !stage) return;
    var cards = [].slice.call(stage.querySelectorAll('.engine_card'));
    var base = [].slice.call(track.querySelectorAll('.engine_tab'));
    var N = Math.min(cards.length, base.length);
    if (N < 2) return;
    cards = cards.slice(0, N); base = base.slice(0, N);
    var veils = cards.map(function (c) { return c.querySelector('.engine_card-veil'); });
    var hold = (parseFloat(root.getAttribute('data-hold-seconds')) || 4) * 1000;

    // tabs: one real set in the middle, a copy before and after so the row can loop
    rail.setAttribute('role', 'tablist');
    base.forEach(function (t, i) {
      t.setAttribute('role', 'tab'); t.setAttribute('data-i', i);
      if (t.tagName !== 'BUTTON') t.tabIndex = -1;
      cards[i].setAttribute('data-i', i);
      var label = (t.textContent || '').trim();
      if (label) cards[i].setAttribute('aria-label', label);
    });
    function copies() { return base.map(function (t) { var c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; c.classList.remove('is-active'); return c; }); }
    var before = copies(), after = copies();
    before.forEach(function (c) { track.insertBefore(c, base[0]); });
    after.forEach(function (c) { track.appendChild(c); });
    var tabs = before.concat(base, after);

    var W = 700, pos = 0, centers = null, drag = null, hover = false, visible = true, raf = 0, timer = 0, active = -1;
    var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, reduce = !!(mq && mq.matches);
    function wrap(d) { return d - N * Math.round(d / N); }
    function step(kind) { return kind === 'rail' && centers ? Math.max(60, (centers[2 * N] - centers[N]) / N) : W * 0.42; }

    function layout() {
      var sw = stage.clientWidth || 1160;
      W = sw < 720 ? Math.round(sw * 0.84) : Math.round(Math.min(700, (sw / 2 - 12) / 0.82));
      cards.forEach(function (c) { c.style.width = W + 'px'; });
      var h = cards[0].offsetHeight || Math.round(W * 640 / 1046);
      stage.style.height = Math.round(h + 2) + 'px';
      centers = tabs.map(function (t) { return t.offsetLeft + t.offsetWidth / 2; });
    }
    function apply() {
      for (var i = 0; i < N; i++) {
        var d = wrap(i - pos), a = Math.min(3, Math.abs(d)), k = Math.min(2, Math.floor(a)), t = a - k, A = T[k], B = T[k + 1];
        var x = A[0] + (B[0] - A[0]) * t, s = A[1] + (B[1] - A[1]) * t, v = A[2] + (B[2] - A[2]) * t, o = A[3] + (B[3] - A[3]) * t;
        var el = cards[i];
        el.style.transform = 'translate(-50%,-50%) translateX(' + ((d < 0 ? -1 : 1) * x * W).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
        el.style.opacity = o.toFixed(3); el.style.zIndex = 100 - Math.round(a * 10);
        el.style.pointerEvents = o < 0.2 ? 'none' : 'auto';
        if (veils[i]) veils[i].style.opacity = v.toFixed(3);
      }
      if (link) {   // line from the tabs down to the top of the front window
        var b0 = Math.floor(pos), f0 = pos - b0, ia = ((b0 % N) + N) % N, ib = (ia + 1) % N;
        var hh = cards[ia].offsetHeight + (cards[ib].offsetHeight - cards[ia].offsetHeight) * f0;
        link.style.height = Math.max(0, Math.ceil((stage.clientHeight - hh) / 2) + 2) + 'px';
      }
      if (centers) {
        var m = ((pos % N) + N) % N, j = N + Math.floor(m), f = m - Math.floor(m);
        var c = centers[j] + (centers[j + 1] - centers[j]) * f;
        track.style.transform = 'translateX(' + (rail.clientWidth / 2 - c).toFixed(1) + 'px)';
      }
      var ac = ((Math.round(pos) % N) + N) % N;
      if (ac !== active) {
        active = ac;
        tabs.forEach(function (t, x) { t.classList.toggle('is-active', x % N === ac); });
        base.forEach(function (t, x) { t.setAttribute('aria-selected', x === ac ? 'true' : 'false'); t.tabIndex = x === ac ? 0 : -1; });
        cards.forEach(function (c, x) { c.setAttribute('aria-hidden', x === ac ? 'false' : 'true'); });
      }
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); }
    function ease(t, slow) { return slow ? (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) : 1 - Math.pow(1 - t, 3); }
    function animTo(target, ms, slow) {
      stop();
      if (reduce || !ms) { pos = target; apply(); restart(); return; }
      var from = pos, t0 = performance.now();
      (function fr(now) {
        var t = Math.min(1, (now - t0) / ms); pos = from + (target - from) * ease(t, slow); apply();
        if (t < 1) raf = requestAnimationFrame(fr); else { raf = 0; pos = target; restart(); }
      })(t0);
    }
    function goTo(i) { animTo(Math.round(pos + wrap(i - pos)), 600); }
    function restart() {
      clearTimeout(timer); if (reduce) return;
      timer = setTimeout(function tick() {
        if (!drag && !hover && visible && !document.hidden) animTo(Math.round(pos) + 1, 1100, true);
        else timer = setTimeout(tick, 700);
      }, hold);
    }
    function down(kind) {
      return function (e) {
        if (e.button !== undefined && e.button !== 0) return; stop();
        var hit = e.target.closest ? e.target.closest('.engine_tab,.engine_card') : null;
        drag = { kind: kind, x0: e.clientX, p0: pos, lx: e.clientX, lt: performance.now(), v: 0, moved: false, hit: hit, el: e.currentTarget, id: e.pointerId };
      };
    }
    function move(e) {
      var d = drag; if (!d) return; var dx = e.clientX - d.x0;
      if (!d.moved && Math.abs(dx) > 5) { d.moved = true; d.el.style.cursor = 'grabbing'; try { d.el.setPointerCapture(d.id); } catch (er) {} }
      if (!d.moved) return;
      var now = performance.now(), dt = Math.max(1, now - d.lt);
      d.v = 0.7 * ((e.clientX - d.lx) / dt) + 0.3 * d.v; d.lx = e.clientX; d.lt = now;
      pos = d.p0 - dx / step(d.kind); apply();
    }
    function up() {
      var d = drag; if (!d) return; drag = null; d.el.style.cursor = '';
      if (!d.moved) { if (d.hit) goTo(+d.hit.getAttribute('data-i') % N); else animTo(Math.round(pos), 300); return; }
      var fl = Math.max(-2.5, Math.min(2.5, -d.v * 240 / step(d.kind)));
      animTo(Math.round(pos + fl), 480);
    }
    [[stage, 'stage'], [rail, 'rail']].forEach(function (p) {
      p[0].addEventListener('pointerdown', down(p[1])); p[0].addEventListener('pointermove', move);
      p[0].addEventListener('pointerup', up); p[0].addEventListener('pointercancel', up);
      p[0].addEventListener('pointerenter', function () { hover = true; });
      p[0].addEventListener('pointerleave', function () { hover = false; });
      p[0].addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
    // keyboard: Enter/Space on a tab picks it; arrows move along the row
    track.addEventListener('click', function (e) { if (e.detail === 0) { var b = e.target.closest('.engine_tab'); if (b) goTo(+b.getAttribute('data-i')); } });
    rail.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); goTo(active + (e.key === 'ArrowRight' ? 1 : -1));
      setTimeout(function () { base[((active % N) + N) % N].focus(); }, 0);
    });
    function relayout() { layout(); apply(); }
    relayout();
    root.classList.add('is-ready');
    cards.forEach(function (c) { var im = c.querySelector('img'); if (im && !im.complete) im.addEventListener('load', relayout, { once: true }); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    if (window.ResizeObserver) new ResizeObserver(relayout).observe(stage); else addEventListener('resize', relayout);
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.2 }).observe(stage);
    if (mq && mq.addEventListener) mq.addEventListener('change', function () { reduce = mq.matches; restart(); });
    restart();
  }
  function boot() { [].forEach.call(document.querySelectorAll('.engine_component'), init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
