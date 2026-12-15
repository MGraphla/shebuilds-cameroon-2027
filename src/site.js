/* SheBuilds Cameroon 2027: page behaviour.
   Smooth scroll, text reveals, the stretching LEARN / BUILD / PITCH words,
   the photo slider, the countdown, the Bamenda clock and Sabi. */
import Lenis from 'lenis';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const root = document.documentElement;

/* ---------- dates: change these if the plan changes ---------- */
const OPENS = new Date('2027-02-11T00:00:00+01:00');   // Youth Day
const CLOSES = new Date('2027-03-19T23:59:00+01:00');
const TOLD = new Date('2027-04-02T12:00:00+01:00');
const STARTS = new Date('2027-04-23T14:00:00+01:00');
const ENDS = new Date('2027-04-25T18:00:00+01:00');
// Paste the application form link here before 11 February 2027.
const APPLY_URL = '';
const REMIND_URL = 'mailto:pr@letstalkteck.org?subject=Remind%20me%20when%20SheBuilds%202027%20applications%20open';

const now = () => new Date();
function phase() {
  if (params.has('open')) return 'open';
  const t = now();
  return t < OPENS ? 'soon' : t < CLOSES ? 'open' : t < ENDS ? 'closed' : 'done';
}

/* ---------- apply buttons ---------- */
function setLabel(a, text) { const s = $('.roll > span', a); if (s) { s.textContent = text; s.dataset.t = text; } else a.textContent = text; }
function setupApply() {
  const ph = phase();
  $$('[data-apply]').forEach(a => {
    if (ph === 'soon') { a.href = REMIND_URL; return; }
    if (ph === 'open') { a.href = APPLY_URL || '#dates'; setLabel(a, 'Apply now'); if (APPLY_URL) { a.target = '_blank'; a.rel = 'noopener'; } return; }
    a.href = '#programme'; setLabel(a, 'See the weekend');
  });
}

/* ---------- countdown ---------- */
function goal() {
  const ph = phase();
  if (ph === 'soon') return [OPENS, 'Applications open in', 'Applications open, 11 Feb 2027'];
  if (ph === 'open') return [CLOSES, 'Applications close in', 'Applications close, 19 Mar 2027'];
  if (ph === 'closed') return [STARTS, 'SheBuilds starts in', 'The weekend, 23 to 25 Apr 2027'];
  return [null, 'SheBuilds 2027 has happened', 'Impact report, July 2027'];
}
const pad2 = n => String(n).padStart(2, '0');
function parts(ms) {
  ms = Math.max(0, ms);
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}
const odo = $('#odo');
function buildOdo() {
  odo.innerHTML = ['Days', 'Hours', 'Minutes', 'Seconds'].map(u => '<span class="grp"><span class="dg">' + [0, 1].map(() => '<span class="d"><i>' + '0123456789'.split('').map(n => `<b>${n}</b>`).join('') + '</i></span>').join('') + `</span><span class="mono u">${u}</span></span>`).join('');
}
function tick() {
  const [g, label, next] = goal();
  const p = parts(g ? g - now() : 0);
  $('#cdLabel').textContent = label; $('#cdLabel2').textContent = label; $('#nextUp').textContent = next;
  $('#cdShort').textContent = g ? `${p[0]}d ${pad2(p[1])}h ${pad2(p[2])}m ${pad2(p[3])}s` : 'Done';
  const digits = p.map(n => pad2(Math.min(n, 99))).join('');
  $$('.d i', odo).forEach((el, i) => { el.style.translate = `0 -${+digits[i]}em`; });
}

/* ---------- Bamenda clock (WAT, UTC+1) ---------- */
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Douala', hour: '2-digit', minute: '2-digit' });
function clock() { const t = fmt.format(now()); $('#clock').textContent = t; $('#clock2').textContent = t; }

/* ---------- text helpers ---------- */
function split(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
}
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/+*';
function scramble(el) {
  if (RM) return;
  const final = el.dataset.text || (el.dataset.text = el.textContent);
  let f = 0; cancelAnimationFrame(el._raf);
  const run = () => {
    const done = f / 1.6;
    el.textContent = [...final].map((c, i) => (c === ' ' || i < done) ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('');
    if (done < final.length) { f++; el._raf = requestAnimationFrame(run); } else el.textContent = final;
  };
  run();
}
function countUp(el) {
  const end = +el.dataset.count; if (RM || !end) return;
  const t0 = performance.now(), dur = 1400;
  const run = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(end * e); if (k < 1) requestAnimationFrame(run); };
  requestAnimationFrame(run);
}

