(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // menu words roll up on hover
  [].slice.call(document.querySelectorAll('.nav__links .nav__link')).forEach(function (a) {
    if (a.querySelector('.rl')) return;
    var t = a.textContent.trim(), rl = document.createElement('span'), b1 = document.createElement('b'), b2 = document.createElement('b');
    rl.className = 'rl'; b1.textContent = t; b2.textContent = t; b2.setAttribute('aria-hidden', 'true');
    rl.append(b1, b2); a.textContent = ''; a.append(rl);
  });
  if (reduce) return;
  // rows slide in from alternate sides
  var side = [].slice.call(document.querySelectorAll('#career .rows li, #career .tools li'));
  side.forEach(function (el) { el.classList.add('fx-side'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('in', e.isIntersecting); }); }, { threshold: .15 });
    side.forEach(function (el) { io.observe(el); });
  }
  var ghosts = [].slice.call(document.querySelectorAll('.ghost')), rows = [].slice.call(document.querySelectorAll('.marq .row'));
  var close = document.querySelector('#contact #close-h');
  var lastY = scrollY, ticking = false, t = 0;
  var prog = function (el) { var r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height))); };
  var frame = function () {
    ticking = false;
    ghosts.forEach(function (g) { g.style.setProperty('--gp', prog(g.parentElement).toFixed(3)); });
    if (close) { var r = close.getBoundingClientRect(); close.style.setProperty('--cp', Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * .6))).toFixed(3)); }
    var sk = Math.max(-10, Math.min(10, (scrollY - lastY) * .3)); lastY = scrollY;
    rows.forEach(function (r) { r.style.transform = 'skewX(' + (-sk) + 'deg)'; });
    clearTimeout(t); t = setTimeout(function () { rows.forEach(function (r) { r.style.transform = 'skewX(0deg)'; }); }, 140);
  };
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame); frame();
})();
