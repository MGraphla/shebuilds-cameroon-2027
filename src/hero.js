/* SheBuilds Cameroon 2027 · hero
   Builds the dusk scene (stars, toghu eclipse sun, Grassfields ridges),
   runs the parallax and the intro, the departure-board countdown,
   the turaco, and loads Sabi the robot. Build: npm run build */

// ---------- settings you may want to change ----------
const OPENS = new Date('2027-02-11T00:00:00+01:00');   // applications open (Youth Day)
const CLOSES = new Date('2027-03-19T23:59:00+01:00');  // applications close
const STARTS = new Date('2027-04-23T14:00:00+01:00');  // the weekend starts
const APPLY_URL = '';             // paste the application form link here when it exists
const REMIND_URL = 'mailto:pr@letstalkteck.org?subject=Remind%20me%20when%20SheBuilds%20applications%20open';
// -----------------------------------------------------

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const now = () => new Date();
// ?open previews the site as it will look once applications are open
const isOpen = () => params.has('open') || (now() >= OPENS && now() < CLOSES);
const SVGNS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.append(e);
  return e;
};
// small seeded random, so the hills look the same on every visit
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const hero = $('.hero');

/* ---------- apply buttons ---------- */
function setupApply() {
  const open = isOpen();
  for (const a of $$('[data-apply]')) {
    const label = $('[data-apply-label]', a);
    if (open) {
      a.href = APPLY_URL || 'index.html#dates';
      if (label) label.textContent = 'Apply now';
    } else {
      a.href = REMIND_URL;
      if (label) label.textContent = a.classList.contains('btn-sm') ? 'Remind me' : 'Remind me on 11 Feb';
    }
  }
}

/* ---------- stars ---------- */
function stars() {
  const svg = $('#stars'), r = rng(7);
  svg.setAttribute('viewBox', '0 0 1000 600');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  for (let i = 0; i < 140; i++) {
    const y = Math.pow(r(), 1.6) * 560;
    const c = el('circle', { cx: (r() * 1000).toFixed(1), cy: y.toFixed(1), r: (0.4 + r() * 1.1).toFixed(2), opacity: (0.25 + r() * 0.7 * (1 - y / 600)).toFixed(2) }, svg);
    if (i % 5 === 0) { c.classList.add('tw'); c.style.animationDelay = (-r() * 4).toFixed(2) + 's'; }
  }
}

/* ---------- the toghu eclipse sun ----------
   A disc of black velvet with rings of embroidery, the way a toghu
   neckline is stitched, turning slowly in front of a golden corona. */