/* ---------- content ---------- */
// isometric line drawings for the tracks: boxes are [x, y, z, w, d, h, kind]
// kind: 0 plain, 1 gold, 2 floating, 3 floating gold. Drawn in array order.
function iso(boxes) {
  const U = 20, P = (x, y, z) => [(x - y) * .866 * U, (x + y) * .5 * U - z * U];
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  const poly = (pts, cls) => {
    const s = pts.map(p => { const [a, b] = P(...p); minX = Math.min(minX, a); maxX = Math.max(maxX, a); minY = Math.min(minY, b); maxY = Math.max(maxY, b); return a.toFixed(1) + ',' + b.toFixed(1); }).join(' ');
    return `<polygon class="${cls}" points="${s}"/>`;
  };
  let flat = '', fl = '';
  for (const [x, y, z, w, d, h, k = 0] of boxes) {
    const gold = k === 1 || k === 3, c = gold ? 's a' : 's';
    const g = poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], c + (gold ? ' r' : ''))
      + poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], c + (gold ? ' l' : ''))
      + poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], c + (gold ? ' top' : ''));
    if (k >= 2) fl += g; else flat += g;
  }
  const pad = 4;
  return `<svg viewBox="${(minX - pad).toFixed(0)} ${(minY - pad).toFixed(0)} ${(maxX - minX + pad * 2).toFixed(0)} ${(maxY - minY + pad * 2).toFixed(0)}" aria-hidden="true">${flat}<g class="float">${fl}</g></svg>`;
}
const TRACKS = [
  ['Learning STEM', 'Tools that help girls learn science, maths and coding.', 'Like short daily maths lessons in English, French or Pidgin.',
    [[0, 0, 0, 1, 1, 1], [1.15, 0, 0, 1, 1, 2], [2.3, 0, 0, 1, 1, 3, 1]]],
  ['Safe and included', 'Make school, online spaces and communities safer and more welcoming for girls.', 'Like a directory of safe services for girls.',
    [[0, 0, 0, 1, 1, .3], [1.15, 0, 0, 1, 1, .3], [0, 1.15, 0, 1, 1, .3], [2.3, 0, 0, 1, 1, .3], [1.15, 1.15, 0, 1, 1, 1.3, 1], [0, 2.3, 0, 1, 1, .3], [2.3, 1.15, 0, 1, 1, .3], [1.15, 2.3, 0, 1, 1, .3], [2.3, 2.3, 0, 1, 1, .3]]],
  ['Women-led business', 'Products for women who run small businesses or farms.', 'Like booking or bookkeeping for a hairdresser or market seller.',
    [[0, 0, 0, 2.6, 1.2, 1], [.95, .3, 1, .7, .6, .6, 1], [-.25, -.25, 2.3, 3.1, 1.7, .16, 2]]],
  ['Health and wellbeing', 'Help girls and women get information and services.', 'Like a chatbot that points girls to health services.',
    [[1, 0, 0, 1, 1, .6], [0, 1, 0, 1, 1, .6], [1, 1, 0, 1, 1, 1.2, 1], [2, 1, 0, 1, 1, .6], [1, 2, 0, 1, 1, .6]]],
  ['Open track', 'Any idea that serves girls and young women in Cameroon.', 'Surprise the judges.',
    [[0, 0, 0, 1.8, 1.8, .9], [.5, .5, 1.6, .8, .8, .8, 3]]],
];
const IDEAS = [['A WhatsApp chatbot', 'Answers girls’ questions'], ['A web app', 'A market for women farmers'], ['An accessibility tool', 'A reader for blind students'], ['A data dashboard', 'Shows a community problem']];

