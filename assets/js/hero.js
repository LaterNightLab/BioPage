/* Home hero: planets orbit on their own GPU layers; pointer, touch drag and device orientation shift the layers (parallax). */
(function () {
  var hero = document.getElementById('hero');
  if (!hero) return;
  var reduced = window.LNL && window.LNL.onReducedMotion && window.LNL.onReducedMotion();
  if (reduced) return;

  /* Planets: one small <svg> each, moved along #orbit-path with a transform-only animation. */
  var LAP = 32000, layers = [], anims = [];
  (function liftPlanets() {
    var logo = document.getElementById('logo'), path = document.getElementById('orbit-path');
    if (!logo) return;
    layers.push([logo, 6]);
    if (!path || !path.getPointAtLength || !logo.animate) return;
    var NS = 'http://www.w3.org/2000/svg', BOX = 768, HALF = 130, STEPS = 64, len = path.getTotalLength(), pts = [];
    for (var i = 0; i <= STEPS; i++) pts.push(path.getPointAtLength(len * i / STEPS));
    [['planet-violet', .6375, 16], ['planet-green', .375, 16], ['sun', .8906, 13], ['chart', .125, 13]].forEach(function (d) {
      var g = document.getElementById(d[0]);
      if (!g) return;
      var cx = parseFloat(g.style.getPropertyValue('--cx')), cy = parseFloat(g.style.getPropertyValue('--cy'));
      var wrap = document.createElement('div'); wrap.className = 'planet-lyr'; wrap.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'planet');
      svg.setAttribute('viewBox', (cx - HALF) + ' ' + (cy - HALF) + ' ' + HALF * 2 + ' ' + HALF * 2);
      svg.style.cssText = 'left:' + -HALF / BOX * 100 + '%;top:' + -HALF / BOX * 100 + '%;width:' + HALF * 2 / BOX * 100 + '%;height:' + HALF * 2 / BOX * 100 + '%';
      svg.appendChild(g); wrap.appendChild(svg); logo.parentNode.appendChild(wrap);
      // Lower half of the ellipse is the near side: bigger and brighter.
      var a = svg.animate(pts.map(function (p, k) {
        var near = Math.sin(k / STEPS * Math.PI * 2);
        return { transform: 'translate(' + p.x / (HALF * 2) * 100 + '%,' + p.y / (HALF * 2) * 100 + '%) scale(' + (.975 + near * .125).toFixed(3) + ')', opacity: (.875 + near * .125).toFixed(3) };
      }), { duration: LAP, iterations: Infinity });
      a.currentTime = d[1] * LAP;
      anims.push(a); layers.push([wrap, d[2]]);
    });
  })();

  var tx = 0, ty = 0, cx = 0, cy = 0;
  var visible = true, running = false, raf = 0, last = 0;

  function clamp(v) { return v < -1 ? -1 : v > 1 ? 1 : v; }

  function frame(t) {
    raf = 0;
    if (!visible) { running = false; return; }
    if (t - last < 14) { raf = requestAnimationFrame(frame); return; } // ~60 fps cap
    last = t;
    cx += (tx - cx) * 0.1;
    cy += (ty - cy) * 0.1;
    if (Math.abs(tx - cx) < 0.001 && Math.abs(ty - cy) < 0.001) { cx = tx; cy = ty; running = false; }
    layers.forEach(function (l) { l[0].style.transform = 'translate3d(' + (cx * l[1]).toFixed(2) + 'px,' + (cy * l[1]).toFixed(2) + 'px,0)'; });
    if (running) raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (running || !visible) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }
  function setTarget(x, y) { if (x !== x || y !== y) return; tx = clamp(x); ty = clamp(y); kick(); }

  // Pointer (mouse / pen only; touch is handled by the drag listeners below)
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    setTarget((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });

  // Touch drag
  function touchPos(e) {
    var t = e.touches && e.touches[0];
    if (t) setTarget((t.clientX / window.innerWidth) * 2 - 1, (t.clientY / window.innerHeight) * 2 - 1);
  }
  hero.addEventListener('touchstart', touchPos, { passive: true });
  hero.addEventListener('touchmove', touchPos, { passive: true });
  function easeHome() { setTarget(0, 0); }
  hero.addEventListener('touchend', easeHome, { passive: true });
  hero.addEventListener('touchcancel', easeHome, { passive: true });
  hero.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') easeHome(); }, { passive: true });

  // Device orientation
  var orientationOn = false;
  function onOrient(e) {
    if (e.gamma == null || e.beta == null) return;
    setTarget(e.gamma / 30, (e.beta - 45) / 25);
  }
  function listenOrientation() {
    if (orientationOn) return;
    orientationOn = true;
    window.addEventListener('deviceorientation', onOrient, { passive: true });
  }

  // Device orientation parallax where it needs no permission prompt (no button: motion is always on).
  if (typeof window.DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission !== 'function') {
    listenOrientation();
  }

  // Pause when hero is off screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      hero.classList.toggle('hero-paused', !visible);
      anims.forEach(function (a) { if (visible) a.play(); else a.pause(); });
      if (visible) { if (cx !== tx || cy !== ty) kick(); }
      else if (raf) { cancelAnimationFrame(raf); raf = 0; running = false; }
    }).observe(hero);
  }
})();