function sun() {
  const s = $('#sun');
  const defs = el('defs', {}, s);
  const g = el('radialGradient', { id: 'velvet', cx: '40%', cy: '35%', r: '75%' }, defs);
  el('stop', { offset: '0', 'stop-color': '#221a1f' }, g);
  el('stop', { offset: '.7', 'stop-color': '#0d0b0e' }, g);
  el('stop', { offset: '1', 'stop-color': '#050406' }, g);

  const P = (r, a) => [(r * Math.cos(a)).toFixed(2), (r * Math.sin(a)).toFixed(2)];
  const ring = (d, dir) => { const e = el('g', { class: 'spin' }, s); e.style.setProperty('--d', d + 's'); if (dir) e.style.setProperty('--dir', 'reverse'); return e; };

  // outer halo stitches on the corona
  const halo = ring(160, 1);
  el('circle', { r: 372, fill: 'none', stroke: '#fff3df', 'stroke-opacity': '.55', 'stroke-width': 2, 'stroke-dasharray': '2 14', 'stroke-linecap': 'round' }, halo);
  const halo2 = ring(220);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; const [x, y] = P(338, a); el('path', { d: `M${x} ${y} m0 -6 l6 6 -6 6 -6 -6z`, fill: i % 2 ? '#ffc21a' : '#e0262b', opacity: '.85' }, halo2); }

  // the velvet disc
  el('circle', { r: 304, fill: '#ffc21a' }, s);
  el('circle', { r: 299, fill: 'url(#velvet)' }, s);

  // ring 1: sawtooth teeth
  const r1 = ring(140);
  let d = '';
  const n1 = 72;
  for (let i = 0; i < n1; i++) {
    const a = i / n1 * Math.PI * 2, h = Math.PI / n1;
    const [x1, y1] = P(292, a - h), [x2, y2] = P(268, a), [x3, y3] = P(292, a + h);
    d += `M${x1} ${y1}L${x2} ${y2}L${x3} ${y3}Z`;
  }
  el('path', { d, fill: '#ffc21a' }, r1);
  // ring 2: dashed stitch line
  const r2 = ring(200, 1);
  el('circle', { r: 258, fill: 'none', stroke: '#fff3df', 'stroke-width': 2.5, 'stroke-dasharray': '7 6' }, r2);
  // ring 3 and 4: zigzags, sewn in on load
  const zig = (rIn, rOut, n, off) => { let p = ''; for (let i = 0; i <= n * 2; i++) { const a = (i + off) / (n * 2) * Math.PI * 2; const [x, y] = P(i % 2 ? rIn : rOut, a); p += (i ? 'L' : 'M') + x + ' ' + y; } return p; };
  const r3 = ring(110, 1);
  const z1 = el('path', { d: zig(222, 250, 36, 0), fill: 'none', stroke: '#ff6a13', 'stroke-width': 6, 'stroke-linejoin': 'miter', class: 'stitch' }, r3);
  const z2 = el('path', { d: zig(228, 244, 36, 1), fill: 'none', stroke: '#e0262b', 'stroke-width': 3, class: 'stitch' }, r3);
  // ring 5: diamonds
  const r5 = ring(90);
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; const [x, y] = P(206, a); el('path', { d: `M${x} ${y} m0 -8 l8 8 -8 8 -8 -8z`, fill: ['#fff3df', '#ffc21a', '#ff6a13', '#ffc21a'][i % 4] }, r5); }
  // ring 6: spokes
  const r6 = ring(160, 1);
  d = '';
  for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2; const [x1, y1] = P(180, a), [x2, y2] = P(i % 2 ? 190 : 194, a); d += `M${x1} ${y1}L${x2} ${y2}`; }
  el('path', { d, stroke: '#ffc21a', 'stroke-width': 3, 'stroke-linecap': 'round' }, r6);
  const c7 = el('circle', { r: 172, fill: 'none', stroke: '#ff6a13', 'stroke-width': 2.5, class: 'stitch' }, s);

  [[z1, 0], [z2, .35], [c7, .6]].forEach(([p, delay]) => {
    const len = Math.ceil(p.getTotalLength());
    p.style.setProperty('--len', len);
    p.style.setProperty('--sd', delay + 's');
  });
}

/* ---------- Grassfields ridges ---------- */
const LAYERS = [
  // base: ridge height (share of the hero, from the top); amp: bumpiness; step: hill width in px
  { svg: 'back', base: .565, amp: .05, step: 150, seed: 11, top: '#b4472f', bot: '#4b1823', rim: '#ffc21a', rimO: .55, depth: .05, sy: .42 },
  { svg: 'back', base: .605, amp: .05, step: 115, seed: 23, top: '#7c2a2f', bot: '#2b111a', rim: '#ff8a2a', rimO: .4, depth: .1, sy: .36, lights: 26 },
  { svg: 'back', base: .645, amp: .045, step: 90, seed: 37, top: '#45192a', bot: '#180b13', rim: '#ff6a13', rimO: .22, depth: .16, sy: .3, lights: 40 },
  { svg: 'front', base: .69, amp: .05, step: 84, seed: 41, top: '#1d1c1b', bot: '#0b0d0b', rim: '#ff9a3a', rimO: .14, depth: .26, sy: .16, valley: .06, edge: .1, lights: 18 },
  { svg: 'front', base: .745, amp: .05, step: 70, seed: 53, top: '#111813', bot: '#060807', depth: .38, sy: .06, valley: .09, edge: .14 },
];
const MOBILE_SHIFT = [-.06, -.06, -.06, -.05, -.04];
let ridgeGroups = [];

