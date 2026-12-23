/* Small playable moments, one per game page. Each builder returns a <section>. Exposes window.LNL_TOYS. */
(function () {
  var el = window.LNL_STORE.el;
  var FX = window.LNL_FX || { burst: function () {}, burstAt: function () {}, reduced: function () { return true; } };
  function can(n) { return !FX.reduced() && n.animate; }
  function centre(n, box) { var r = n.getBoundingClientRect(), b = box.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; }
  function shell(cls, heading, text) {
    var s = el('section', 'g-section toy ' + cls);
    s.appendChild(el('h2', 'g-h2', null, heading));
    s.appendChild(el('p', 'toy-text', { 'aria-live': 'polite' }, text));
    return s;
  }

  /* Santa: red gift to the left chimney, green gift to the right one */
  function chimneys() {
    var ASK = { l: 'The left chimney wants the red gift.', r: 'The right chimney wants the green gift.' };
    var s = shell('toy-chimneys', 'Right gift, right chimney', ASK.l), say = s.querySelector('.toy-text');
    var roof = el('div', 'roof'), want = 'l', done = 0, over = false, ch = {}, btn = {};
    function chimney(k) {
      var c = el('div', 'chimney chimney--' + k, { 'aria-hidden': 'true' });
      c.appendChild(el('span', 'chimney-call', null, 'Gift!'));
      c.appendChild(el('span', 'chimney-cap')); c.appendChild(el('span', 'chimney-body'));
      return c;
    }
    ch.l = chimney('l'); ch.r = chimney('r');
    var santa = el('img', 'roof-santa', { src: 'assets/games/santa/runner.webp', alt: '', width: 420, height: 418, loading: 'lazy' });
    roof.appendChild(ch.l); roof.appendChild(santa); roof.appendChild(ch.r);
    s.appendChild(roof);
    var bar = el('div', 'toy-actions');
    [['l', 'Red gift', 'Q'], ['r', 'Green gift', 'E']].forEach(function (d) {
      var b = el('button', 'gift-btn gift-btn--' + d[0], { type: 'button' }, d[1]);
      b.appendChild(el('kbd', null, { 'aria-hidden': 'true' }, d[2]));
      b.addEventListener('click', function () { toss(d[0]); });
      btn[d[0]] = b; bar.appendChild(b);
    });
    s.appendChild(bar);
    var score = el('p', 'toy-score', null, '0 / 10');
    bar.insertBefore(score, btn.r);
    function light() { ['l', 'r'].forEach(function (k) { ch[k].classList.toggle('is-open', !over && k === want); }); }
    function toss(k) {
      if (over) { over = false; done = 0; }
      var hit = k === want, target = ch[k], a = centre(santa, roof), b = centre(target.querySelector('.chimney-cap'), roof);
      function land() {
        if (hit) FX.burstAt(target.querySelector('.chimney-cap'), { n: 26, power: .8, colors: k === 'l' ? ['#ff4d5a', '#ffd25a', '#fff'] : ['#3ccf7a', '#ffd25a', '#fff'] });
        else if (can(target)) target.animate([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 260);
      }
      if (can(roof)) {
        var g = el('span', 'gift gift--' + k); roof.appendChild(g);
        g.animate([
          { transform: 'translate(' + a[0] + 'px,' + a[1] + 'px) scale(.5)' },
          { transform: 'translate(' + (a[0] + b[0]) / 2 + 'px,' + (Math.min(a[1], b[1]) - 90) + 'px) rotate(200deg) scale(1.1)', easing: 'ease-in' },
          { transform: 'translate(' + b[0] + 'px,' + b[1] + 'px) rotate(400deg) scale(.7)' }
        ], { duration: 460, easing: 'ease-out' }).onfinish = function () { g.remove(); land(); };
        santa.animate([{ transform: 'none' }, { transform: 'translateY(-14px) rotate(' + (k === 'l' ? -5 : 5) + 'deg)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
      } else land();
      if (hit) { done++; want = Math.random() < .5 ? 'l' : 'r'; if (done >= 10) over = true; say.textContent = over ? 'Ten out of ten. Now try it at full speed.' : ASK[want]; }
      else say.textContent = 'Wrong chimney. ' + ASK[want];
      score.textContent = done + ' / 10';
      light();
    }
    var seen = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { threshold: .5 }).observe(roof);
    document.addEventListener('keydown', function (e) {
      if (!seen || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
      var k = e.key.toLowerCase();
      if (k === 'q') toss('l'); else if (k === 'e') toss('r');
    });
    light();
    return s;
  }

  /* Nonna: the police line-up. Slipper justice. */
  function lineup() {
    var CRIMES = [
      ['pineapple', 'Pineapple', 'Found on a pizza', 4, 158 / 153],
      ['cream', 'Cream', 'Caught in a carbonara', 4, 166 / 119],
      ['pizza', 'Hawaiian Pizza', 'Mastermind', 6, 403 / 320],
      ['ketchup', 'Ketchup', 'Seen near the pasta', 4, 122 / 123],
      ['ham', 'Ham cube', 'Armed with toothpicks', 4, 160 / 142]
    ];
    var s = shell('toy-lineup', 'Who did it?', 'Point at a suspect. Nonna will handle it.'), say = s.querySelector('.toy-text');
    var wall = el('div', 'wall'), row = el('div', 'suspects'), left = CRIMES.length, busy = false;
    var nonna = el('div', 'sprite wall-nonna', { 'aria-hidden': 'true' });
    nonna.style.cssText = 'background-image:url(assets/games/nonna/nonna-throw.webp);--n:4;--ar:' + (167 / 262);
    CRIMES.forEach(function (c) {
      var b = el('button', 'suspect suspect--' + c[0], { type: 'button', 'aria-label': 'Throw the slipper at ' + c[1] });
      var sp = el('span', 'sprite'); sp.style.cssText = 'background-image:url(assets/games/nonna/' + c[0] + '.webp);--n:' + c[3] + ';--ar:' + c[4];
      b.appendChild(sp);
      b.appendChild(el('span', 'suspect-stamp', { 'aria-hidden': 'true' }, 'Guilty'));
      var tag = el('span', 'suspect-tag'); tag.appendChild(el('b', null, null, c[1])); tag.appendChild(el('span', null, null, c[2]));
      b.appendChild(tag);
      b.addEventListener('click', function () { if (!busy) judge(b, sp, c[1]); });
      row.appendChild(b);
    });
    wall.appendChild(row); wall.appendChild(nonna); s.appendChild(wall);
    function judge(b, sp, name) {
      function hit() {
        FX.burstAt(sp, { n: 30, power: .9 });
        if (can(sp)) sp.animate([{ transform: 'none' }, { transform: 'scale(1.35,.6) rotate(-8deg)' }, { transform: 'scale(.85,1.2) rotate(6deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
        if (!b.classList.contains('is-guilty')) { b.classList.add('is-guilty'); left--; }
        say.textContent = left ? name + ': guilty.' : 'The kitchen is clean. For now.';
      }
      if (!can(wall)) { hit(); return; }
      busy = true;
      nonna.classList.add('is-throwing');
      var a = centre(nonna, wall), z = centre(sp, wall), sl = el('img', 'slipper', { src: 'assets/games/nonna/slipper.webp', alt: '' });
      wall.appendChild(sl);
      function at(p, r) { return 'translate(' + p[0] + 'px,' + p[1] + 'px) translate(-50%,-50%) rotate(' + r + 'deg)'; }
      sl.animate([{ transform: at(a, 0) }, { transform: at(z, 720) }], { duration: 330, delay: 160, fill: 'both', easing: 'ease-in' }).onfinish = function () {
        hit();
        sl.animate([{ transform: at(z, 720) }, { transform: at([(a[0] + z[0]) / 2, Math.min(a[1], z[1]) - 40], 1080) }, { transform: at(a, 1440) }], { duration: 480, fill: 'both', easing: 'ease-out' }).onfinish = function () {
          sl.remove(); nonna.classList.remove('is-throwing'); busy = false;
        };
      };
    }
    return s;
  }

  /* Master Work: lay the missing tiles, finish the columns */
  function mosaic() {
    var COLS = 7, ROWS = 4, C = ['#1f9d85', '#e0a526', '#2f7fc0', '#c4532a', '#f3e3c2'];
    var s = shell('toy-mosaic', 'Lay the missing tiles', 'Finish a column for a bonus.'), say = s.querySelector('.toy-text');
    var g = el('div', 'mosaic', { role: 'group', 'aria-label': 'Mosaic wall' }), cells = [], score = 0;
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) (function (r, c) {
      var open = (r * 3 + c * 5) % 4 === 0 || (r + c * 2) % 5 === 0;
      var n = el(open ? 'button' : 'span', 'tess' + (open ? '' : ' is-set'), open ? { type: 'button', 'aria-label': 'Lay tile, row ' + (r + 1) + ', column ' + (c + 1) } : null);
      n.style.setProperty('--c', C[(c * 2 + r) % 5]);
      n.set = !open; n.col = c; cells.push(n); g.appendChild(n);
      if (open) n.addEventListener('click', function () {
        if (n.set) return;
        n.set = true; n.classList.add('is-set'); n.setAttribute('aria-disabled', 'true'); score += 10;
        FX.burstAt(n, { n: 9, power: .5, pulse: .25 });
        var col = cells.filter(function (x) { return x.col === c; });
        if (col.every(function (x) { return x.set; })) { score += 50; col.forEach(function (x) { FX.burstAt(x, { n: 8, power: .8 }); x.classList.add('is-gold'); }); }
        say.textContent = cells.every(function (x) { return x.set; }) ? 'A true masterpiece: ' + score + ' points.' : score + ' points';
      });
    })(r, c);
    s.appendChild(g);
    return s;
  }

  /* Ballers21: tap to 21 */
  function counter() {
    var s = shell('toy-counter', 'First to 21', 'Tap the ball to score.'), say = s.querySelector('.toy-text'), n = 0;
    var b = el('button', 'ball', { type: 'button', 'aria-label': 'Score a point' });
    var num = el('span', 'ball-score', { 'aria-hidden': 'true' }, '0');
    b.appendChild(num); s.appendChild(b);
    b.addEventListener('click', function (e) {
      n = n >= 21 ? 1 : n + 1; num.textContent = n;
      s.classList.toggle('is-tense', n === 20); s.classList.toggle('is-won', n === 21);
      say.textContent = n === 21 ? '21! Game over. Run it back?' : n === 20 ? 'Match point.' : n >= 17 ? n + '. Getting tense.' : n + (n === 1 ? ' point' : ' points');
      FX.burstAt(b, { n: n === 21 ? 110 : 12, power: n === 21 ? 1.9 : .9, kind: n === 21 ? 'confetti' : 'glow' });
      if (can(b)) b.animate([{ transform: 'none' }, { transform: 'scale(1.12,.86) translateY(8%)' }, { transform: 'scale(.95,1.07) translateY(-9%)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    });
    return s;
  }

  window.LNL_TOYS = { chimneys: chimneys, lineup: lineup, mosaic: mosaic, counter: counter };
})();
