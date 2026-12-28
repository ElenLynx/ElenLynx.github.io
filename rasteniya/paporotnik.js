// Папоротник растёт из закрученных ростков.
// data-mode="page": крупные бледные листья на весь экран позади текста.
// data-mode="bed":  заросшая полоса. Листья шевелятся от мыши или пальца, а из зарослей выглядывает рысь.
// Если нажать рыси на нос, она клацнет зубами и спрячется.
(function () {
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, dir = (document.currentScript || {}).src || '', i;
  dir = dir.replace(/[^\/]*$/, '');
  // Одно «пёрышко» длиной 1 с зубчатым краем
  var pinna = new Path2D(), N = 7;
  pinna.moveTo(0, 0);
  for (i = 0; i < N; i++) { var a = i / N, b = (i + 1) / N, w = .125 * Math.pow(1 - a, .7); pinna.quadraticCurveTo(a + .04, -w * 1.15, b - .01, -w * .82); pinna.lineTo(b, -w * .3); }
  pinna.lineTo(1, 0);
  for (i = N - 1; i >= 0; i--) { var c = i / N, d = (i + 1) / N, v = .125 * Math.pow(1 - c, .7); pinna.lineTo(d, v * .3); pinna.lineTo(d - .01, v * .82); pinna.quadraticCurveTo(c + .04, v * 1.15, c, 0); }
  pinna.closePath();
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function clamp(x, m, n) { return x < m ? m : x > n ? n : x; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function mix(p, q, t) { return 'rgb(' + p.map(function (x, k) { return Math.round(x + (q[k] - x) * t); }).join(',') + ')'; }
  var YOUNG = [168, 196, 98], DARK = [[33, 66, 42], [44, 84, 50], [58, 104, 58], [78, 128, 68], [102, 152, 80]], LIGHT = [[42, 80, 50], [56, 102, 60], [74, 124, 68], [98, 150, 80], [128, 176, 96]];

  function build(cv, W, H, page) {
    var r = rng(+cv.dataset.seed || 7), n = page ? clamp(Math.round(W / 105), 6, 15) : clamp(Math.round(W / 21), 20, 74), out = [];
    for (var k = 0; k < n; k++) {
      var depth = k / n, lean = (r() - .5) * (page ? 1.1 : 1.5), x = W * ((k * .618034 + r() * .03) % 1), L;
      if (page) { L = Math.min(H * .98, W * 1.5) * (.72 + .36 * r()); lean += (x / W - .5) * -.5; }
      else L = H * (1.1 - .42 * depth) * (.84 + .28 * r());
      out.push({ x: x, lean: lean, L: L, side: lean < 0 ? -1 : 1, droop: .55 + .75 * r(), tone: Math.min(4, Math.floor(depth * 4 + r() * 1.3)), start: depth * (page ? 14 : 7) + r() * 1.5, dur: page ? 15 + r() * 4 : 6.5 + r() * 2.5, b: 0, v: 0, soft: .75 + .5 * r() });
    }
    return out;
  }
  function frond(g, f, H, t, q, S, box) {
    if (t < f.start) return;
    var p = ease((t - f.start) / f.dur), L = f.L * (.3 + .7 * p), ds = L / S, u = p * 1.12, x = f.x, y = H * (1 + .07 * p), th = f.lean * (.35 + .65 * p) * .62 + f.b / L * .8, pts = [[x, y, th]], k;
    for (k = 1; k <= S; k++) {
      var s = k / S; th += f.side * f.droop * p * 1.5 * s / S;
      if (s > u) th -= f.side * (17 + 26 * (s - u)) / S;               // ещё не развернувшийся кончик закручен улиткой
      x += Math.sin(th) * ds; y -= Math.cos(th) * ds; pts.push([x, y, th]);
    }
    if (box) { var m0 = f.L * .3; pts.forEach(function (P) { box[0] = Math.min(box[0], P[0] - m0); box[1] = Math.min(box[1], P[1] - m0 * .8); box[2] = Math.max(box[2], P[0] + m0); }); return; }
    var col = mix(YOUNG, DARK[f.tone], ease(p * 1.15 - .1)), ox = f.ox || 0, oy = f.oy || 0;
    g.setTransform(q, 0, 0, q, -ox * q, -oy * q); g.strokeStyle = mix([150, 160, 90], [92, 104, 58], p); g.lineCap = 'round';
    for (k = 0; k < S; k += 2) { g.lineWidth = Math.max(.7, L * .012 * (1 - .8 * k / S), k / S > u ? Math.min(6, L * .03) * (1 - .45 * k / S) : 0); g.beginPath(); g.moveTo(pts[k][0], pts[k][1]); g.lineTo(pts[k + 1][0], pts[k + 1][1]); g.lineTo(pts[k + 2][0], pts[k + 2][1]); g.stroke(); }
    var light = mix([190, 214, 118], LIGHT[f.tone], ease(p * 1.15 - .1));
    for (k = 4; k <= S; k += 2) {
      var e = k / S, z = (e - .06) / .94, o = ease((u - e) / .3 + .25), len = f.L * .27 * Math.pow(z, .45) * Math.pow(1 - z * .97, .75) * 1.25 * (.1 + .9 * o) * (.35 + .65 * p);
      if (len < 1) continue;
      var an = .35 + .85 * o - .35 * e, P = pts[k];
      for (var m = -1; m < 2; m += 2) {
        var w = P[2] - Math.PI / 2 + m * an, cs = Math.cos(w) * len * q, sn = Math.sin(w) * len * q;
        g.fillStyle = m * f.side < 0 ? light : col; g.setTransform(cs, sn, -sn, cs, (P[0] - ox) * q, (P[1] - oy) * q); g.fill(pinna);
      }
    }
  }

  // ---------- фон на весь экран ----------
  function page(cv) {
    var W, H, q, list, base = document.createElement('canvas'), baked, done = false, t0 = null, last = 0, gap = 40, held = 0;
    function size() { W = cv.clientWidth; H = cv.clientHeight; q = Math.min(1.25, window.devicePixelRatio || 1); cv.width = base.width = W * q; cv.height = base.height = H * q; baked = 0; list = build(cv, W, H, true); list.sort(function (a, b) { return a.start + a.dur - b.start - b.dur; }); }
    function draw(t) {
      var g = cv.getContext('2d'), b = base.getContext('2d');
      while (baked < list.length && t >= list[baked].start + list[baked].dur) frond(b, list[baked++], H, t, q, 60);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base, 0, 0);
      for (var k = baked; k < list.length; k++) frond(g, list[k], H, t, q, 60);
    }
    function step(now) {
      if (t0 === null) t0 = now;
      // Пока на экране идёт видео, фон не дорисовываем: иначе видеокарта не справляется и видео обрывается
      if (window.videoIdet) { if (held) t0 += now - held; held = now; requestAnimationFrame(step); return; }
      held = 0;
      if (now - last > gap) { last = now; var z = performance.now(); draw((now - t0) / 1000); gap = Math.max(40, (performance.now() - z) * 3); }
      if (baked < list.length) requestAnimationFrame(step); else { done = true; draw(99); }
    }
    size(); if (still) { done = true; draw(99); } else requestAnimationFrame(step);
    var ww = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth === ww) return; ww = window.innerWidth; size(); if (done) draw(99); });
  }

  // ---------- живая полоса ----------
  var pics = null;
  function lynxPics() { if (!pics) pics = ['rys', 'rys-mig', 'rys-past'].map(function (n) { var m = new Image(); m.src = dir + n + '.webp'; return m; }); return pics; }
  function bed(cv) {
    var touched = -9999, W, H, q, list, t0 = null, grown = false, running = false, last = 0, clock = 0, box = cv.parentElement, g = cv.getContext('2d');
    var ptr = { x: 0, y: 0, vx: 0, on: false, seen: -99 }, cat = { x: 0, p: 0, want: false, until: 0, next: 0, moved: 0, look: 0, ly: 0, blink: 2, bite: 0, fast: false, nx: 0, ny: 0, nr: 0 };
    function size() { W = cv.clientWidth; H = cv.clientHeight; q = Math.min(1.5, window.devicePixelRatio || 1); if (!W) return false; cv.width = Math.round(W * q); cv.height = Math.round(H * q); list = build(cv, W, H, false); return true; }
    // Выросший лист один раз превращается в картинку, дальше гнётся уже она: так движение плавное
    function sprite(f) {
      var b = [1e9, 1e9, -1e9], keep = f.b; f.b = 0; frond(null, f, H, 99, 1, 46, b);
      f.ox = Math.floor(b[0]); f.oy = Math.floor(Math.max(b[1], -40)); var s = document.createElement('canvas');
      s.width = Math.ceil((b[2] - f.ox) * q); s.height = Math.ceil((H - f.oy) * q); frond(s.getContext('2d'), f, H, 99, q, 46); f.pic = s; f.b = keep;
    }
    function bent(f) {
      var s = f.pic, h = s.height, n = Math.abs(f.b) < .3 ? 1 : 12, x0 = (f.ox + (f.sl || 0)) * q, y0 = Math.round(f.oy * q);
      if (n === 1) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s, x0, y0); return; }
      for (var k = 0; k < n; k++) {
        var a = Math.round(h * k / n), b = Math.round(h * (k + 1) / n), oa = f.b * q * Math.pow(1 - a / h, 1.7), ob = f.b * q * Math.pow(1 - b / h, 1.7), sh = (ob - oa) / (b - a);
        g.setTransform(1, 0, sh, 1, x0 + oa - sh * a, y0); g.drawImage(s, 0, a, s.width, b - a, 0, a, s.width, b - a);
      }
    }
    function lynx() {
      if (cat.p < .01) return;
      var im = lynxPics(), B = cat.bite, open = B > 0 && (B < .3 || (B > .42 && B < .56)), shut = !B && cat.blink < .13, m = im[open ? 2 : shut ? 1 : 0]; if (!m.complete || !m.naturalWidth) m = im[0]; if (!m.complete || !m.naturalWidth) return;
      var h = H * 1.02, w = h * 500 / 760, e = ease(cat.p), y = H * (1.04 - .84 * e), k = w / 500, tilt = cat.look * .05, z = open ? 1.1 : B ? 1.03 : 1;
      cat.nr = Math.max(24, 46 * k); cat.nx = cat.x - Math.sin(tilt) * 54 * k; cat.ny = y + h * .5 + 54 * k;
      g.setTransform(q, 0, 0, q, cat.x * q, (y + h * .5) * q); g.rotate(tilt); g.scale(z, z); g.drawImage(m, -w / 2, -h * .5, w, h);
      if (!shut) for (var s = -1; s < 2; s += 2) {                      // зрачки следят за мышью
        var ex = (s * 70 + cat.look * 9) * k, ey = (331 + cat.ly * 5) * k - h * .5;
        g.fillStyle = '#17100c'; g.beginPath(); g.ellipse(ex, ey, 12.5 * k, 14.5 * k, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(ex + 5 * k, ey - 6 * k, 4 * k, 0, 7); g.fill();
      }
    }
    function paint(t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      var mid = Math.floor(list.length * .78);
      for (var k = 0; k < list.length; k++) {
        if (k === mid) lynx();
        var f = list[k]; if (!f.pic && t >= f.start + f.dur) sprite(f);
        if (f.pic) bent(f); else frond(g, f, H, t, q, 46);
      }
    }
    function physics(dt, t) {
      var half = H * .33, busy = false, mid = Math.floor(list.length * .78);
      if (ptr.on && cat.p < .02 && !cat.want && clock > cat.next && cat.moved > 160 && t > 6) {
        // выглядывает не прямо под мышью, а чуть в стороне
        var s = ptr.x > W * .72 ? -1 : ptr.x < W * .28 ? 1 : Math.random() < .5 ? -1 : 1;
        cat.x = clamp(ptr.x + s * Math.min(W * .24, 230), half, W - half); cat.want = true; cat.fast = false; cat.until = clock + 5.5; cat.blink = 1.4;
      }
      if (cat.bite) {                                                  // клац-клац, и в заросли
        var was = cat.bite; cat.bite += dt; cat.until = clock + 1;
        if ((was < .3 && cat.bite >= .3) || (was < .56 && cat.bite >= .56)) list.forEach(function (f) { var o = f.x - cat.x; if (Math.abs(o) < half * 2.4) f.v += (o < 0 ? -1 : 1) * 260 * f.soft; });
        if (cat.bite > .8) { cat.bite = 0; cat.want = false; cat.fast = true; cat.next = clock + 4; cat.moved = 0; }
      } else if (cat.want && ptr.on && clock - ptr.seen < 1) cat.until = Math.max(cat.until, clock + 2.2);
      if (cat.want && clock > cat.until) { cat.want = false; cat.next = clock + 1.6; cat.moved = 0; }
      cat.p = clamp(cat.p + (cat.want ? dt / 1.25 : -dt / (cat.fast ? .4 : .8)), 0, 1); if (cat.p > 0) { busy = true; cat.blink -= dt; if (cat.blink < 0) cat.blink = 1.8 + Math.random() * 2.6; }
      var lk = clamp((ptr.x - cat.x) / 260, -1, 1), ly = clamp((ptr.y - H * .5) / (H * .5), -1, 1), z = Math.min(1, dt * 5); cat.look += (lk - cat.look) * z; cat.ly += (ly - cat.ly) * z;
      for (var k = 0; k < list.length; k++) {
        var f = list[k], aim = 0, sl = 0, cx = f.x + Math.sin(f.lean * .6) * f.L * .4, dx = cx - ptr.x, r = 120;
        if (ptr.on && Math.abs(dx) < r) { var near = 1 - Math.abs(dx) / r; f.v += clamp(ptr.vx, -1400, 1400) * near * dt * 5 * f.soft; aim += (dx < 0 ? -1 : 1) * near * 26; }
        if (cat.p > 0 && k >= mid) { var c = cx - cat.x; if (Math.abs(c) < half * 1.25) aim += (c < 0 ? -1 : 1) * ease(cat.p) * (half * 1.45 - Math.abs(c)) * .9; c = f.x - cat.x; if (Math.abs(c) < half * 1.1) sl = (c < 0 ? -1 : 1) * ease(cat.p) * (half * 1.1 - Math.abs(c)) * .72; }
        f.sl = sl; f.v += ((aim - f.b) * 42 * f.soft - f.v * 5.2) * dt; f.b = clamp(f.b + f.v * dt, -H * .6, H * .6);
        if (Math.abs(f.v) > .8 || Math.abs(f.b - aim) > .4) busy = true; else if (!aim) f.b = 0;
      }
      ptr.vx *= Math.pow(.002, dt); return busy || cat.want || (ptr.on && clock - ptr.seen < 3);
    }
    function step(now) {
      if (t0 === null) t0 = now; if (!last) last = now;
      var dt = Math.min(.034, (now - last) / 1000), t = still ? 99 : (now - t0) / 1000; last = now; clock += dt;
      var busy = physics(dt, t); paint(t);
      if (!grown) grown = list.every(function (f) { return f.pic; });
      if (busy || !grown) requestAnimationFrame(step); else { running = false; last = 0; }
    }
    function wake() { if (!running && W) { running = true; last = 0; requestAnimationFrame(step); } }
    function move(cx, cy) {
      var r = cv.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, now = performance.now();
      if (ptr.on) { var d = x - ptr.x; ptr.vx = ptr.vx * .5 + d / Math.max(8, now - ptr.t) * 500; cat.moved += Math.abs(d) + Math.abs(y - ptr.y); }
      ptr.x = x; ptr.y = y; ptr.t = now; ptr.on = true; ptr.seen = clock; lynxPics(); wake();
    }
    function onNose(x, y) { return cat.want && !cat.bite && cat.p > .6 && Math.hypot(x - cat.nx, y - cat.ny) < cat.nr; }
    box.addEventListener('click', function (e) { var r = cv.getBoundingClientRect(); if (onNose(e.clientX - r.left, e.clientY - r.top)) { cat.bite = .001; box.style.cursor = ''; wake(); } });
    function leave() { ptr.on = false; wake(); }
    box.addEventListener('mousemove', function (e) { if (performance.now() - touched < 1200) return; move(e.clientX, e.clientY); box.style.cursor = onNose(ptr.x, ptr.y) ? 'pointer' : ''; }); box.addEventListener('mouseleave', leave);
    // На телефоне: провести пальцем или просто коснуться
    box.addEventListener('touchstart', function (e) { touched = performance.now(); ptr.on = false; move(e.touches[0].clientX, e.touches[0].clientY); cat.moved = 999; }, { passive: true });
    box.addEventListener('touchmove', function (e) { move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    box.addEventListener('touchend', function () { touched = performance.now(); leave(); }); box.addEventListener('touchcancel', leave);
    if (!size()) return; wake();
    var ww = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth === ww) return; ww = window.innerWidth; if (size()) { cat.p = 0; cat.want = false; if (grown) t0 = -1e6; grown = false; wake(); } });
  }

  [].forEach.call(document.querySelectorAll('canvas.fern[data-mode=page]'), page);
  var beds = [].slice.call(document.querySelectorAll('canvas.fern[data-mode=bed]'));
  if (!window.IntersectionObserver) { beds.forEach(bed); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); bed(e.target); } }); }, { threshold: .2 });
  beds.forEach(function (c) { io.observe(c); });
})();