const DAYS = [
  ['Friday', '23 April', 'Arrive and settle in', [['Afternoon', 'Arrivals, met at Bamenda bus parks. Check-in, badges and packs'], ['18:30', 'Welcome dinner', 1], ['19:30', 'Orientation, Code of Conduct and safety briefing'], ['20:00', 'Icebreakers and culture showcase: music, dance, cultural dress', 1]]],
  ['Saturday', '24 April', 'Learn by day, build by night', [['08:30', 'Opening ceremony, tracks and rules', 1], ['09:00', 'Spotting problems worth solving'], ['10:15', 'Generating ideas and testing them with real people'], ['11:30', 'Panel: women in STEM and business in Cameroon'], ['13:30', 'Turning an idea into a business'], ['14:30', 'Using AI tools responsibly'], ['15:15', 'Team up and choose a challenge', 1], ['18:00', 'Build session 1 with mentors and AI tools', 1], ['20:00', 'Mentor round and snack-time quiz']]],
  ['Sunday', '25 April', 'Finish, pitch, celebrate', [['09:30', 'Build session 2: finish and prepare pitches', 1], ['12:30', 'Projects submitted online'], ['13:30', 'Pitches: 3 minutes per team', 1], ['15:30', 'Awards, certificates and group photo', 1], ['16:30', 'Check-out and home in daylight']]],
];
const FEAT = [['Step-free everything', 'Rooms, hall, ramps and washrooms'], ['Sign language', 'Interpreters for deaf participants'], ['Large print and audio', 'Plus screen readers on loan laptops'], ['Women staff on every floor', 'All night, with a named safeguarding lead'], ['Halal food', 'With a vegetarian option at every meal'], ['Daylight travel', 'Help with bus fares from other regions'], ['Quiet room', 'For anyone who needs a break'], ['Carers stay free', 'When a participant needs one']];
const MILES = [['11.02.2027', 'Applications open on Youth Day', OPENS, 1], ['19.03.2027', 'Applications close', CLOSES], ['02.04.2027', 'Selected participants hear back', TOLD], ['23–25.04.2027', 'The weekend in Bamenda', STARTS, 1], ['07.2027', 'Three-month follow-up and impact report', new Date('2027-07-31T12:00:00+01:00')]];
const JUDGING = [['Impact on girls and STEM', 30], ['How well it works', 30], ['Design and ease of use', 20], ['The pitch', 20]];
const TIERS = [['Lead partner', '“Presented by” title, a named grand prize and a speaking slot at the opening.'], ['Gold', 'Logo on T-shirts and banners, a judge seat and a branded track prize.'], ['Silver', 'Logo on banners and the website, and a branded workshop or mentor slot.'], ['Supporter', 'Logo on the website and closing slide.'], ['In kind', 'Laptops, AI and cloud credits, food, rooms, data or printing.'], ['Community', 'Endorse, share the call, offer a venue or cover the event.']];
const QA = [
  ['Does it cost anything?', 'No. Taking part is at no cost to participants. Food and the hotel stay from Friday to Sunday are included, and there is help with bus fares for participants travelling from other regions.'],
  ['Do I need to know how to code?', 'No tech experience is needed. Saturday is a full day of practical training, and mentors and AI tools help every team build.'],
  ['Who can apply?', 'Young women aged 20 to 24 living in Cameroon, whether studying, working or not in education, and young people with disabilities aged 20 to 24 of any gender.'],
  ['Can I apply with friends?', 'Yes. Apply on your own or as a team of up to 4. If you come alone, you will form a team on Saturday afternoon.'],
  ['How are participants selected?', 'Names and backgrounds are hidden from scorers. Two scorers rate motivation, your problem idea, willingness to learn, commitment to the whole weekend and teamwork. We make sure the final group mixes regions and backgrounds. Everyone hears by 2 April 2027.'],
  ['I live far from Bamenda. Can I still come?', 'Yes. Travel is in daylight only. Let’s Talk Tech refunds bus fares on receipts up to a fixed amount per region, and a team member meets arrivals at the main bus parks.'],
  ['I have a disability. Will I be supported?', 'Yes. Everyone who needs support is asked about it before the event and gets a named staff member to help. There are step-free rooms, sign language interpretation, large-print or audio materials, assistive tools and a quiet room.'],
  ['What should I bring?', 'A laptop if you have one. The application asks whether you have one or can borrow one. Every participant gets a T-shirt, cap, tote bag, notebook, pen and stickers.'],
  ['Is it safe?', 'Every participant agrees to a Code of Conduct. Women staff are on every floor used by young women all night, rooms are shared only with participants of the same gender, and there is a confidential way to report any concern.'],
];
const SLIDES = [
  ['coding-together', 'Coding together', 'Trainees working side by side at their laptops'],
  ['laptop-hijab', 'At the laptop', 'A trainee in a hijab smiling beside her laptop'],
  ['content-creator', 'Content creation', 'A trainee in a lilac headwrap beside a ring light'],
  ['three-at-laptop', 'Three heads, one screen', 'Three young women looking at one laptop'],
  ['presenting', 'Pitching an idea', 'A young woman presenting to the room'],
  ['yellow-shirt', 'Heads down', 'A trainee in a yellow shirt typing'],
  ['videography', 'On set', 'A trainee filming a model in a printed dress'],
  ['team-launch', 'Team work', 'A team gathered around a laptop'],
  ['portrait-red', 'Portrait', 'A smiling young woman in glasses and a white shirt'],
  ['classroom-hands', 'Question time', 'A full class with hands raised'],
  ['typing', 'Build mode', 'A trainee in an embroidered top typing'],
];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n2 = i => String(i + 1).padStart(2, '0');

