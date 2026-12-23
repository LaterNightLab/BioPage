/* DOM helpers shared by the home and the game pages, plus the home "worlds" grid (#rows). Exposes window.LNL_STORE. */
(function () {
  function el(tag, cls, attrs, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function fallbackArt(t, cls) {
    var d = el('span', 'art-fallback ' + (cls || ''), { 'aria-hidden': 'true' });
    d.style.setProperty('--accent', t.accent);
    d.appendChild(el('span', null, null, t.name.charAt(0)));
    return d;
  }
  // Decorative by default (the name is always next to it); falls back to accent art on error.
  function art(t, file, w, h, cls, eager) {
    if (!file) return fallbackArt(t, cls);
    var i = el('img', cls, { alt: '', width: w, height: h, decoding: eager ? 'sync' : 'async' });
    if (!eager) i.loading = 'lazy';
    i.addEventListener('error', function () { if (i.parentNode) i.parentNode.replaceChild(fallbackArt(t, cls), i); });
    i.src = encodeURI(file);
    return i;
  }
  function link(c, cls) {
    var a = el('a', cls, { href: c.url }, c.label);
    if (/^https?:/i.test(c.url) && !/\.(exe|zip|msi|apk)(\?|$)/i.test(c.url)) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function primaryCta(t) {
    var p = t.primary;
    if (p.live === false) return el('span', 'btn btn-primary is-disabled', { 'aria-disabled': 'true' }, p.soonLabel || 'Coming soon');
    return link(p, 'btn btn-primary');
  }

  /* One panel per game, each already wearing its own world. */
  function world(t, i) {
    var a = el('article', 'world world--' + t.theme);
    a.style.setProperty('--accent', t.accent);
    a.appendChild(art(t, t.cover || t.scene, 960, 540, 'world-art'));
    var body = el('div', 'world-body'), h = el('h3', 'world-name');
    var name = el('a', 'world-link', { href: t.slug + '.html', 'aria-label': t.name });
    if (t.logo) name.appendChild(el('img', 'world-logo', { src: t.logo, alt: '', width: t.logoSize[0], height: t.logoSize[1] }));
    else name.textContent = t.name;
    h.appendChild(name); body.appendChild(h);
    body.appendChild(el('p', 'world-tag', null, t.tagline));
    body.appendChild(primaryCta(t));
    a.appendChild(body);
    var FX = window.LNL_FX;
    if (FX) {
      a.addEventListener('pointerenter', function (e) {
        FX.tint(t.accent);
        if (e.pointerType !== 'touch') FX.burst(e.clientX, e.clientY, { n: 12, kind: 'glow', colors: [t.accent, '#ffffff'], power: .7, pulse: .5 });
      });
      a.addEventListener('pointerleave', function () { FX.tint('#8a4dff'); });
    }
    return a;
  }
  function init() {
    var host = document.getElementById('rows'), titles = window.LNL_TITLES;
    if (!host || !Array.isArray(titles)) return;
    host.textContent = '';
    host.appendChild(el('h2', 'worlds-h', { id: 'rows-heading' }, 'Pick a world'));
    var grid = el('div', 'worlds');
    titles.filter(function (t) { return !t.hidden; }).forEach(function (t, i) { grid.appendChild(world(t, i)); });
    host.appendChild(grid);
  }
  window.LNL_STORE = { el: el, art: art, fallbackArt: fallbackArt, link: link, primaryCta: primaryCta };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
