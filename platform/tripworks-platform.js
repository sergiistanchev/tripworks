/**
 * TripWorks Platform page (/platform)
 * Webflow holds the structure and look (platform2_* classes); this file adds motion.
 *
 * Hooks:
 * - [data-tw-parallax]            visual wrapper (photo + front UI)
 *   > [data-tw-parallax-img]      photo inside an overflow-hidden frame: slow inner parallax
 *   > [data-tw-parallax-front]    front UI card floating above the photo: faster, opposite drift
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

  function init() { initParallax(); initFaq(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
