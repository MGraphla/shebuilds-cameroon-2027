/* Sabi, the SheBuilds robot.
   "Sabi" is Pidgin for "to know": she knows tech, and so will you.
   She wears a toghu top and an embroidered cap whose tassel is her antenna,
   and holds a split-flap sign. Built with three.js, no model files. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshPhysicalMaterial, MeshBasicMaterial,
  SphereGeometry, CylinderGeometry, CapsuleGeometry, TorusGeometry, PlaneGeometry, LatheGeometry,
  Vector2, Vector3, Quaternion, CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping, PMREMGenerator,
  DirectionalLight, HemisphereLight, PointLight, Color, AdditiveBlending, CircleGeometry, SplineCurve,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const GOLD = '#ffc21a', EMBER = '#ff6a13', RED = '#e0262b', CREAM = '#fff3df', VELVET = '#141116', GREEN = '#1f6b47';

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); draw(x, w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/* ---------- embroidery, drawn on canvas ---------- */
function zigzag(x, y0, y1, xs, xe, step, color, width) {
  x.strokeStyle = color; x.lineWidth = width; x.lineJoin = 'miter'; x.beginPath();
  for (let i = 0, X = xs; X <= xe + step; X += step / 2, i++) x[i ? 'lineTo' : 'moveTo'](X, i % 2 ? y1 : y0);
  x.stroke();
}
function teeth(x, y, h, xs, xe, step, color, down) {
  x.fillStyle = color; x.beginPath();
  for (let X = xs; X < xe; X += step) { x.moveTo(X, y); x.lineTo(X + step / 2, y + (down ? h : -h)); x.lineTo(X + step, y); }
  x.fill();
}
function diamonds(x, y, s, xs, xe, step, colors) {
  let i = 0;
  for (let X = xs + step / 2; X < xe; X += step, i++) { x.fillStyle = colors[i % colors.length]; x.beginPath(); x.moveTo(X, y - s); x.lineTo(X + s, y); x.lineTo(X, y + s); x.lineTo(X - s, y); x.fill(); }
}
function dots(x, y, r, xs, xe, step, color) { x.fillStyle = color; for (let X = xs + step / 2; X < xe; X += step) { x.beginPath(); x.arc(X, y, r, 0, 7); x.fill(); } }
function stitchLine(x, y, xs, xe, color) { x.strokeStyle = color; x.lineWidth = 4; x.setLineDash([14, 10]); x.beginPath(); x.moveTo(xs, y); x.lineTo(xe, y); x.stroke(); x.setLineDash([]); }
function velvet(x, w, h) {
  x.fillStyle = VELVET; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .035})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
}