function render() {
  $('#trackGrid').innerHTML = TRACKS.map(([h, p, eg, art], i) => `<li class="track" data-reveal><p class="mono"><span>${n2(i)}</span><span>Track</span></p>${iso(art)}<h3>${h}</h3><p>${p}</p><p class="eg">${eg}</p></li>`).join('')
    + `<li class="track ideas" data-theme="dark" data-reveal><p class="mono"><span>06</span><span>What will you build?</span></p><h3 style="margin-top:22px">A simple working prototype, not a finished company.</h3><ul>${IDEAS.map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join('')}</ul></li>`;
  $('#prog').innerHTML = DAYS.map(([d, date, theme, items]) => `<div class="pday" data-reveal><h3><b>${d}</b><span class="mono">${date}</span></h3><span class="mono theme">${theme}</span><ol>${items.map(([t, a, k]) => `<li${k ? ' class="key"' : ''}><span class="mono">${t}</span><span>${a}</span></li>`).join('')}</ol></div>`).join('');
  $('#feat').innerHTML = FEAT.map(([a, b], i) => `<li data-reveal><span class="mono">${n2(i)}</span><span><b>${a}</b><small>${b}</small></span></li>`).join('');
  const t = now(); let nextDone = false;
  $('#milestones').innerHTML = MILES.map(([d, a, when, key]) => {
    let st = '';
    if (when < t) st = 'Done'; else if (!nextDone) { st = 'Next'; nextDone = true; }
    return `<li class="${st === 'Next' ? 'key' : ''}" data-reveal><span class="mono">${d}</span><b>${a}</b><span class="mono st">${st}</span></li>`;
  }).join('');
  $('#bars').innerHTML = JUDGING.map(([a, n], i) => `<li><div><span>${a}</span><span class="mono">${n}%</span></div><i><u style="--w:${n * 2.5}%;--d:${i * .12}s"></u></i></li>`).join('');
  $('#tiers').innerHTML = TIERS.map(([h, p], i) => `<li><a class="tier" href="mailto:pr@letstalkteck.org?subject=${encodeURIComponent('SheBuilds 2027: ' + h + ' partnership')}" data-reveal><span class="mono">${n2(i)}</span><h3>${h}</h3><p>${p}</p><span class="go" aria-hidden="true"></span></a></li>`).join('');
  $('#qa').innerHTML = QA.map(([q, a], i) => `<details data-reveal${i === 0 ? ' open' : ''}><summary><span class="mono">${n2(i)}</span><span>${esc(q)}</span><i aria-hidden="true"></i></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('');
  $('#slides').innerHTML = SLIDES.map(([f, c, alt], i) => `<li class="slide"><p class="mono top"><span>${String(i + 1).padStart(4, '0')}</span><span>—</span></p><figure class="ph"><img src="assets/img/photos/${f}.webp" alt="${alt}" loading="lazy" decoding="async" draggable="false"></figure><p class="cap mono"><span>${c}</span><span>LTT · Bamenda</span></p></li>`).join('');
  $('#slideAll').textContent = pad2(SLIDES.length);
}

/* ---------- FAQ: animate open and close ---------- */
function faq() {
  $$('#qa details').forEach(d => {
    const s = $('summary', d), body = $('.ans', d);
    s.addEventListener('click', e => {
      if (RM) return;
      e.preventDefault();
      if (d.open) {
        const h = body.offsetHeight;
        body.animate([{ height: h + 'px' }, { height: '0px' }], { duration: 450, easing: 'cubic-bezier(.65,0,.35,1)' }).onfinish = () => { d.open = false; };
      } else {
        d.open = true; const h = body.offsetHeight;
        body.animate([{ height: '0px' }, { height: h + 'px' }], { duration: 500, easing: 'cubic-bezier(.2,.7,.1,1)' });
      }
    });
  });
}

/* ---------- reveals ---------- */
function reveals() {
  $$('[data-split]').forEach(split);
  $$('.six i').forEach((el, i) => el.style.setProperty('--i', i));
  $$('.idx').forEach(el => el.dataset.text = el.textContent);
  const targets = [...$$('[data-split],[data-reveal],.six,.bars,.idx,[data-count]')];
  if (RM) { targets.forEach(t => t.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('in'); io.unobserve(el);
    if (el.classList.contains('idx')) scramble(el);
    if (el.dataset.count) countUp(el);
  }), { rootMargin: '0px 0px -12% 0px', threshold: .12 });
  targets.forEach(t => io.observe(t));
  $$('.idx,[data-scramble],.links a').forEach(el => el.addEventListener('pointerenter', () => scramble(el)));
}

/* ---------- wordmarks fitted to the width ---------- */
function fitWords() {
  const wm = $('#wordmark'), line = $('.wm-line', wm);
  const avail = root.clientWidth - 2 * parseFloat(getComputedStyle(wm).paddingLeft);
  const stacked = matchMedia('(max-width:860px)').matches;
  const probe = 100;
  wm.style.setProperty('--wm', probe + 'px'); wm.style.setProperty('--wm2', probe + 'px');
  if (!stacked) {
    const w = line.getBoundingClientRect().width;
    root.style.setProperty('--wm', (probe * avail / w).toFixed(2) + 'px');
  } else {
    const w = Math.max(...$$('.wm-line > span', wm).map(s => s.getBoundingClientRect().width));
    root.style.setProperty('--wm2', (probe * avail / w).toFixed(2) + 'px');
    // the footer word stays on one line
    const fw = $('.foot-word'); fw.style.fontSize = probe + 'px';
    const r = document.createRange(); r.selectNodeContents(fw); const ww = r.getBoundingClientRect().width;
    root.style.setProperty('--wm', (probe * avail / ww).toFixed(2) + 'px'); fw.style.fontSize = '';
  }
  wm.style.removeProperty('--wm'); wm.style.removeProperty('--wm2');
  $('.hero').style.setProperty('--wmH', wm.getBoundingClientRect().height + 'px');
  // LEARN / BUILD / PITCH share one size, capped so the widest still fits when fully stretched
  const gs = $$('.giant'); if (!gs.length) return;
  const gAvail = root.clientWidth - 2 * parseFloat(getComputedStyle(gs[0]).paddingLeft);
  const widest = Math.max(...gs.map(g => {
    const w0 = g.style.getPropertyValue('--w');
    g.style.fontSize = probe + 'px'; g.style.setProperty('--w', '125%');
    const r = document.createRange(); r.selectNodeContents(g); const w = r.getBoundingClientRect().width;
    g.style.fontSize = '';
    if (w0) g.style.setProperty('--w', w0); else g.style.removeProperty('--w');
    return w;
  }));
  root.style.setProperty('--gmax', (probe * gAvail / widest * .98).toFixed(2) + 'px');
}
function letters() {
  let i = 0;
  $$('.wm-line > span').forEach(s => { s.innerHTML = [...s.textContent].map(c => `<span class="ch" style="--i:${i++}">${c}</span>`).join(''); });
  $('.wm-line').setAttribute('aria-hidden', 'true');
}

/* ---------- smooth scroll, nav, stretch words ---------- */
let lenis = null;
function scroller() {
  if (!RM) {
    lenis = new Lenis({ lerp: .1, smoothWheel: true, wheelMultiplier: 1 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  // anchor links glide (and close the menu)
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const el = $(id); if (!el) return;
    e.preventDefault(); closeMenu();
    if (lenis) lenis.scrollTo(el, { offset: id === '#top' ? 0 : -20, duration: 1.4 });
    else el.scrollIntoView();
    history.replaceState(null, '', id);
  }));
  const nav = $('#nav'); let lastY = 0;
  const days = $$('[data-stretch]'), giants = days.map(d => $('.giant', d));
  const sabi = $('#sabi'), wm = $('#wordmark');
  const onScroll = () => {
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle('solid', y > 40);
    nav.classList.toggle('away', y > lastY && y > 400 && !document.body.classList.contains('menu-open'));
    lastY = y;
    if (RM) return;
    // LEARN / BUILD / PITCH open up from narrow to wide as they cross the screen
    days.forEach((d, i) => {
      const r = d.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * .9)));
      const e = p * p * (3 - 2 * p);
      giants[i].style.setProperty('--w', (62 + 63 * e).toFixed(1) + '%');
    });
    // gentle depth in the hero as it leaves
    if (y < vh * 1.2 && !matchMedia('(max-width:860px)').matches) {
      sabi.style.transform = `translate3d(0,${(-y * .18).toFixed(1)}px,0)`;
      wm.style.transform = `translate3d(0,${(y * .12).toFixed(1)}px,0)`;
    }
  };
  if (lenis) lenis.on('scroll', onScroll); else addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- menu (small screens) ---------- */
const menu = $('#menu'), menuBtn = $('#menuBtn');
function closeMenu() { if (menu.hidden) return; menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; document.body.classList.remove('menu-open'); lenis && lenis.start(); }
function setupMenu() {
  menuBtn.addEventListener('click', () => {
    if (!menu.hidden) return closeMenu();
    menu.hidden = false; menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.textContent = 'Close'; document.body.classList.add('menu-open'); lenis && lenis.stop();
    $('a', menu).focus();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
}

/* ---------- photo slider: drag with momentum, snap, parallax ---------- */
function slider() {
  const box = $('#slider'), track = $('#slides'), slides = $$('.slide', track), imgs = slides.map(s => $('img', s));
  let x = 0, target = 0, step = 0, max = 0, down = null, startT = 0, vx = 0, lastX = 0, lastT = 0, dragging = false, raf = 0, idle = true;
  const measure = () => {
    step = slides[1].offsetLeft - slides[0].offsetLeft;
    max = Math.max(0, track.scrollWidth - box.clientWidth);
    target = Math.min(0, Math.max(-max, target));
  };
  const snap = v => { const i = Math.round(-v / step); return Math.min(0, Math.max(-max, -i * step)); };
  const go = () => { if (idle) { idle = false; raf = requestAnimationFrame(loop); } };
  function loop() {
    x += (target - x) * (RM ? 1 : .085);
    if (Math.abs(target - x) < .05 && !dragging) { x = target; idle = true; }
    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    const mid = box.clientWidth / 2;
    slides.forEach((s, i) => {
      const c = s.offsetLeft + x + s.offsetWidth / 2 - mid;
      imgs[i].style.transform = `translate3d(${(-c * .06).toFixed(1)}px,0,0)`;
    });
    $('#slideNow').textContent = pad2(Math.min(slides.length, Math.round(-x / step) + 1));
    $('#slideProg').parentNode.style.setProperty('--p', (max ? -x / max * 100 : 0).toFixed(1) + '%');
    if (!idle) raf = requestAnimationFrame(loop);
  }
  box.addEventListener('pointerdown', e => { if (e.button) return; down = e.clientX; startT = target; lastX = e.clientX; lastT = performance.now(); vx = 0; dragging = false; });
  addEventListener('pointermove', e => {
    if (down === null) return;
    const dx = e.clientX - down;
    if (!dragging && Math.abs(dx) > 6) { dragging = true; box.classList.add('drag'); box.setPointerCapture?.(e.pointerId); }
    if (!dragging) return;
    let t = startT + dx;
    if (t > 0) t *= .35; if (t < -max) t = -max + (t + max) * .35;   // a little give at the ends
    target = t;
    const now = performance.now(); vx = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
    go();
  });
  const up = () => { if (down === null) return; down = null; if (dragging) { target = snap(target + vx * 260); } dragging = false; box.classList.remove('drag'); go(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  box.addEventListener('click', e => { if (Math.abs(x - target) > 2) e.preventDefault(); }, true);
  // horizontal trackpad swipes
  box.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); target = Math.min(0, Math.max(-max, target - e.deltaX)); clearTimeout(box._w); box._w = setTimeout(() => { target = snap(target); go(); }, 140); go(); }, { passive: false });
  const by = n => { target = snap(target - n * step); go(); };
  $('#prev').addEventListener('click', () => by(-1)); $('#next').addEventListener('click', () => by(1));
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); by(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); by(-1); } });
  new ResizeObserver(() => { measure(); go(); }).observe(box);
  measure(); go();
}

/* ---------- Sabi ---------- */
const LINES = [
  ['HELLO!', 'Hello! I be Sabi. I sabi tech.', 'Pidgin: I’m Sabi. I know tech.'],
  ['NO WAHALA!', 'No code? No wahala.', 'Pidgin: no code? No problem.'],
  ['ON Y VA !', 'On y va ? On construit !', 'French: let’s go, let’s build!'],
  ['BUILD AM!', 'We go build am!', 'Pidgin: we will build it!'],
  ['THE MOVE', 'The move na tech.', 'Pidgin: tech is the move.'],
  ['WE DEY!', 'Bamenda, we dey build!', 'Pidgin: Bamenda, we are building!'],
];
let sabiApi = null, line = 0;
function say() {
  const [sign, text, tr] = LINES[line++ % LINES.length];
  $('#sabiSays').innerHTML = `<b>“${esc(text)}”</b> <span>${esc(tr)}</span>`;
  if (sabiApi) { sabiApi.say(sign); sabiApi.wave(); }
}
async function loadSabi() {
  const box = $('#sabi'), still = $('.sabi-still'), hit = $('#sabiHit');
  still.addEventListener('error', () => { still.style.display = 'none'; });
  const showStill = () => box.classList.add('still-on');
  const stillTimer = setTimeout(showStill, 1400);
  let down = null, moved = false;
  hit.addEventListener('pointerdown', e => { down = e.clientX; moved = false; hit.setPointerCapture(e.pointerId); });
  hit.addEventListener('pointermove', e => { if (down === null) return; const dx = e.clientX - down; if (Math.abs(dx) > 6) moved = true; if (moved && sabiApi) { sabiApi.spin(dx); down = e.clientX; } });
  hit.addEventListener('pointerup', () => { if (down !== null && !moved) say(); down = null; sabiApi && sabiApi.release(); });
  hit.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); say(); } });
  addEventListener('pointermove', e => {
    if (!sabiApi) return;
    const r = box.getBoundingClientRect();
    sabiApi.look(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2))), Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * .3)) / (innerHeight / 2))));
  }, { passive: true });

  const c = navigator.connection;
  if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) { clearTimeout(stillTimer); showStill(); return; }
  try {
    const m = await import(new URL('./sabi.min.js', import.meta.url).href);
    sabiApi = await m.mount({ canvas: $('#sabiCanvas'), box, reduced: RM, open: phase() === 'open', entrance: !box.classList.contains('still-on') });
    clearTimeout(stillTimer);
    if (sabiApi) box.classList.add('live'); else showStill();
  } catch (err) { clearTimeout(stillTimer); showStill(); console.warn('Sabi 3D did not load, showing the picture instead.', err); }
}

/* ---------- start ---------- */
render();
setupApply();
buildOdo(); tick(); setInterval(tick, 1000);
clock(); setInterval(clock, 15000);
faq();
setupMenu();
letters();
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
  fitWords();
  addEventListener('resize', fitWords);
  reveals();
  scroller();
  slider();
  requestAnimationFrame(() => root.classList.add('ready'));
  loadSabi();
});