function ridges() {
  const W = hero.clientWidth, H = hero.clientHeight, mob = W < 760;
  const back = $('#ridgesBack'), front = $('#ridgesFront');
  for (const s of [back, front]) { s.innerHTML = ''; s.setAttribute('viewBox', `0 0 ${W} ${H}`); }
  ridgeGroups = [];
  const defs = el('defs', {}, back), defs2 = el('defs', {}, front);
  LAYERS.forEach((L, li) => {
    const svg = L.svg === 'back' ? back : front, df = L.svg === 'back' ? defs : defs2;
    const r = rng(L.seed);
    const pad = 80, x0 = -pad, x1 = W + pad;
    // control points with noise, then the valley in the middle and higher edges
    const n = Math.ceil((x1 - x0) / L.step) + 1, pts = [];
    const base = mob ? L.base + MOBILE_SHIFT[li] + (mob && L.svg === 'front' ? 0.02 : 0) : L.base;
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * (x1 - x0) / n, u = x / W;
      let y = base + (r() - .5) * 2 * L.amp + Math.sin(u * 7 + L.seed) * L.amp * .35;
      if (L.valley) y += L.valley * Math.exp(-Math.pow((u - .5) / .16, 2));
      if (L.edge) y -= L.edge * Math.pow(Math.abs(u - .5) * 2, 3);
      pts.push([x, y * H]);
    }
    // smooth curve through the points (Catmull-Rom)
    let line = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      line += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    const gid = 'rg' + li;
    const lg = el('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, df);
    el('stop', { offset: '0', 'stop-color': L.top }, lg);
    el('stop', { offset: '.55', 'stop-color': L.bot }, lg);
    const par = el('g', { class: 'par' }, svg), intro = el('g', { class: 'intro' }, par);
    el('path', { d: line + `L${x1} ${H + 200}L${x0} ${H + 200}Z`, fill: `url(#${gid})` }, intro);
    if (L.rim) el('path', { d: line, class: 'rim', stroke: L.rim, 'stroke-opacity': L.rimO }, intro);
    // town lights on the slopes, in little clusters like Bamenda seen from Up Station
    if (L.lights) {
      const lg2 = el('g', { class: 'lights' }, intro);
      const clusters = Array.from({ length: 4 }, () => [r() * W, r()]);
      for (let i = 0; i < L.lights; i++) {
        const c = clusters[i % 4];
        const x = c[0] + (r() - .5) * W * .16;
        const yTop = yAt(pts, x);
        const y = yTop + 10 + Math.pow(r(), 1.5) * H * .09;
        const dot = el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (0.8 + r() * 1.3).toFixed(2), opacity: (0.45 + r() * .5).toFixed(2) }, lg2);
        if (i % 4 === 0) { dot.classList.add('tw'); dot.style.animationDelay = (-r() * 3).toFixed(2) + 's'; }
      }
    }
    ridgeGroups.push({ par, intro, L });
  });
}
function yAt(pts, x) { for (let i = 0; i < pts.length - 1; i++) if (x >= pts[i][0] && x <= pts[i + 1][0]) { const t = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); return pts[i][1] * (1 - t) + pts[i + 1][1] * t; } return pts[0][1]; }

/* ---------- fireflies ---------- */
function fireflies() {
  const box = $('#flies'), r = rng(99);
  for (let i = 0; i < 26; i++) {
    const f = document.createElement('i');
    f.style.cssText = `left:${(r() * 100).toFixed(1)}%;top:${(20 + r() * 70).toFixed(1)}%;--t:${(6 + r() * 7).toFixed(1)}s;--dl:${(-r() * 12).toFixed(1)}s;--dx:${((r() - .5) * 90).toFixed(0)}px;--dy:${((r() - .5) * 60).toFixed(0)}px`;
    box.append(f);
  }
}