// the toghu top: neckline bands, a front panel and a hem band
function toghuTexture() {
  return canvasTex(2048, 1024, (x, w, h) => {
    velvet(x, w, h);
    // neckline (top of the texture wraps around the neck)
    teeth(x, 0, 40, 0, w, 32, GOLD, true);
    stitchLine(x, 58, 0, w, CREAM);
    zigzag(x, 74, 118, 0, w, 64, EMBER, 12);
    zigzag(x, 82, 110, 0, w, 64, RED, 5);
    diamonds(x, 148, 14, 0, w, 48, [GOLD, CREAM, EMBER, GOLD]);
    teeth(x, 196, 26, 0, w, 32, GOLD, false);
    dots(x, 214, 5, 0, w, 32, CREAM);
    // front panel down the middle (u = 0.5 faces the camera)
    const cx = w / 2, pw = 190;
    x.save(); x.beginPath(); x.rect(cx - pw / 2, 214, pw, 640); x.clip();
    x.fillStyle = '#1b161b'; x.fillRect(cx - pw / 2, 214, pw, 640);
    for (let y = 250; y < 860; y += 86) {
      x.fillStyle = [GOLD, EMBER, RED, CREAM][(y / 86 | 0) % 4];
      x.beginPath(); x.moveTo(cx, y - 34); x.lineTo(cx + 40, y); x.lineTo(cx, y + 34); x.lineTo(cx - 40, y); x.fill();
      x.fillStyle = VELVET; x.beginPath(); x.moveTo(cx, y - 16); x.lineTo(cx + 18, y); x.lineTo(cx, y + 16); x.lineTo(cx - 18, y); x.fill();
      x.fillStyle = GOLD; x.beginPath(); x.arc(cx, y, 5, 0, 7); x.fill();
    }
    x.restore();
    for (const s of [-1, 1]) {
      x.save(); x.translate(cx + s * (pw / 2 + 14), 0);
      x.strokeStyle = GOLD; x.lineWidth = 6; x.beginPath();
      for (let y = 220, i = 0; y < 860; y += 18, i++) x[i ? 'lineTo' : 'moveTo']((i % 2 ? 10 : -10), y);
      x.stroke(); x.restore();
    }
    // little star stitches scattered over the cloth
    x.fillStyle = 'rgba(255,194,26,.55)';
    for (let i = 0; i < 70; i++) {
      const X = Math.random() * w, Y = 280 + Math.random() * 560;
      if (Math.abs(X - cx) < 150) continue;
      x.beginPath(); x.moveTo(X, Y - 9); x.lineTo(X + 3, Y - 3); x.lineTo(X + 9, Y); x.lineTo(X + 3, Y + 3); x.lineTo(X, Y + 9); x.lineTo(X - 3, Y + 3); x.lineTo(X - 9, Y); x.lineTo(X - 3, Y - 3); x.fill();
    }
    // hem
    dots(x, 876, 5, 0, w, 32, CREAM);
    teeth(x, 892, 28, 0, w, 32, GOLD, true);
    zigzag(x, 930, 972, 0, w, 60, EMBER, 11);
    stitchLine(x, 992, 0, w, CREAM);
    teeth(x, h, 26, 0, w, 32, RED, false);
  });
}
function capTexture() {
  return canvasTex(1024, 256, (x, w, h) => {
    velvet(x, w, h);
    stitchLine(x, 18, 0, w, CREAM);
    teeth(x, 30, 30, 0, w, 32, GOLD, true);
    zigzag(x, 92, 150, 0, w, 64, EMBER, 12);
    zigzag(x, 100, 142, 0, w, 64, RED, 5);
    diamonds(x, 190, 16, 0, w, 52, [GOLD, CREAM, GOLD, EMBER]);
    teeth(x, h - 2, 24, 0, w, 32, GOLD, false);
  });
}
function glowTexture(c1, c2) {
  return canvasTex(256, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, c1); g.addColorStop(.35, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
}

/* ---------- split-flap glyphs ---------- */
const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?'-/.,:&";
const AC = 16, AW = 2048, AH = 1024, CW = 128, CH = 312;
function glyphAtlas() {
  return canvasTex(AW, AH, (x) => {
    x.textAlign = 'center'; x.textBaseline = 'middle';
    [...CHARS].forEach((ch, i) => {
      const cx = (i % AC) * CW, cy = Math.floor(i / AC) * CH;
      x.fillStyle = '#211d23'; x.fillRect(cx + 3, cy + 3, CW - 6, CH / 2 - 3);
      x.fillStyle = '#29242b'; x.fillRect(cx + 3, cy + CH / 2, CW - 6, CH / 2 - 3);
      x.fillStyle = GOLD; x.font = '800 142px Unbounded, "Arial Black", sans-serif';
      x.fillText(ch, cx + CW / 2, cy + CH / 2 + 8);
      x.fillStyle = '#07060a'; x.fillRect(cx, cy + CH / 2 - 2, CW, 4);
    });
  });
}
function glyphUV(ch, half) {
  let i = CHARS.indexOf(ch.toUpperCase()); if (i < 0) i = 0;
  const u0 = (i % AC) * CW / AW, u1 = ((i % AC) + 1) * CW / AW;
  const vt = 1 - Math.floor(i / AC) * CH / AH, vb = 1 - (Math.floor(i / AC) + 1) * CH / AH, vm = (vt + vb) / 2;
  return half === 'top' ? [u0, vt, u1, vt, u0, vm, u1, vm] : [u0, vm, u1, vm, u0, vb, u1, vb];
}
function setUV(mesh, ch, half) { const a = mesh.geometry.attributes.uv; a.array.set(glyphUV(ch, half)); a.needsUpdate = true; }

/* ---------- build ---------- */
export async function mount({ canvas, box, reduced, open, onBubble, entrance = true }) {
  let R;
  try { R = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  if (!R.getContext()) return null;
  try { if (document.fonts) await document.fonts.load('800 100px Unbounded'); } catch (e) { /* the sign falls back to Arial Black */ }

  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  R.outputColorSpace = SRGBColorSpace; R.toneMapping = ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.setClearColor(0x000000, 0);
  const S = new Scene();
  const pm = new PMREMGenerator(R);
  S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  S.environmentIntensity = .55;
  const C = new PerspectiveCamera(27, 1, .1, 100);

  // sunset lighting: warm rims from behind, soft fill on the face
  S.add(new HemisphereLight(0xffd9a8, 0x2a0d18, .7));
  const key = new DirectionalLight(0xfff0dd, 1.5); key.position.set(-3, 4, 7); S.add(key);
  const rim = new DirectionalLight(0xff7a1a, 3.4); rim.position.set(5, 3, -5); S.add(rim);
  const rim2 = new DirectionalLight(0xffc21a, 2.2); rim2.position.set(-6, 2, -4); S.add(rim2);
  const under = new PointLight(0xff6a13, 14, 14, 2); under.position.set(0, -3.2, 3); S.add(under);

  const shell = new MeshPhysicalMaterial({ color: 0xfff1dc, roughness: .28, clearcoat: 1, clearcoatRoughness: .12 });
  const glass = new MeshPhysicalMaterial({ color: 0x08070a, roughness: .34, metalness: 0, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: .16 });
  const gold = new MeshPhysicalMaterial({ color: 0xffb81a, roughness: .3, metalness: .85, clearcoat: .6 });
  const ember = new MeshPhysicalMaterial({ color: 0xff6a13, roughness: .32, clearcoat: 1, clearcoatRoughness: .2 });
  const velvetMat = (map) => new MeshPhysicalMaterial({ color: 0xffffff, map, roughness: .9, sheen: 1, sheenRoughness: .45, sheenColor: new Color(0x6e5a66) });
  const led = new MeshBasicMaterial({ color: new Color(GOLD), toneMapped: false });
  const ledRed = new MeshBasicMaterial({ color: new Color('#ff3b4a'), toneMapped: false });

  const bot = new Group(); S.add(bot);
  const rig = new Group(); bot.add(rig);

  // body: a toghu top, a little wider at the hem
  const prof = new SplineCurve([
    new Vector2(.02, -1.92), new Vector2(.95, -1.9), new Vector2(1.24, -1.72), new Vector2(1.3, -1.3),
    new Vector2(1.24, -.7), new Vector2(1.12, -.15), new Vector2(.96, .25), new Vector2(.7, .52), new Vector2(.42, .64), new Vector2(.02, .66),
  ]).getPoints(40);
  const body = new Mesh(new LatheGeometry(prof, 96), velvetMat(toghuTexture()));
  body.rotation.y = Math.PI; rig.add(body);
  const neck = new Mesh(new CylinderGeometry(.4, .46, .42, 32), gold); neck.position.y = .78; rig.add(neck);

  // head
  const head = new Group(); head.position.y = 1.78; rig.add(head);
  head.add(new Mesh(new RoundedBoxGeometry(2.55, 1.86, 1.62, 6, .4), shell));
  const screen = new Mesh(new RoundedBoxGeometry(1.98, 1.34, .5, 5, .24), glass); screen.position.z = .6; head.add(screen);
  const face = new Group(); face.position.z = .865; head.add(face);
  const eyeGeo = new CapsuleGeometry(.12, .2, 8, 16);
  const eyes = [-1, 1].map(s => { const e = new Mesh(eyeGeo, led); e.position.set(s * .42, .1, 0); face.add(e); return e; });
  const happyGeo = new TorusGeometry(.15, .045, 10, 28, Math.PI);
  const happy = [-1, 1].map(s => { const e = new Mesh(happyGeo, led); e.position.set(s * .42, .04, 0); e.visible = false; face.add(e); return e; });
  const heartEyes = [-1, 1].map(s => {
    const g = new Group(); g.position.set(s * .42, .08, 0); g.visible = false; face.add(g);
    const a = new Mesh(new SphereGeometry(.09, 16, 12), ledRed); a.position.set(-.07, .04, 0); g.add(a);
    const b = a.clone(); b.position.x = .07; g.add(b);
    const c = new Mesh(new CylinderGeometry(.13, .001, .2, 4), ledRed); c.rotation.z = Math.PI; c.rotation.y = Math.PI / 4; c.scale.set(1, 1, .5); c.position.y = -.08; g.add(c);
    return g;
  });
  const mouth = new Mesh(new TorusGeometry(.2, .04, 10, 28, Math.PI), led); mouth.rotation.z = Math.PI; mouth.position.y = -.25; face.add(mouth);
  const cheekMat = new MeshBasicMaterial({ color: new Color(EMBER), transparent: true, opacity: .55, toneMapped: false });
  [-1, 1].forEach(s => { const c = new Mesh(new CircleGeometry(.11, 24), cheekMat); c.position.set(s * .74, -.2, -.01); face.add(c); });
  [-1, 1].forEach(s => {
    const ear = new Mesh(new CylinderGeometry(.34, .34, .32, 40), ember); ear.rotation.z = Math.PI / 2; ear.position.x = s * 1.34; head.add(ear);
    const ring = new Mesh(new TorusGeometry(.34, .05, 12, 40), gold); ring.rotation.y = Math.PI / 2; ring.position.x = s * 1.5; head.add(ring);
  });

  // the embroidered cap, worn at an angle, with the tassel as antenna
  const cap = new Group(); cap.position.set(.12, 1.02, -.02); cap.rotation.set(-.06, 0, -.16); head.add(cap);
  const capMat = velvetMat(capTexture());
  const capSide = new Mesh(new CylinderGeometry(.98, 1.04, .66, 64, 1, true), capMat); capSide.rotation.y = Math.PI; cap.add(capSide);
  const capTop = new Mesh(new SphereGeometry(.98, 64, 16, 0, Math.PI * 2, 0, Math.PI / 2), velvetMat(null)); capTop.material.color.set(VELVET); capTop.scale.y = .32; capTop.position.y = .33; cap.add(capTop);
  const capRim = new Mesh(new TorusGeometry(1.03, .05, 10, 64), gold); capRim.rotation.x = Math.PI / 2; capRim.position.y = -.32; cap.add(capRim);
  const tassel = new Group(); tassel.position.y = .62; cap.add(tassel);
  const rod = new Mesh(new CylinderGeometry(.035, .035, .62, 12), gold); rod.position.y = .3; tassel.add(rod);
  const bead = new Mesh(new SphereGeometry(.15, 24, 16), new MeshBasicMaterial({ color: new Color(EMBER), toneMapped: false })); bead.position.y = .68; tassel.add(bead);
  const beadGlow = new Mesh(new PlaneGeometry(1.1, 1.1), new MeshBasicMaterial({ map: glowTexture('rgba(255,180,60,.95)', 'rgba(255,106,19,.35)'), transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
  beadGlow.position.y = .68; tassel.add(beadGlow);

  // the split-flap sign
  const sign = new Group(); rig.add(sign);
  const COLS = 10, cw = .33, chh = .74, gap = .028;
  const boardW = COLS * cw + (COLS - 1) * gap + .3;
  const back = new Mesh(new RoundedBoxGeometry(boardW, chh + .3, .16, 4, .08), glass); sign.add(back);
  const signFrame = new Mesh(new RoundedBoxGeometry(boardW + .18, chh + .48, .24, 4, .11), gold); signFrame.position.z = -.06; sign.add(signFrame);
  const atlas = glyphAtlas();
  const cells = [];
  for (let i = 0; i < COLS; i++) {
    const x = -((COLS - 1) * (cw + gap)) / 2 + i * (cw + gap);
    const cell = new Group(); cell.position.set(x, 0, .085); sign.add(cell);
    const mk = (half, flap) => {
      const m = new Mesh(new PlaneGeometry(cw, chh / 2), new MeshBasicMaterial({ map: atlas, toneMapped: false }));
      m.position.y = half === 'top' ? chh / 4 : -chh / 4;
      if (!flap) { cell.add(m); return m; }
      const pivot = new Group(); pivot.position.z = .006; pivot.add(m); cell.add(pivot); pivot.visible = false; m.userData.pivot = pivot; return m;
    };
    const c = { top: mk('top'), bot: mk('bot'), ft: mk('top', 1), fb: mk('bot', 1), ch: ' ', queue: [], t: 1, from: ' ', to: ' ' };
    setUV(c.top, ' ', 'top'); setUV(c.bot, ' ', 'bot');
    cells.push(c);
  }
  const hands = [-1, 1].map(s => { const h = new Mesh(new SphereGeometry(.3, 32, 24), shell); rig.add(h); return h; });
  const cuffGeo = new TorusGeometry(.22, .06, 10, 32);
  const arms = [-1, 1].map(s => {
    const a = new Mesh(new CapsuleGeometry(.19, 1, 8, 20), velvetMat(null)); a.material.color.set(0x1b161b); rig.add(a);
    const cuff = new Mesh(cuffGeo, gold); rig.add(cuff);
    return { a, cuff, shoulder: new Vector3(s * 1.08, .25, .05) };
  });

  // hover jet under her
  const ring = new Mesh(new TorusGeometry(.75, .07, 12, 48), new MeshBasicMaterial({ color: new Color(EMBER), toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.position.y = -2.18; rig.add(ring);
  const jet = new Mesh(new PlaneGeometry(3.4, 1.6), new MeshBasicMaterial({ map: glowTexture('rgba(255,210,120,.9)', 'rgba(255,106,19,.35)'), transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
  jet.position.set(0, -2.45, .3); bot.add(jet);

  /* ---------- messages on the sign ---------- */
  const MSG = open
    ? ['APPLY NOW!', 'SHE BUILDS', '100 SEATS', 'NO WAHALA!', 'APPLY NOW!', '23-25 APR']
    : ['SHE BUILDS', 'APPLY FROM', "11 FEB '27", 'NO CODE?', 'NO WAHALA!', '23-25 APR', '100 SEATS'];
  let msgN = 0;
  const pad = s => { const p = Math.max(0, COLS - s.length), l = Math.floor(p / 2); return (' '.repeat(l) + s + ' '.repeat(p - l)).slice(0, COLS); };
  function show(text, instant) {
    const t = pad(text);
    cells.forEach((c, i) => {
      if (instant || reduced) { c.ch = t[i]; c.queue = []; setUV(c.top, t[i], 'top'); setUV(c.bot, t[i], 'bot'); return; }
      if (t[i] === c.ch && !c.queue.length) return;
      const spins = Math.floor(Math.random() * 2) + (i % 3 === 0 ? 1 : 0);
      c.queue = [];
      for (let k = 0; k < spins; k++) c.queue.push(CHARS[1 + Math.floor(Math.random() * 26)]);
      c.queue.push(t[i]);
      c.delay = i * .045;
    });
  }
  function stepFlaps(dt) {
    for (const c of cells) {
      if (c.delay > 0) { c.delay -= dt; continue; }
      if (c.t >= 1) {
        if (!c.queue.length) continue;
        c.from = c.ch; c.to = c.queue.shift(); c.t = 0;
        setUV(c.top, c.to, 'top'); setUV(c.bot, c.from, 'bot'); setUV(c.ft, c.from, 'top'); setUV(c.fb, c.to, 'bot');
        c.ft.userData.pivot.visible = true;
      }
      c.t = Math.min(1, c.t + dt / .09);
      const ft = c.ft.userData.pivot, fb = c.fb.userData.pivot;
      if (c.t < .5) { ft.visible = true; fb.visible = false; ft.rotation.x = (c.t / .5) * Math.PI / 2; }
      else { ft.visible = false; fb.visible = true; fb.rotation.x = -Math.PI / 2 * (1 - (c.t - .5) / .5); }
      if (c.t >= 1) { c.ch = c.to; setUV(c.bot, c.to, 'bot'); fb.visible = false; }
    }
  }

  /* ---------- size ---------- */
  function size() {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); C.aspect = w / h;
    // keep the whole robot and sign in frame on narrow and wide boxes
    const fitH = 7.7, fitW = 5.4;
    const dist = Math.max(fitH / 2 / Math.tan(C.fov * Math.PI / 360), fitW / 2 / Math.tan(C.fov * Math.PI / 360) / C.aspect);
    C.position.set(0, .2, dist); C.lookAt(0, .62, 0); C.updateProjectionMatrix();
    render();
  }
  new ResizeObserver(size).observe(box);

  /* ---------- animation ---------- */
  const look = new Vector2(), lookT = new Vector2();
  let t = 0, last = performance.now(), introT = reduced || !entrance ? 9 : 0, waveT = -9, spinY = 0, spinV = 0, dragging = false;
  let blinkAt = 2.2, msgAt = reduced ? 1e9 : 1.6, heartsOn = false;
  const q = new Quaternion(), up = new Vector3(0, 1, 0), tmp = new Vector3(), tmp2 = new Vector3();
  const easeOutBack = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);

  function placeLimb(arm, hand) {
    tmp.copy(hand).sub(arm.shoulder); const len = tmp.length();
    arm.a.position.copy(arm.shoulder).addScaledVector(tmp, .5);
    arm.a.scale.set(1, Math.max(.4, (len - .2) / 1.38), 1);
    q.setFromUnitVectors(up, tmp2.copy(tmp).normalize()); arm.a.quaternion.copy(q);
    arm.cuff.position.copy(arm.shoulder).addScaledVector(tmp, .8); arm.cuff.quaternion.copy(q).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2));
  }

  function update(dt) {
    t += dt; introT += dt;
    look.lerp(lookT, Math.min(1, dt * 4));
    // fly up from below on arrival
    const k = Math.min(1, Math.max(0, (introT - 1.0) / 1.1));
    const arrive = reduced ? 1 : easeOutBack(k);
    const bob = reduced ? 0 : Math.sin(t * 1.7) * .12;
    const wt = t - waveT, waving = wt < 1.8;
    const hop = wt < .7 ? Math.sin(wt / .7 * Math.PI) * .55 : 0;
    bot.position.y = -8 * (1 - arrive) + bob + hop;
    bot.visible = arrive > 0.001 || reduced;
    if (!dragging) { spinV *= .9; spinY += spinV; spinY *= .94; }
    bot.rotation.y = spinY + look.x * .32;
    bot.rotation.x = look.y * .06;
    rig.rotation.z = waving ? Math.sin(wt * 9) * .04 : Math.sin(t * 1.1) * .02;
    head.rotation.y += (look.x * .45 - head.rotation.y) * .1;
    head.rotation.x += (look.y * .28 - head.rotation.x) * .1;
    head.rotation.z = Math.sin(t * .9) * .03;
    face.position.x = look.x * .16; face.position.y = -look.y * .08;
    tassel.rotation.z = Math.sin(t * 2.2) * .12 + (waving ? Math.sin(wt * 12) * .2 : 0);
    tassel.rotation.x = Math.sin(t * 1.7) * .08;
    const pulse = .85 + Math.sin(t * 3.2) * .15;
    bead.scale.setScalar(pulse); beadGlow.scale.setScalar(.9 + pulse * .3); beadGlow.quaternion.copy(C.quaternion);
    ring.scale.setScalar(.95 + Math.sin(t * 5) * .05); jet.material.opacity = .75 + Math.sin(t * 6) * .2;

    // eyes: blink, happy while waving
    const showHappy = waving;
    eyes.forEach(e => e.visible = !showHappy && !(heartsOn));
    happy.forEach(e => e.visible = showHappy && !heartsOn);
    heartEyes.forEach(e => { e.visible = heartsOn; e.scale.setScalar(1 + Math.sin(t * 10) * .08); });
    if (!reduced && t > blinkAt) { const bt = t - blinkAt; const s = bt < .14 ? 1 - Math.sin(bt / .14 * Math.PI) * .9 : 1; eyes.forEach(e => e.scale.y = s); if (bt > .14) blinkAt = t + 2 + Math.random() * 3.5; }
    mouth.scale.set(waving ? 1.35 : 1, waving ? 1.35 : 1, 1);

    // sign held in front, both hands; while waving the right hand lets go
    sign.position.set(waving ? -.25 : 0, -.6 + Math.sin(t * 1.7 + .6) * .03, 1.42);
    sign.rotation.z = waving ? .09 : Math.sin(t * 1.3) * .025;
    sign.rotation.x = -.08;
    const half = (boardW / 2) + .2;
    const L = new Vector3(-half, -.05, -.02).applyEuler(sign.rotation).add(sign.position);
    let Rh = new Vector3(half, -.05, -.02).applyEuler(sign.rotation).add(sign.position);
    if (waving) Rh = new Vector3(1.75 + Math.sin(wt * 10) * .22, 1.35 + Math.cos(wt * 10) * .1, .6);
    hands[0].position.copy(L); hands[1].position.lerp(Rh, reduced || !dt ? 1 : (waving ? .35 : .2));
    placeLimb(arms[0], hands[0].position); placeLimb(arms[1], hands[1].position);
    if (!reduced) { msgAt -= dt; if (msgAt <= 0) { show(MSG[msgN++ % MSG.length]); msgAt = 3.4; } }
    stepFlaps(dt);
  }

  function render() {
    R.render(S, C);
    if (onBubble) {
      tmp.set(1.1, 2.7, .4); head.localToWorld(tmp.set(1.05, .95, .4)); tmp.project(C);
      onBubble(Math.round((tmp.x * .5 + .5) * box.clientWidth), Math.round((-tmp.y * .5 + .5) * box.clientHeight) - 40);
    }
  }

  let running = true, visible = true, raf = 0;
  function frame(n) {
    const dt = Math.min(.05, (n - last) / 1000); last = n;
    update(dt); render();
    if (running) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; toggle(); }).observe(box);
  document.addEventListener('visibilitychange', toggle);
  function toggle() {
    const want = visible && !document.hidden && !reduced;
    if (want && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!want) { running = false; cancelAnimationFrame(raf); }
  }

  show(MSG[0], true); msgN = 1;
  size();
  if (reduced) { running = false; update(0); render(); }
  else raf = requestAnimationFrame(frame);

  return {
    look(x, y) { lookT.set(x, y); if (reduced) { look.copy(lookT); update(0); render(); } },
    wave() {
      waveT = t; heartsOn = Math.random() < .3;
      setTimeout(() => { heartsOn = false; }, 1700);
      if (reduced) { update(0); render(); }
    },
    spin(dx) { dragging = true; spinV = dx * .012; spinY += spinV; },
    release() { dragging = false; },
  };
}
