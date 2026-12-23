/* Game page renderer: fills <main id="title-root" data-slug> from window.LNL_TITLES.
   Uses LNL (site.js), LNL_STORE (store.js), LNL_TOYS (toys.js) and LNL_FX (fx.js). DOM is built with textContent/setAttribute only. */
(function () {
  var CYCLE_MS = 3800;
  var FRAMES = { phone: 'assets/svg/frame-phone.svg', desktop: 'assets/svg/frame-desktop.svg' };
  var STORE = window.LNL_STORE, FX = window.LNL_FX || { burst: function () {}, burstAt: function () {}, reduced: function () { return true; }, progress: function () { return 0; } };
  var el = STORE.el, link = STORE.link;

  function reduced() { return FX.reduced(); }
  function list(x) { return Array.isArray(x) ? x : []; }

  function ctaGroup(t, all) {
    var wrap = el('div', 'g-cta');
    wrap.appendChild(STORE.primaryCta(t));
    if (all) list(t.secondary).forEach(function (c) { wrap.appendChild(link(c, 'btn')); });
    return wrap;
  }

  /* ---------- Device with cycling screenshots (games without hero art) ---------- */
  function buildStage(t, box) {
    var kind = t.device === 'phone' ? 'phone' : 'desktop', shots = list(t.shots);
    var stage = el('div', 't-stage t-stage--' + kind);
    var device = el('div', 'device device--' + kind);
    device.appendChild(el('div', 'device-glow', { 'aria-hidden': 'true' }));
    var screen = el('button', 'device-screen', { type: 'button', 'aria-label': 'Open screenshots' });
    device.appendChild(screen);
    device.appendChild(el('img', 'device-frame', { src: FRAMES[kind], alt: '', width: kind === 'phone' ? 300 : 640, height: kind === 'phone' ? 620 : 372 }));
    stage.appendChild(device);
    var index = 0, timer = null, hover = false;
    var slides = shots.map(function (file, i) {
      var s = el('span', 'shot' + (i ? '' : ' is-active'));
      s.appendChild(STORE.art(t, file, kind === 'phone' ? 268 : 512, kind === 'phone' ? 588 : 288, 'shot-img', !i));
      screen.appendChild(s);
      return s;
    });
    screen.addEventListener('click', function () { if (box) box.open(index); });
    function next() {
      clearTimeout(timer);
      if (reduced() || slides.length < 2) return;
      timer = setTimeout(function () {
        if (!document.hidden && !hover) {
          var prev = index; index = (index + 1) % slides.length;
          slides.forEach(function (s, k) { s.classList.toggle('is-active', k === index); s.classList.toggle('is-prev', k === prev); });
        }
        next();
      }, CYCLE_MS);
    }
    stage.addEventListener('mouseenter', function () { hover = true; });
    stage.addEventListener('mouseleave', function () { hover = false; });
    if (window.LNL) window.LNL.enableTilt(stage);
    next();
    return stage;
  }

  function buildHero(t, box) {
    var hero = el('section', 'g-hero ' + (t.scene ? 'g-hero--scene' : list(t.shots).length ? 'g-hero--device' : 'g-hero--plain'), { 'aria-labelledby': 't-name' });
    if (t.scene) {
      var scene = el('div', 'g-scene', { 'aria-hidden': 'true' });
      scene.appendChild(el('img', 'g-scene-img', { src: t.scene, srcset: t.sceneSmall + ' 960w, ' + t.scene + ' 1920w', sizes: '100vw', alt: '', width: 1920, height: 1080, fetchpriority: 'high' }));
      hero.appendChild(scene);
      parallax(hero, scene);
    }
    var copy = el('div', 'g-copy');
    var h1 = el('h1', 'g-name' + (t.logo ? ' g-name--logo' : ''), { id: 't-name' }, t.logo ? null : t.name);
    if (t.logo) {
      var lg = el('img', 'g-logo', { src: t.logo, alt: t.name, width: t.logoSize[0], height: t.logoSize[1] });
      lg.addEventListener('error', function () { h1.className = 'g-name'; h1.textContent = t.name; });
      h1.appendChild(lg);
    }
    copy.appendChild(h1);
    var pitch = el('div', 'g-pitch');
    pitch.appendChild(el('p', 'g-tagline', null, t.tagline));
    pitch.appendChild(ctaGroup(t, true));
    if (t.free) pitch.appendChild(el('p', 'g-free', null, t.free));
    copy.appendChild(pitch);
    hero.appendChild(copy);
    if (!t.scene && list(t.shots).length) hero.appendChild(buildStage(t, box));
    return hero;
  }

  // Hero art follows the pointer and sinks a little while scrolling (transform only).
  function parallax(hero, scene) {
    if (reduced()) return;
    var x = 0, y = 0, raf = 0;
    function paint() { raf = 0; scene.style.transform = 'translate3d(' + (x * -14).toFixed(1) + 'px,' + (y * -8 + Math.min(window.scrollY, 900) * .16).toFixed(1) + 'px,0) scale(1.04)'; }
    function ask() { if (!raf) raf = requestAnimationFrame(paint); }
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || window.scrollY > window.innerHeight) return; x = e.clientX / window.innerWidth * 2 - 1; y = e.clientY / window.innerHeight * 2 - 1; ask(); }, { passive: true });
    window.addEventListener('scroll', function () { if (window.scrollY < window.innerHeight * 1.2) ask(); }, { passive: true });
    ask();
  }

  function buildPillars(t) {
    var s = el('section', 'g-section g-pillars');
    s.appendChild(el('h2', 'g-h2', null, t.pillars.heading));
    var grid = el('div', 'g-pillar-grid');
    t.pillars.items.forEach(function (it, i) {
      var a = el('article', 'g-pillar');
      a.style.setProperty('--i', i);
      a.appendChild(el('h3', null, null, it.title));
      a.appendChild(el('p', null, null, it.text));
      grid.appendChild(a);
    });
    s.appendChild(grid);
    return s;
  }

  function buildControls(t) {
    var dl = el('dl', 'g-controls', { 'aria-label': 'Controls' });
    t.controls.forEach(function (r) {
      var row = el('div', 'g-control'), dt = el('dt');
      r.keys.forEach(function (k) { dt.appendChild(el('kbd', null, null, k)); });
      row.appendChild(dt);
      row.appendChild(el('dd', null, null, r.title));
      dl.appendChild(row);
    });
    return dl;
  }

  function shotLabel(t, i) { return t.name + ' screenshot ' + (i + 1); }
  function buildGallery(t, box) {
    var s = el('section', 'g-section g-gallery', { 'aria-label': 'Screenshots' });
    t.shots.forEach(function (file, i) {
      var a = el('a', 'g-shot', { href: encodeURI(file), 'aria-label': 'Open ' + shotLabel(t, i) });
      a.style.setProperty('--i', i);
      a.appendChild(STORE.art(t, file, 1280, 720, 'g-shot-img'));
      if (box) a.addEventListener('click', function (e) { e.preventDefault(); box.open(i); });
      s.appendChild(a);
    });
    return s;
  }

  function lightbox(t) {
    var files = list(t.shots), dlg = el('dialog', 't-lightbox', { 'aria-label': t.name + ' screenshots' });
    if (!files.length || typeof dlg.showModal !== 'function') return null;
    var big = el('img', 't-lightbox-img', { alt: '' }), cur = 0;
    var close = el('button', 't-lb-btn t-lb-close', { type: 'button', 'aria-label': 'Close' }, '×');
    var prev = el('button', 't-lb-btn t-lb-prev', { type: 'button', 'aria-label': 'Previous image' }, '‹');
    var next = el('button', 't-lb-btn t-lb-next', { type: 'button', 'aria-label': 'Next image' }, '›');
    [big, close].forEach(function (n) { dlg.appendChild(n); });
    if (files.length > 1) { dlg.appendChild(prev); dlg.appendChild(next); }
    function show(i) { cur = (i + files.length) % files.length; big.src = encodeURI(files[cur]); big.alt = shotLabel(t, cur); }
    close.addEventListener('click', function () { dlg.close(); });
    prev.addEventListener('click', function () { show(cur - 1); });
    next.addEventListener('click', function () { show(cur + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1); });
    document.body.appendChild(dlg);
    return { open: function (i) { show(i); dlg.showModal(); close.focus(); } };
  }

  function buildDetails(t) {
    var d = t.details, box = el('details', 'g-details');
    box.appendChild(el('summary', null, null, d.checksums ? 'Requirements, downloads and checksums' : 'Good to know'));
    var body = el('div', 'g-details-body');
    list(d.notes).forEach(function (n) { body.appendChild(el('p', null, null, n)); });
    list(d.downloads).concat(list(d.privacy)).forEach(function (l) { var p = el('p'); p.appendChild(link(l)); body.appendChild(p); });
    list(d.checksums).forEach(function (c) { var p = el('p', null, null, c.label); p.appendChild(el('code', null, null, c.value)); body.appendChild(p); });
    box.appendChild(body);
    return box;
  }

  function buildClosing(t) {
    var s = el('section', 'g-section g-closing');
    s.appendChild(el('h2', 'g-h2', null, t.closing));
    s.appendChild(ctaGroup(t, false));
    if (t.details) s.appendChild(buildDetails(t));
    return s;
  }

  function buildMore(except) {
    var others = list(window.LNL_TITLES).filter(function (t) { return t.slug !== except && !t.hidden; });
    var s = el('section', 'g-section g-more', { 'aria-labelledby': 'more-h' });
    s.appendChild(el('h2', 'g-h2', { id: 'more-h' }, 'More from the lab'));
    var row = el('div', 'g-more-row');
    others.forEach(function (t) {
      var a = el('a', 'g-more-item', { href: t.slug + '.html' });
      a.appendChild(STORE.art(t, t.icon, 160, 160, 'g-more-icon'));
      a.appendChild(el('span', null, null, t.name));
      row.appendChild(a);
    });
    s.appendChild(row);
    return s;
  }

  /* Santa's page is one night long: 23:00 at the top, 06:00 at the bottom. */
  function nightClock() {
    var bar = el('div', 'night', { 'aria-hidden': 'true' });
    var run = el('span', 'night-run'), time = el('b', null, null, '23:00');
    run.appendChild(el('img', null, { src: 'assets/games/santa/runner.webp', alt: '', width: 44, height: 44 }));
    run.appendChild(time);
    bar.appendChild(el('span', 'night-fill')); bar.appendChild(run);
    document.querySelector('.nav').appendChild(bar);
    var raf = 0;
    function paint() {
      raf = 0;
      var p = FX.progress(), m = Math.round(p * 420), h = (23 + Math.floor(m / 60)) % 24;
      bar.style.setProperty('--p', p.toFixed(4));
      time.textContent = (h < 10 ? '0' : '') + h + ':' + (m % 60 < 10 ? '0' : '') + m % 60;
    }
    function ask() { if (!raf) raf = requestAnimationFrame(paint); }
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    paint();
  }

  function notFound(root) {
    document.title = 'Game not found - Later Night Lab';
    var s = el('section', 'g-hero g-hero--plain'), c = el('div', 'g-copy');
    c.appendChild(el('h1', 'g-name', null, 'Game not found'));
    c.appendChild(el('p', 'g-tagline', null, 'This page may have moved or been renamed.'));
    c.appendChild(el('a', 'btn btn-primary', { href: 'index.html' }, 'See all games'));
    s.appendChild(c); root.appendChild(s); root.appendChild(buildMore(null));
  }

  function init() {
    var root = document.getElementById('title-root');
    if (!root) return;
    var slug = root.getAttribute('data-slug'), t = window.LNL && window.LNL.getTitle(slug);
    root.textContent = '';
    if (!t) { notFound(root); return; }
    var box = lightbox(t), toy = t.toy && window.LNL_TOYS && window.LNL_TOYS[t.toy];
    root.appendChild(buildHero(t, box));
    if (toy) root.appendChild(toy(t));
    if (t.pillars) {
      var p = buildPillars(t);
      if (t.controls) p.appendChild(buildControls(t));
      root.appendChild(p);
    }
    if (t.scene) root.appendChild(buildGallery(t, box));
    if (t.closing) root.appendChild(buildClosing(t));
    root.appendChild(buildMore(t.slug));
    if (t.theme === 'santa') nightClock();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