/* ---------- parallax, scroll, letter tilt ---------- */
const mouse = { x: 0, y: 0, tx: 0, ty: 0, px: innerWidth / 2, py: innerHeight / 2, active: false };
let letters = [], sabiApi = null, heroVisible = true;
function measureLetters() {
  letters = $$('.word i').map(i => { const b = i.getBoundingClientRect(); return { i, cx: b.left + b.width / 2, cy: b.top + b.height / 2 + scrollY, rx: 0, ry: 0, z: 0 }; });
}
function loop() {
  requestAnimationFrame(loop);
  if (!heroVisible || document.hidden) return;
  mouse.x += (mouse.tx - mouse.x) * .06;
  mouse.y += (mouse.ty - mouse.y) * .06;
  const H = hero.clientHeight, sc = Math.min(scrollY, H);
  const p = sc / H;
  hero.style.setProperty('--dusk', (p * .75).toFixed(3));
  const mx = mouse.x * 46, my = mouse.y * 16;
  // sky, sun, cards and ridges each move at their own depth
  for (const L of $$('.scene [data-depth]')) {
    const d = +L.dataset.depth, sink = +(L.dataset.sink || 0);
    L.style.transform = `translate3d(${(-mx * d).toFixed(2)}px,${(-my * d + sc * (0.5 - d * .3) + sc * sink * .5).toFixed(2)}px,0)`;
  }
  for (const g of ridgeGroups) g.par.setAttribute('transform', `translate(${(-mx * g.L.depth * 1.6).toFixed(2)} ${(-my * g.L.depth + sc * g.L.sy).toFixed(2)})`);
  for (const c of $$('.front-cards .card')) {
    const d = +c.dataset.depth;
    c.style.transform = `translate3d(${(-mx * d * 1.2).toFixed(2)}px,${(-my * d * 1.2 - sc * .12 * d).toFixed(2)}px,0)`;
  }
  $('#word').style.transform = `translate3d(${(-mx * .2).toFixed(2)}px,${(sc * .3).toFixed(2)}px,0)`;
  // letters turn towards the pointer, and the ones closest to it lift up
  if (!RM) for (const l of letters) {
    const dx = (mouse.px - l.cx) / innerWidth, dy = (mouse.py - (l.cy - scrollY)) / innerHeight;
    const near = mouse.active ? Math.exp(-(dx * dx) / (2 * 0.05 * 0.05)) : 0;
    l.ry += (dx * 40 - l.ry) * .08;
    l.rx += (-dy * 28 - l.rx) * .08;
    l.z += (near * 1 - l.z) * .1;
    l.i.style.transform = `translate3d(0,${(-l.z * 0.12).toFixed(3)}em,${(l.z * 60).toFixed(1)}px) rotateX(${l.rx.toFixed(2)}deg) rotateY(${l.ry.toFixed(2)}deg)`;
  }
  if (sabiApi) sabiApi.look(mouse.x, mouse.y);
}

