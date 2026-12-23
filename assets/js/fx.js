/* Effects engine: one WebGL background shader + one 2D particle layer, themed per page.
   Theme comes from <html data-theme="...">. Plain script, no dependencies; exposes window.LNL_FX.
   - No WebGL: the CSS gradient on <html> stays visible.
   - prefers-reduced-motion: one static shader frame, no particles.
   - Hidden tab: everything stops. Slow GPU: the shader resolution drops by itself. */
(function () {
  var root = document.documentElement;
  var theme = root.getAttribute('data-theme') || 'lab';
  var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function reduced() { return !!(mq && mq.matches); }
  var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  /* ---------- Shaders ---------- */
  var HEAD = [
    'precision highp float;',
    'uniform vec2 R; uniform float T; uniform vec2 M; uniform float S; uniform float P; uniform vec3 K; uniform float Y;',
    'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}',
    'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}',
    'float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return r;}',
    /* s: grid scale, d: density. Twinkling round stars, one per cell. */
    'float st(vec2 p,float s,float d){p*=s;vec2 i=floor(p),f=fract(p)-.5;vec2 r=h2(i);if(r.x>d)return 0.;vec2 o=(h2(i+3.7)-.5)*.7;float t=.55+.45*sin(T*(.6+r.y*2.4)+r.y*40.);return smoothstep(.03+.09*r.y*r.y,.0,length(f-o))*t;}'
  ].join('\n');

  /* q: 0..1 from bottom-left; p: aspect-corrected, centred; m: pointer in p space */
  var MAIN = 'void main(){vec2 q=gl_FragCoord.xy/R;vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec2 m=(M-.5)*vec2(R.x/R.y,1.);vec3 c=scene(q,p,m);c+=(h1(gl_FragCoord.xy+T)-.5)/160.;gl_FragColor=vec4(c,1.);}';

  var SCENES = {
    /* Later Night Lab: the nebula takes the colour of the game you point at */
    lab: 'vec3 scene(vec2 q,vec2 p,vec2 m){' +
      'vec2 u=p*1.5+vec2(T*.012,Y*.35);vec2 w=vec2(fb(u+T*.02),fb(u+4.3-T*.016));float n=fb(u+w*1.7+m*.12);float n2=fb(u*1.7-w+9.);' +
      'vec3 c=vec3(.018,.022,.062);c+=vec3(.30,.13,.62)*smoothstep(.42,.95,n)*.75;c+=vec3(.03,.42,.55)*smoothstep(.5,.95,n2)*.55;' +
      'c+=K*smoothstep(.46,.9,fb(u*1.2+w.yx+2.))*.55;' +
      'float d=length(p-m);c+=K*.10*exp(-d*3.2)*(1.+P*3.);' +
      'vec2 s=p+m*.02;c+=st(s,14.,.35)*vec3(.9,.95,1.)*.8;c+=st(s+m*.02+5.,26.,.3)*vec3(1.,.85,.6)*.55;' +
      'float k=floor(T/7.),l=fract(T/7.)*7.;vec2 a=vec2(h1(vec2(k,1.))*1.4-.9,.55);vec2 dr=normalize(vec2(1.,-.55));vec2 z=p-a-dr*l*1.3;float x=dot(z,-dr),y=abs(dot(z,vec2(-dr.y,dr.x)));' +
      'if(l<1.6)c+=vec3(1.,.85,.6)*smoothstep(.0035,.0,y)*smoothstep(.34,.0,x)*step(0.,x);return c;}',

    /* Santa: midnight aurora that turns into dawn while you scroll */
    santa: 'vec3 scene(vec2 q,vec2 p,vec2 m){' +
      'float d=smoothstep(.45,1.,S);vec3 top=mix(vec3(.016,.035,.125),vec3(.09,.08,.26),d);vec3 low=mix(vec3(.055,.13,.34),vec3(.56,.20,.27),d);' +
      'vec3 c=mix(low,top,smoothstep(0.,.95,q.y));' +
      'c+=st(p+m*.015,16.,.4)*(1.-d*.85)*step(.2,q.y);c+=st(p+m*.03+3.,30.,.3)*vec3(.7,.85,1.)*.6*(1.-d);' +
      'float w=(fb(vec2(p.x*1.5+T*.035+m.x*.2,T*.05))-.5)*.62;float y=p.y-.16-w;' +
      'float ray=.45+.55*ns(vec2(p.x*22.+w*30.,T*.35));float b=smoothstep(-.03,.03,y)*exp(-max(y,0.)*6.5)*ray;' +
      'float y2=p.y-.02-(fb(vec2(p.x*1.1-T*.03,3.+T*.04))-.5)*.7;float b2=smoothstep(-.03,.05,y2)*exp(-max(y2,0.)*5.)*(.5+.5*ns(vec2(p.x*15.-T*.2,T*.3)));' +
      'c+=(vec3(.08,.86,.52)*b*.75+vec3(.22,.38,.95)*b2*.42)*(1.-d)*(1.+P*1.6);' +
      'vec2 sun=vec2(0.,-.62);c+=vec3(1.,.48,.20)*exp(-length((p-sun)*vec2(.7,1.5))*3.)*d*.8;return c;}',

    /* Nonna: the terracotta kitchen floor, lit by the oven */
    nonna: 'vec3 scene(vec2 q,vec2 p,vec2 m){' +
      'vec2 u=vec2(p.x,p.y-Y*.5)*6.5;vec2 i=floor(u),f=fract(u);float r=h1(i);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));' +
      'vec3 a=mix(vec3(.47,.235,.165),vec3(.55,.295,.21),r);a*=mix(.9,1.06,mod(i.x+i.y,2.));a*=.9+.18*fb(u*2.3+r*9.);' +
      'a=mix(vec3(.30,.115,.075),a,smoothstep(.012,.05,e));a+=.05*smoothstep(.09,.05,e)*step(f.x,.5)*step(.5,f.y);' +
      'float fl=.86+.14*ns(vec2(T*3.2,1.))+.06*sin(T*11.);float g=exp(-length(p-vec2(0.,-.55))*1.25)*fl;' +
      'float g2=exp(-length(p-m)*2.4)*(.55+P*1.2);vec3 c=a*(.62+vec3(.62,.42,.24)*g+vec3(.42,.30,.18)*g2);' +
      'float s=fb(vec2(p.x*2.6+sin(T*.2)*.3,p.y*1.6-T*.16));c+=vec3(1.,.86,.68)*smoothstep(.56,.95,s)*.13;return c;}',

    /* Solitaire Pulse: felt table with a heartbeat running across it */
    pulse: 'float ecg(float x){float b=fract(x);float y=.05*exp(-pow((b-.28)*26.,2.));y-=.10*exp(-pow((b-.44)*60.,2.));y+=.62*exp(-pow((b-.48)*62.,2.));y-=.22*exp(-pow((b-.525)*60.,2.));y+=.09*exp(-pow((b-.70)*17.,2.));return y;}' +
      'vec3 scene(vec2 q,vec2 p,vec2 m){' +
      'vec3 c=mix(vec3(.004,.115,.135),vec3(.005,.27,.285),exp(-length(p-vec2(.25,.12))*1.5));c*=.88+.2*ns(gl_FragCoord.xy*.7)*ns(gl_FragCoord.xy*.23);' +
      'float beat=pow(max(0.,1.-fract(T*.95)),5.);c+=vec3(.02,.13,.12)*beat*exp(-length(p)*1.8);' +
      'float x=p.x*.72;float amp=(.34+P*.5)*(.75+.45*exp(-abs(p.x-m.x)*2.5));float v=(p.y-Y*1.0+.30)-ecg(x)*amp;' +
      'float dx=.004;float sl=(ecg(x+dx)-ecg(x-dx))*amp/(2.*dx)*.72;float dl=abs(v)/sqrt(1.+sl*sl);' +
      'float hd=fract(T*.24)*2.9-1.45;float tr=hd-p.x;float tail=tr>0.?exp(-tr*1.1):0.;' +
      'vec3 g=vec3(1.,.74,.20);c+=g*(smoothstep(.0045,.0008,dl)*(.13+tail)+exp(-dl*48.)*tail*.38);c+=g*exp(-length(vec2(tr,v))*34.)*1.2;return c;}',

    /* Master Work: the mosaic wall; the lamp follows the pointer */
    forge: 'vec3 pal(float r){if(r<.2)return vec3(.05,.42,.35);if(r<.4)return vec3(.78,.50,.10);if(r<.55)return vec3(.10,.36,.58);if(r<.7)return vec3(.62,.21,.10);if(r<.86)return vec3(.55,.44,.30);return vec3(.16,.13,.11);}' +
      'vec3 scene(vec2 q,vec2 p,vec2 m){vec2 u=vec2(p.x,p.y-Y*.5)*13.;vec2 i=floor(u);vec2 o=(h2(i+1.3)-.5)*.10;vec2 f=fract(u)-.5-o;float r=h1(i);' +
      'float b=max(abs(f.x),abs(f.y));float t=smoothstep(.45,.40,b);vec3 a=pal(r)*(.78+.4*h1(i+9.));float ed=smoothstep(.30,.42,max(f.y,-f.x));' +
      'float sw=pow(max(0.,sin(dot(i,vec2(.23,.31))-T*.55+r*1.2)),14.);float l=exp(-length(p-m)*2.7)*(.95+P*1.5);' +
      'float g=exp(-length((p-vec2(-.35,.5))*vec2(.8,1.))*1.5)*.5;vec3 c=vec3(.035,.022,.014)+a*t*(.11+l+g*.8+sw*.36)+vec3(1.,.8,.45)*ed*t*(.05+l*.28+sw*.28);' +
      'c+=vec3(1.,.55,.16)*l*.07;return c;}',

    /* Ballers21: night court under the floodlights */
    court: 'float ln(float d,float w){return smoothstep(w,w*.35,abs(d));}' +
      'vec3 scene(vec2 q,vec2 p,vec2 m){float z=1./(1.12-q.y*.62);vec2 u=vec2(p.x*z*1.05,(q.y*z-.1)*1.25-Y*.6);' +
      'float n=ns(gl_FragCoord.xy*.55);vec3 c=vec3(.040,.038,.040)+.022*n+.03*fb(u*5.);' +
      'float l=ln(length(u-vec2(0.,.05))-.78,.011);l=max(l,ln(length(u-vec2(0.,.62))-.21,.010));vec2 k=abs(u-vec2(0.,.30));l=max(l,ln(max(k.x-.21,k.y-.33),.010));' +
      'l*=.55+.45*smoothstep(.3,.62,fb(u*9.));c+=vec3(1.,.40,.08)*l*.62*(1.+P*1.5);' +
      'float sw=sin(T*.22)*.55;float a=exp(-pow((p.x-sw-(p.y-.6)*.5)*2.3,2.));float b=exp(-pow((p.x+sw+(p.y-.6)*.5)*2.3,2.));c+=vec3(1.,.62,.36)*(a+b)*.055*(.5+q.y);' +
      'vec2 g=fract(gl_FragCoord.xy/7.)-.5;float ht=smoothstep(.34,.18,length(g)/max(.05,exp(-length(p-m)*3.)*1.25));c+=vec3(1.,.42,.08)*ht*.20;return c;}',

    /* Sync or Sink: deep water */
    sink: 'vec3 scene(vec2 q,vec2 p,vec2 m){vec3 c=mix(vec3(.004,.03,.075),vec3(.01,.22,.30),q.y);' +
      'for(int i=0;i<5;i++){float k=float(i);float y=.26-k*.15+sin(p.x*(2.+k*.6)+T*(.5+k*.13)+k)*.035+sin(p.x*5.-T*.7+k*2.)*.012;c=mix(c,vec3(.01,.16-k*.025,.24-k*.03),smoothstep(.004,-.004,p.y-y)*.6);c+=vec3(.25,.9,1.)*smoothstep(.006,0.,abs(p.y-y))*.25;}' +
      'float s=pow(max(0.,1.-abs(ns(p*7.+T*.4)-ns(p*7.-T*.3+4.))*3.),6.);c+=vec3(.2,.8,.9)*s*.10*q.y;return c+vec3(.1,.5,.6)*exp(-length(p-m)*4.)*(.15+P);}',

    /* Wordfall: runes raining in the dark */
    word: 'vec3 scene(vec2 q,vec2 p,vec2 m){vec3 c=mix(vec3(.02,.008,.05),vec3(.10,.03,.20),fb(p*2.+T*.04));vec2 g=vec2(30.,30.);vec2 u=p*g;float cx=floor(u.x);float sp=1.5+h1(vec2(cx,2.))*4.;u.y+=T*sp;vec2 i=vec2(cx,floor(u.y)),f=fract(u);' +
      'float on=step(.5,h1(i*3.+floor(f*4.)))*step(.12,f.x)*step(f.x,.8)*step(.12,f.y)*step(f.y,.85);float fd=fract(h1(vec2(cx,5.))+(p.y+.5)*.9+T*sp/g.y);' +
      'c+=vec3(.72,.42,1.)*on*pow(1.-fd,5.)*.75;return c+vec3(.4,.2,.8)*exp(-length(p-m)*4.)*(.18+P);}'
  };

  var canvas, gl, prog, U = {}, scale = coarse ? .5 : .66, alive = false;
  var mx = .5, my = .55, tmx = .5, tmy = .55, pulse = 0;
  var tint = [1, .71, .16], ttint = [1, .71, .16];
  var t0 = performance.now(), last = 0, slow = 0, frames = 0;

  function hex(c) {
    var n = parseInt(String(c).replace('#', ''), 16);
    return n === n ? [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255] : [1, .71, .16];
  }
  function compile(type, code) {
    var s = gl.createShader(type);
    gl.shaderSource(s, code); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('fx shader:', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  function setupGL() {
    canvas = document.createElement('canvas');
    canvas.className = 'fx-bg'; canvas.setAttribute('aria-hidden', 'true');
    gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return false;
    var v = compile(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
    var f = compile(gl.FRAGMENT_SHADER, HEAD + '\n' + (SCENES[theme] || SCENES.lab) + '\n' + MAIN);
    if (!v || !f) return false;
    prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['R', 'T', 'M', 'S', 'P', 'K', 'Y'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); alive = false; canvas.style.display = 'none'; });
    document.body.insertBefore(canvas, document.body.firstChild);
    root.classList.add('has-fx');
    return true;
  }
  var W = 0, H = 0;
  function sizeGL() {
    if (!gl) return;
    var k = Math.min(scale, 1280 / Math.max(W, 1));
    canvas.width = Math.max(2, Math.round(W * k)); canvas.height = Math.max(2, Math.round(H * k));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function progress() {
    var max = root.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }
  function draw(now) {
    gl.uniform2f(U.R, canvas.width, canvas.height);
    gl.uniform1f(U.T, reduced() ? 12 : (now - t0) / 1000 % 3600);
    gl.uniform2f(U.M, mx, 1 - my);
    gl.uniform1f(U.S, progress());
    gl.uniform1f(U.P, pulse);
    gl.uniform3fv(U.K, tint);
    gl.uniform1f(U.Y, window.scrollY / Math.max(H, 1));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- Particles ---------- */
  var RED = '#ff4d5a', GREEN = '#3ccf7a', GOLD = '#ffd25a';
  var KIT = {
    lab:    { ambient: 'glow',  n: 26, colors: ['#ffb629', '#b76cff', '#22d3ee'], burst: 'glow' },
    santa:  { ambient: 'snow',  n: 130, colors: ['#ffffff', '#dcecff'], burst: 'confetti', bc: [RED, GREEN, GOLD, '#fff'] },
    nonna:  { ambient: 'flour', n: 46, colors: ['#fff4dc', '#ffd9a0'], burst: 'splat', bc: ['#d63a24', '#e8472f', '#ffe06a', '#fff4dc', '#3f8a4a'] },
    pulse:  { ambient: 'suit',  n: 18, colors: ['#f5b82e', '#1fa39a'], burst: 'suit', bc: ['#f5b82e', '#ffe39a', '#ff6b5e'] },
    forge:  { ambient: 'ember', n: 34, colors: ['#ffb03a', '#ff7a2f'], burst: 'tile', bc: ['#1f9d85', '#e0a526', '#2f7fc0', '#c4532a', '#f3e3c2'] },
    court:  { ambient: 'flour', n: 16, colors: ['#ff9a55', '#ffffff'], burst: 'glow', bc: ['#ff7a1f', '#ffb27a', '#fff'] },
    sink:   { ambient: 'bubble', n: 26, colors: ['#9ff3ff'], burst: 'bubble' },
    word:   { ambient: 'glow',  n: 22, colors: ['#b76cff', '#e2c8ff'], burst: 'glow' }
  };
  var kit = KIT[theme] || KIT.lab;
  var pc, cx, dpr = 1, amb = [], live = [], wind = 0, SUITS = ['♠', '♥', '♦', '♣'], sprites = {};

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.random() * a.length | 0]; }
  function softDot(color) { // pre-rendered soft disc: far cheaper than shadowBlur
    if (sprites[color]) return sprites[color];
    var c = document.createElement('canvas'); c.width = c.height = 32;
    var g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, color); r.addColorStop(.35, color); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.globalAlpha = 1; g.fillStyle = r; g.fillRect(0, 0, 32, 32);
    return (sprites[color] = c);
  }
  function spawn(p, first) {
    var k = kit.ambient, up = k === 'ember' || k === 'bubble' || k === 'suit' || k === 'glow';
    p.z = rnd(.25, 1); p.x = rnd(-.05, 1.05) * W; p.y = first ? rnd(0, H) : (up ? H + 20 : -20);
    p.c = pick(kit.colors); p.ph = rnd(0, 6.3); p.g = pick(SUITS); p.a = rnd(.35, .9); p.vx = 0; p.vy = 0;
    if (k === 'snow') { p.s = 2 + p.z * p.z * 7; p.v = 26 + p.z * 74; }
    else if (k === 'flour') { p.s = 2 + p.z * 5; p.v = 6 + p.z * 14; p.a *= .6; }
    else if (k === 'ember') { p.s = 2 + p.z * 4; p.v = -(22 + p.z * 50); }
    else if (k === 'bubble') { p.s = 3 + p.z * 10; p.v = -(16 + p.z * 46); }
    else if (k === 'suit') { p.s = 14 + p.z * 26; p.v = -(7 + p.z * 15); p.a = .06 + p.z * .14; }
    else { p.s = 2 + p.z * 5; p.v = -(4 + p.z * 11); p.a *= .75; }
    return p;
  }
  function setupParticles() {
    pc = document.createElement('canvas');
    pc.className = 'fx-top'; pc.setAttribute('aria-hidden', 'true');
    cx = pc.getContext('2d');
    document.body.appendChild(pc);
  }
  function sizeParticles() {
    if (!pc) return;
    dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
    pc.width = W * dpr; pc.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(kit.n * Math.min(1, .35 + W / 1900));
    while (amb.length < n) amb.push(spawn({}, true));
    amb.length = n;
  }
  function shape(p, a) {
    cx.globalAlpha = a;
    switch (p.k) {
      case 'confetti': case 'tile':
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
        cx.scale(1, p.k === 'tile' ? 1 : Math.cos(p.r * 1.7)); cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * (p.k === 'tile' ? 1 : .6)); cx.restore(); break;
      case 'splat':
        cx.fillStyle = p.c; cx.beginPath(); cx.ellipse(p.x, p.y, p.s * .62, p.s * .46, p.r, 0, 6.3); cx.fill(); break;
      case 'suit':
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r || Math.sin(p.ph) * .3); cx.fillStyle = p.c; cx.font = p.s + 'px serif'; cx.textAlign = 'center'; cx.fillText(p.g, 0, p.s * .35); cx.restore(); break;
      case 'bubble':
        cx.strokeStyle = p.c; cx.lineWidth = 1.4; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 6.3); cx.stroke(); break;
      default: cx.drawImage(softDot(p.c), p.x - p.s, p.y - p.s, p.s * 2, p.s * 2);
    }
  }
  function stepParticles(dt, now) {
    cx.clearRect(0, 0, W, H);
    // Ambient particles own the hero, then thin out so they never fight the text.
    var depth = Math.min(1, window.scrollY / (H * .9)), vis = 1 - depth * .72, i, p;
    wind *= Math.pow(.18, dt);
    for (i = 0; i < amb.length; i++) {
      p = amb[i]; p.ph += dt * (.6 + p.z); p.k = kit.ambient;
      p.y += p.v * dt; p.x += (Math.sin(p.ph) * 14 * p.z + wind * p.z) * dt + p.vx * dt; p.vx *= Math.pow(.2, dt);
      if (p.y > H + 30 || p.y < -30) spawn(p, false);
      if (p.x < -40) p.x = W + 30; else if (p.x > W + 40) p.x = -30;
      var a = p.a * vis;
      if (p.k === 'ember' || p.k === 'glow') a *= .55 + .45 * Math.sin(p.ph * 2.3);
      if (i / amb.length < 1 - depth * .5) shape(p, Math.max(0, a));
    }
    for (i = live.length - 1; i >= 0; i--) {
      p = live[i]; p.t += dt;
      if (p.t >= p.l) { live.splice(i, 1); continue; }
      p.vy += p.gr * dt; p.vx *= Math.pow(.35, dt); p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      shape(p, Math.min(1, (p.l - p.t) / (p.l * .4)));
    }
    cx.globalAlpha = 1;
  }

  /* Particle burst in viewport coordinates. opt: { n, colors, kind, power } */
  function burst(x, y, opt) {
    opt = opt || {};
    pulse = Math.min(1, pulse + (opt.pulse == null ? .6 : opt.pulse));
    if (reduced() || !cx) return;
    var kind = opt.kind || kit.burst, cols = opt.colors || kit.bc || kit.colors, pw = opt.power || 1;
    var n = Math.min(opt.n || 26, 260 - live.length);
    for (var i = 0; i < n; i++) {
      var a = rnd(0, 6.283), v = rnd(60, 430) * pw;
      live.push({ k: kind, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130 * pw, gr: kind === 'bubble' || kind === 'glow' ? 40 : 720,
        s: kind === 'suit' ? rnd(14, 28) : rnd(5, kind === 'splat' ? 20 : 12), c: pick(cols), r: rnd(0, 6.3), vr: rnd(-9, 9), g: pick(SUITS), t: 0, l: rnd(.5, 1.25) });
    }
  }

  /* ---------- Loop ---------- */
  var raf = 0, acc = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(.05, (now - last) / 1000 || .016);
    if (last && now - last > 30) slow++;
    last = now; frames++;
    if (frames === 90) { // auto quality: judge a window of 90 frames
      if (slow > 40 && scale > .3) { scale *= .7; sizeGL(); }
      frames = 0; slow = 0;
    }
    var e = 1 - Math.pow(.002, dt);
    mx += (tmx - mx) * e; my += (tmy - my) * e; pulse *= Math.pow(.09, dt);
    for (var i = 0; i < 3; i++) tint[i] += (ttint[i] - tint[i]) * e * .6;
    acc += dt;
    if (alive && acc > .024) { acc = 0; draw(now); } // the backdrop does not need more than ~40 fps
    if (cx) stepParticles(dt, now);
  }
  function start() { if (!raf && !document.hidden && !reduced()) { last = 0; raf = requestAnimationFrame(loop); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function still() { stop(); if (cx) cx.clearRect(0, 0, W, H); live.length = 0; if (alive) draw(performance.now()); }

  function resize() {
    var w = root.clientWidth, h = window.innerHeight;
    if (w === W && Math.abs(h - H) < 120 && H) return; // mobile URL bar: ignore small height changes
    W = w; H = h; sizeGL(); sizeParticles();
    if (reduced()) still();
  }
  function init() {
    alive = setupGL();
    if (!alive && canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    setupParticles(); resize();
    var acc0 = theme === 'lab' ? '#8a4dff' : getComputedStyle(root).getPropertyValue('--accent').trim();
    if (/^#[0-9a-f]{6}$/i.test(acc0)) { tint = hex(acc0); ttint = tint.slice(); }
    window.addEventListener('resize', resize);
    var px = 0;
    window.addEventListener('pointermove', function (e) {
      tmx = e.clientX / W; tmy = e.clientY / H;
      wind = Math.max(-420, Math.min(420, wind + (e.clientX - px) * 1.1)); px = e.clientX;
    }, { passive: true });
    window.addEventListener('scroll', function () { if (reduced() && alive) draw(performance.now()); }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    // Every primary button answers with the theme's own burst.
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('.btn-primary, [data-burst]');
      if (b) burst(e.clientX, e.clientY, { n: 34 });
    });
    function motionChange() { if (reduced()) still(); else start(); }
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', motionChange); else if (mq.addListener) mq.addListener(motionChange); }
    motionChange();
  }

  window.LNL_FX = {
    burst: burst,
    burstAt: function (el, opt) { var r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, opt); },
    tint: function (c) { ttint = hex(c); },
    pulse: function (v) { pulse = Math.min(1, pulse + (v || .6)); },
    progress: progress, reduced: reduced
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
