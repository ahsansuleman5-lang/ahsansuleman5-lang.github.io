(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // menu words roll up on hover
  [].slice.call(document.querySelectorAll('.nav__links .nav__link')).forEach(function (a) {
    if (a.querySelector('.rl')) return;
    var t = a.textContent.trim(), rl = document.createElement('span'), b1 = document.createElement('b'), b2 = document.createElement('b');
    rl.className = 'rl'; b1.textContent = t; b2.textContent = t; b2.setAttribute('aria-hidden', 'true');
    rl.append(b1, b2); a.textContent = ''; a.append(rl);
  });
  // performance: sections off screen stop their loops
  if ('IntersectionObserver' in window) {
    var offIO = new IntersectionObserver(function (es) { es.forEach(function (e) {
      e.target.classList.toggle('is-off', !e.isIntersecting);
      [].slice.call(e.target.querySelectorAll('video[autoplay]')).forEach(function (v) { if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
    }); }, { rootMargin: '200px 0px' });
    [].slice.call(document.querySelectorAll('main > section, footer, .marq, .cat-hero')).forEach(function (el) { offIO.observe(el); });
  }
  if (reduce) return;
  // smooth scrolling for the whole site (Lenis): the page glides and settles instead of jumping
  var lenis = null;
  var sc = document.createElement('script');
  sc.src = 'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js';
  sc.onload = function () {
    if (!window.Lenis) return;
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
    document.documentElement.classList.add('lenis-on');
    if (document.documentElement.classList.contains('intro-on')) { lenis.stop(); document.addEventListener('intro:leaving', function () { lenis.start(); lenis.scrollTo(0, { immediate: true }); }, { once: true }); }
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return; var id = a.getAttribute('href'); if (id.length < 2) return;
      var el = document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: -72, duration: 1.4 }); history.replaceState(null, '', id);
    });
  };
  document.head.append(sc);
  // rows slide in from alternate sides
  var side = [].slice.call(document.querySelectorAll('#career .rows li, #career .tools li'));
  side.forEach(function (el) { el.classList.add('fx-side'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('in', e.isIntersecting); }); }, { threshold: .15 });
    side.forEach(function (el) { io.observe(el); });
  }
  var ghosts = [].slice.call(document.querySelectorAll('.ghost')), rows = [].slice.call(document.querySelectorAll('.marq .row'));
  var close = document.querySelector('#contact #close-h');
  var lastY = scrollY, ticking = false, t = 0, vel = 0, dir = 1, sm = 0;
  // the bands run on their own and speed up with the scroll, following its direction; they lean while moving fast
  var bands = rows.map(function (r, i) { r.style.animation = 'none'; return { el: r, x: 0, sign: r.classList.contains('r2') ? -1 : 1 }; });
  (function loop() {
    if (Math.abs(vel) > .5) dir = vel > 0 ? 1 : -1;
    sm += (vel - sm) * 0.1; vel *= 0.9;
    var boost = Math.min(30, Math.abs(sm) * 0.6), sk = Math.max(-10, Math.min(10, sm * 0.3));
    bands.forEach(function (b) {
      if (b.el.parentElement.classList.contains('is-off')) return;
      var half = b.el.scrollWidth / 2; if (!half) return;
      b.x -= (0.6 + boost) * dir * b.sign;
      if (b.x <= -half) b.x += half; if (b.x > 0) b.x -= half;
      b.el.style.transform = 'translate3d(' + b.x.toFixed(1) + 'px,0,0) skewX(' + (-sk).toFixed(2) + 'deg)';
    });
    requestAnimationFrame(loop);
  })();
  var prog = function (el) { var r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height))); };
  // the film strips behind the profile: zoomed in close as the section arrives, pulling out to full view as you scroll
  var strips = [].slice.call(document.querySelectorAll('.bgfx__strip'));
  var stripHost = strips.length ? strips[0].closest('section') : null;
  // fill each strip's track so it never runs out of frames on a wide screen: repeat the whole set (the loop still meets itself)
  strips.forEach(function (st) {
    var tr = st.querySelector('.bgfx__track'); if (!tr) return;
    var set = [].slice.call(tr.children), guard = 0;
    while (tr.scrollWidth < st.offsetWidth * 3.2 && guard++ < 4) set.forEach(function (n) { tr.append(n.cloneNode(true)); });
  });
  var frame = function () {
    ticking = false;
    if (stripHost) {
      strips.forEach(function (st, i) {
        // its own place on screen: zoomed in as it enters at the bottom, full view by the time it is a third of the way up
        var rr = st.getBoundingClientRect(), y = (rr.top + rr.bottom) / 2 - (parseFloat(st.style.translate.split(' ')[1]) || 0);
        var p = Math.max(0, Math.min(1, (innerHeight * 1.05 - y) / (innerHeight * 0.75)));
        var e = 1 - Math.pow(1 - p, 3), from = i ? 2.4 : 3;
        st.style.scale = (from - (from - 1) * e).toFixed(3);
        st.style.translate = ((1 - e) * (i ? -22 : 18)).toFixed(2) + 'vw ' + ((1 - e) * (i ? -30 : 40)).toFixed(1) + 'px';
        st.style.rotate = ((i ? 5 : -7) + (1 - e) * (i ? 10 : -12)).toFixed(2) + 'deg';
        st.style.opacity = (0.1 + 0.25 * e).toFixed(3);
      });
    }
    ghosts.forEach(function (g) { g.style.setProperty('--gp', prog(g.parentElement).toFixed(3)); });
    if (close) { var r = close.getBoundingClientRect(); close.style.setProperty('--cp', Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * .6))).toFixed(3)); }
    vel = scrollY - lastY; lastY = scrollY;
  };
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame); frame();
})();
