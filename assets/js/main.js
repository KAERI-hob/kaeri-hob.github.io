// Source: homepage-src/static/js/main.js. build_site.py copies it into the public site.
(function () {
  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // E-mail is assembled in the browser so that address-harvesting bots reading
  // the raw HTML do not see it. Visitors see it and click it normally.
  document.querySelectorAll('[data-u][data-d]').forEach(function (el) {
    var addr = el.getAttribute('data-u') + '@' + el.getAttribute('data-d');
    el.href = 'mailto:' + addr;
    if (!el.hasAttribute('data-keep-text')) el.textContent = addr;
  });

  // Publications: role filter + text search
  var q = document.getElementById('pubq');
  if (!q) return;
  var role = 'all';
  var items = Array.prototype.slice.call(document.querySelectorAll('ol.pubs li'));
  var secs = Array.prototype.slice.call(document.querySelectorAll('.pubsec'));
  var count = document.getElementById('pubcount');
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.filters button'));
  function apply() {
    var s = q.value.trim().toLowerCase();
    var shown = 0;
    items.forEach(function (li) {
      var hit = (role === 'all' || li.getAttribute('data-role') === role) &&
                (!s || li.textContent.toLowerCase().indexOf(s) !== -1);
      li.style.display = hit ? '' : 'none';
      if (hit) shown++;
    });
    secs.forEach(function (sec) {
      sec.style.display = (role === 'all' || sec.getAttribute('data-sec') === role) ? '' : 'none';
    });
    count.textContent = document.documentElement.lang === 'ko' ? shown + '편 표시' : shown + ' shown';
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      role = b.getAttribute('data-f');
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      apply();
    });
  });
  q.addEventListener('input', apply);
})();

// Diffraction-pattern menu: peak + label hover together; on Home, lift the pattern into the header before leaving.
(function () {
  document.querySelectorAll('.pattern').forEach(function (pat) {
    function mark(k, on) {
      pat.querySelectorAll('[data-k="' + k + '"]').forEach(function (x) { x.classList.toggle('hot', on); });
    }
    pat.addEventListener('mouseover', function (ev) {
      var a = ev.target.closest('[data-k]'); if (a) mark(a.getAttribute('data-k'), true);
    });
    pat.addEventListener('mouseout', function (ev) {
      var a = ev.target.closest('[data-k]'); if (a) mark(a.getAttribute('data-k'), false);
    });
  });

  var home = document.querySelector('.page-index .pattern');
  if (!home) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  home.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-k]');
    if (!a || reduce || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    var href = a.getAttribute('href');
    var k = a.getAttribute('data-k');
    home.querySelectorAll('[data-k="' + k + '"]').forEach(function (x) { x.classList.add('on'); });
    var head = document.querySelector('.site-header').getBoundingClientRect();
    var top = home.getBoundingClientRect().top;
    document.body.classList.add('lifting');
    home.classList.add('compact');                       // svg and labels shrink to the bar size
    home.style.transform = 'translateY(' + (head.bottom + 6 - top) + 'px)';   // 6 px = bar top padding
    // If the page was scrolled (e.g. on a phone), scroll back up at the same time so the bar lands in view.
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(function () { window.location.href = href; }, 620);
  });
  // Coming back with the Back button: restore the large pattern.
  window.addEventListener('pageshow', function (ev) {
    if (!ev.persisted) return;
    document.body.classList.remove('lifting');
    home.classList.remove('compact');
    home.style.transform = '';
    home.querySelectorAll('.on').forEach(function (x) { x.classList.remove('on'); });
  });
})();

// Research: videos on the three large pictures: loaded and played only while on screen. The still picture stays when a visitor
// asks for less motion or saves data, or when the browser does not allow autoplay.
(function () {
  var net = navigator.connection;
  if (!('IntersectionObserver' in window) || (net && net.saveData) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (!e.isIntersecting) { v.pause(); return; }
      if (!v.src) v.src = v.getAttribute('data-src');
      var p = v.play();
      if (p) p.catch(function () {});
    });
  }, { threshold: .3 });
  document.querySelectorAll('.art video').forEach(function (v) {
    v.addEventListener('playing', function () { v.classList.add('on'); });
    io.observe(v);
  });
})();