/* ---------- intro ---------- */
const EASE = 'cubic-bezier(.16,1,.3,1)';
function intro() {
  hero.classList.add('ready');
  if (RM) { $('#sun').classList.add('sewn'); return; }
  const a = (e, k, o) => e && e.animate(k, Object.assign({ fill: 'backwards', easing: EASE }, o));
  a($('.sky'), [{ opacity: 0 }, { opacity: 1 }], { duration: 1200, easing: 'ease-out' });
  for (const e of [$('.sun'), $('.corona')]) a(e, [{ transform: 'translateY(22%) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1800, delay: 150 });
  setTimeout(() => $('#sun').classList.add('sewn'), 700);
  ridgeGroups.forEach((g, i) => a(g.intro, [{ transform: `translateY(${180 - i * 18}px)` }, { transform: 'translateY(0)' }], { duration: 1500, delay: 250 + i * 110 }));
  $$('.word i').forEach((i, k) => a(i, [{ translate: '0 70%', rotate: 'x -80deg', opacity: 0 }, { translate: '0 0', rotate: 'x 0deg', opacity: 1 }], { duration: 1300, delay: 700 + k * 55, fill: 'both' }));
  a($('.year'), [{ scale: '0', rotate: '-40deg' }, { scale: '1', rotate: '8deg' }], { duration: 900, delay: 1350, easing: 'cubic-bezier(.34,1.8,.5,1)' });
  $$('.card-in').forEach((c, k) => a(c, [{ transform: 'scale(.3) rotate(-18deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1100, delay: 1250 + k * 90, easing: 'cubic-bezier(.34,1.5,.5,1)' }));
  for (const [e, dl] of [[$('.nav'), 1200], [$('.hero-copy'), 1500], [$('.board'), 1650]]) a(e, [{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: dl });
}

/* ---------- countdown on a split-flap board ---------- */
const flipCells = [];
function buildFlips(groups) {
  const box = $('#flips'); box.innerHTML = ''; flipCells.length = 0;
  for (const [n, label] of groups) {
    const u = document.createElement('div'); u.className = 'unit';
    const d = document.createElement('div'); d.className = 'digits';
    for (let i = 0; i < n; i++) {
      const f = document.createElement('span'); f.className = 'flip';
      f.innerHTML = '<span class="up"><i>0</i></span><span class="down"><i>0</i></span><span class="fu"><i>0</i></span><span class="fd"><i>0</i></span>';
      f.dataset.v = '0'; d.append(f); flipCells.push(f);
    }
    u.append(d); const s = document.createElement('small'); s.textContent = label; u.append(s); box.append(u);
  }
}
function setFlip(f, v) {
  if (f.dataset.v === v) return;
  const old = f.dataset.v; f.dataset.v = v;
  const [up, down, fu, fd] = f.children;
  up.firstChild.textContent = v; fu.firstChild.textContent = old; fd.firstChild.textContent = v; down.firstChild.textContent = old;
  if (RM) { down.firstChild.textContent = v; fu.firstChild.textContent = v; return; }
  f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  clearTimeout(f._t); f._t = setTimeout(() => { down.firstChild.textContent = v; fu.firstChild.textContent = v; f.classList.remove('go'); }, 600);
}
function countdown() {
  const t = now(), open = isOpen();
  let goal, label, foot;
  if (params.has('open') || (t >= OPENS && t < CLOSES)) { goal = CLOSES; label = 'Applications close in'; foot = 'Apply by 19 March 2027'; }
  else if (t < OPENS) { goal = OPENS; label = 'Applications open in'; foot = 'Opens on Youth Day, 11 Feb 2027'; }
  else if (t < STARTS) { goal = STARTS; label = 'SheBuilds starts in'; foot = '23–25 April 2027 · Bamenda'; }
  else { $('.board').hidden = true; return; }
  let s = Math.max(0, Math.floor((goal - t) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const parts = [String(d).padStart(2, '0'), String(Math.floor(s / 3600)).padStart(2, '0'), String(Math.floor(s % 3600 / 60)).padStart(2, '0'), String(s % 60).padStart(2, '0')];
  const want = parts[0].length;
  if (flipCells.length !== want + 6) buildFlips([[want, 'days'], [2, 'hrs'], [2, 'min'], [2, 'sec']]);
  const digits = parts.join('');
  [...digits].forEach((c, i) => setFlip(flipCells[i], c));
  $('#cdLabel').textContent = label; $('#cdFoot').textContent = foot;
  $('#flips').setAttribute('aria-label', `${label} ${d} days, ${+parts[1]} hours and ${+parts[2]} minutes`);
  return open;
}

/* ---------- Sabi's lines ---------- */
const LINES = () => [
  ['Hello! I be Sabi. I sabi tech.', 'Pidgin: I’m Sabi. I know tech.'],
  ['The move na tech!', 'Pidgin: tech is the move.'],
  ['No code? No wahala. We go learn am together.', 'Pidgin: no problem, we’ll learn it together.'],
  ['On y va ? On construit !', 'French: let’s go, let’s build!'],
  isOpen() ? ['Applications are open. Apply now!', '100 seats. 3 days. Bamenda.'] : ['Applications open on 11 February. Get ready!', 'Youth Day, 11 Feb 2027'],
  ['Bamenda, we dey build!', 'Pidgin: Bamenda, we are building!'],
];
let lineN = 0, bubbleT = 0;
function say() {
  const b = $('#bubble'), [t, s] = LINES()[lineN++ % LINES().length];
  b.innerHTML = '';
  b.append(t); const sm = document.createElement('small'); sm.textContent = s; b.append(sm);
  b.classList.add('on'); clearTimeout(bubbleT); bubbleT = setTimeout(() => b.classList.remove('on'), 3600);
}
function confetti(x, y) {
  if (RM) return;
  const cols = ['#ffc21a', '#ff6a13', '#e0262b', '#fff3df', '#1f6b47'];
  for (let i = 0; i < 46; i++) {
    const e = document.createElement('i');
    const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 240, sz = 6 + Math.random() * 8;
    e.style.cssText = `position:fixed;z-index:60;left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;background:${cols[i % 5]};pointer-events:none;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)`;
    document.body.append(e);
    e.animate([{ transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v + 220}px) rotate(${Math.random() * 720 - 360}deg)`, opacity: 0 }], { duration: 1400 + Math.random() * 500, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => e.remove();
  }
}

/* ---------- Sabi the robot ---------- */
async function loadSabi() {
  const box = $('#sabi'), still = $('.sabi-still'), hit = $('#sabiHit');
  still.addEventListener('error', () => { still.style.display = 'none'; });
  // The picture of Sabi only shows if the 3D version is slow to arrive. If the 3D comes
  // first she flies in; if the picture was already up, the 3D takes over in place.
  const showStill = () => box.classList.add('still-on');
  const stillTimer = setTimeout(showStill, 1400);
  const poke = (x, y) => {
    say();
    if (sabiApi) sabiApi.wave();
    const r = box.getBoundingClientRect();
    confetti(x ?? r.left + r.width / 2, y ?? r.top + r.height * .3);
  };
  // tap to say hi, drag sideways to spin her around
  let down = null, moved = false;
  hit.addEventListener('pointerdown', e => { down = e.clientX; moved = false; hit.setPointerCapture(e.pointerId); });
  hit.addEventListener('pointermove', e => { if (down === null) return; const dx = e.clientX - down; if (Math.abs(dx) > 6) moved = true; if (moved && sabiApi) { sabiApi.spin(dx); down = e.clientX; } });
  hit.addEventListener('pointerup', e => { if (down !== null && !moved) poke(e.clientX, e.clientY); down = null; if (sabiApi) sabiApi.release(); });
  hit.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } });

  const lite = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  if (lite) { clearTimeout(stillTimer); showStill(); return; }
  try {
    const m = await import(new URL('./sabi.min.js', import.meta.url).href);
    sabiApi = await m.mount({
      canvas: $('#sabiCanvas'), box, reduced: RM, open: isOpen(),
      entrance: !box.classList.contains('still-on'),
      onBubble: (x, y) => { $('#bubble').style.setProperty('--bx', x + 'px'); $('#bubble').style.setProperty('--by', y + 'px'); },
    });
    clearTimeout(stillTimer);
    if (sabiApi) box.classList.add('live'); else showStill();
  } catch (err) { clearTimeout(stillTimer); showStill(); console.warn('Sabi 3D did not load, showing the picture instead.', err); }
}

/* ---------- the turaco ---------- */
function turaco() {
  const t = $('#turaco'), btn = $('button', t), toast = $('#toast');
  if (RM) return;
  t.hidden = false;
  let start = 0, dir = 1, y0 = 0, dur = 9000, flying = false;
  const fly = () => {
    dir = Math.random() < .5 ? 1 : -1; y0 = hero.clientHeight * (0.1 + Math.random() * .16);
    start = performance.now(); flying = true; requestAnimationFrame(step);
  };
  const step = n => {
    if (!flying) return;
    const k = (n - start) / dur, W = hero.clientWidth;
    if (k >= 1) { flying = false; t.style.transform = 'translate(-200px,-200px)'; setTimeout(fly, 9000 + Math.random() * 9000); return; }
    const x = dir > 0 ? -120 + k * (W + 240) : W + 120 - k * (W + 240);
    const y = y0 + Math.sin(k * Math.PI * 4) * 14 - k * 40;
    t.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scaleX(${dir})`;
    requestAnimationFrame(step);
  };
  t.style.transform = 'translate(-200px,-200px)';
  setTimeout(fly, 4200);
  btn.addEventListener('click', () => {
    toast.innerHTML = '<b>Bannerman’s turaco.</b> It lives only in the Bamenda Highlands. So does this hackathon.';
    toast.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove('on'), 5200);
  });
}

/* ---------- below the hero ---------- */
function ribbon() {
  const items = [['She builds', ''], ['The move na tech', 'Pidgin'], ['Elle construit', 'Français'], ['No code? No wahala', 'Pidgin'], ['100 builders', ''], ['We go build am', 'Pidgin'], ['Bamenda · 23–25 April 2027', ''], ['Learn · Build · Pitch', '']];
  const html = items.map(([t, l]) => `<span>${t}${l ? ` <em>${l}</em>` : ''}</span>`).join('');
  $('#ribbon').innerHTML = html + html;
}
function faces() {
  const row = $('#faces');
  const one = Array.from({ length: 24 }, (_, i) => i + 1).map((n, i) => `<figure class="face" style="--r:${i % 2 ? 2.5 : -2.5}deg"><img src="assets/img/ltt/face-${String(n).padStart(2, '0')}.webp" alt="A Let’s Talk Tech trainee in a Let’s Talk Tech polo shirt" loading="lazy" decoding="async" width="320" height="400"></figure>`).join('');
  row.innerHTML = one + one.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"');
}

/* ---------- start ---------- */
setupApply();
stars(); sun(); ridges(); fireflies(); ribbon(); faces();
countdown(); setInterval(countdown, 1000);
const start = () => { measureLetters(); intro(); loadSabi(); turaco(); };
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);

addEventListener('pointermove', e => {
  mouse.active = e.pointerType === 'mouse';
  mouse.px = e.clientX; mouse.py = e.clientY;
  mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1;
}, { passive: true });
document.addEventListener('pointerleave', () => { mouse.active = false; mouse.tx = 0; mouse.ty = 0; });
let rt = 0;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const w = hero.clientWidth; if (w !== ridges.w) { ridges.w = w; ridges(); } measureLetters(); }, 150); });
ridges.w = hero.clientWidth;
new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; }).observe(hero);
if (!RM) requestAnimationFrame(loop);
