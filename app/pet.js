// Cerebro, animación y física del monito. Las coordenadas x son globales del escritorio (DIP).
let C = api.sync('cfg');
api.on('cfg', c => { C = c });
const HX = fr => C.home.x + fr * C.home.w;
const minX = () => Math.min(...C.ds.map(d => d.x)) + 40, maxX = () => Math.max(...C.ds.map(d => d.x + d.w)) - 40;
const disp = gx => C.ds.find(d => gx >= d.x && gx < d.x + d.w) || C.ds.reduce((a, d) => Math.abs(d.x + d.w / 2 - gx) < Math.abs(a.x + a.w / 2 - gx) ? d : a);
const floorAt = gx => { const f = disp(gx).floor; return gx > C.home.x && gx < C.home.x + C.home.w ? Math.min(f, C.home.y + C.home.h) : f };
const atHome = () => P.gx > C.home.x + 20 && P.gx < C.home.x + C.home.w - 20;

/* ---------- estado ---------- */
const newPet = () => ({ born: Date.now(), last: Date.now(), mem: [], h: 80, e: 80, l: 80, f: 80, s: 100, lea: 75, sci: 0, caos: 0, bore: 30, tummy: 0, era: 0, town: Pueblo.fresh(), coins: 10, hat: 0, fire: false, builds: [], graf: [], floor: [], poops: [],
  tr: { constructor: .6 + rnd() * .9, artista: .6 + rnd() * .9, travieso: .6 + rnd() * .9, gloton: .6 + rnd() * .9, flojo: .6 + rnd() * .9 } });
let S; try { S = JSON.parse(localStorage.getItem('clawdito-app')) } catch (e) { }
S = Object.assign(newPet(), S || {}); Pueblo.upgrade(S.town).ally = 0;
S.builds = S.builds.slice(0, 3); if (!S.builds.every(b => BSPOT.includes(b.x))) S.builds.forEach((b, i) => { b.x = BSPOT[i] }); // partidas anteriores a la 1.4.0
// lo que pasó mientras la app estuvo cerrada
const away = Math.min(2 * 86400, (Date.now() - (S.last || Date.now())) / 1000);
let welcome = null;
if (away > 120) {
  const m = away / 60, gone = [];
  S.h = Math.max(15, S.h - m / 12); S.e = Math.min(100, S.e + m / 3); S.l = Math.max(20, S.l - m / 30); S.f = Math.max(30, S.f - m / 40); S.bore = Math.min(100, S.bore + m / 6);
  const b = S.builds.find(b => b.p < bcells(BUILDS[b.e].m).length);
  if (b && m > 10) { const total = bcells(BUILDS[b.e].m).length, add = Math.min(total - b.p, Math.floor(m / 4)); b.p += add; if (add) gone.push(b.p >= total ? 'terminó ' + BUILDS[b.e].n : 'avanzó en ' + BUILDS[b.e].n) }
  if (m > 30 && rnd() < .5) { const c = 1 + Math.floor(rnd() * 5); S.coins += c; gone.push('juntó $' + c) }
  if (m > 60 && S.poops.length < 3 && rnd() < .5) { S.poops.push(.3 + rnd() * .5); gone.push('dejó un regalito') }
  const tw = Pueblo.advance(S.town, Math.min(480, m)); S.sci = Math.min(100, S.sci + tw.sci); if (tw.born.length) gone.push('llegaron al poblado: ' + tw.born.join(', '));
  if (gone.length) remember('Mientras no estabas: ' + gone.join(', '));
  welcome = m > 1440 ? '¡VOLVISTE! te extrañé mucho' : m > 180 ? '¡hola! ¿dónde andabas?' : 'ah, volviste';
}
const P = { gx: HX(.5), y: 0, vx: 0, vy: 0, dir: 1, anim: 'idle', prop: null, carried: false, rub: false, lock: 0, hidden: false, squash: 0, rot: 0, air: false, hatOff: S.floor.some(f => f.k === 'gorro'), impact: 0, lastFloor: null };
let mode = 'normal', asleep = false, gen = 0, thinkTxt = '', COLOR = PAL.B;
function chg(o) {
  for (const k in o) S[k] = k === 'coins' ? Math.max(0, S[k] + o[k]) : clamp(S[k] + o[k]);
  if (S.sci >= 100 && S.era < 4) { S.sci = 0; S.era++; toHome({ banner: '¡Nueva época: ' + ERAS[S.era] + '!' }); remember('Llegó a la ' + ERAS[S.era].toLowerCase()); setTimeout(() => runNow(celebrate), 0) }
  save();
}
let pwT = 0;
function remember(t) { S.mem.unshift({ t: Date.now(), txt: t }); S.mem = S.mem.slice(0, 40) }
function save() { S.last = Date.now(); try { localStorage.setItem('clawdito-app', JSON.stringify(S)) } catch (e) { } if (!pwT) pwT = setTimeout(() => { pwT = 0; pushWorld() }, 100) }
const toHome = d => api.send('toHome', d);
function pushWorld() { const pw = Pueblo.power(S.town, S.era); toHome({ S, town: { pop: S.town.pop.length, pow: pw.atk + pw.def }, mode, asleep, think: thinkTxt, petX: P.gx, away: !atHome(), sleepAt: P.bed }) }
const think = t => { thinkTxt = t ? 'Clawdito ' + t : ''; pushWorld() };
const log = t => { if (/^(Construyó|Descubrió|Derribó|Lo encontraste|Los invitados|Se le voló)/.test(t)) remember(t); toHome({ log: t }) };
let bt; function say(t, ms = 2400) { const b = $('bubble'); b.textContent = t; b.classList.add('on'); clearTimeout(bt); bt = setTimeout(() => b.classList.remove('on'), ms) }

/* ---------- partículas (dentro de la ventana del monito) ---------- */
function particle(kind, dx = 0, b = 90) {
  const el = document.createElement('div'); el.className = 'pt';
  el.style.left = (66 + dx / 2) + 'px'; el.style.bottom = b / 2 + 'px'; el.style.setProperty('--dx', (rnd() * 40 - 20) + 'px');
  if (kind === 'heart') { el.innerHTML = pix(PROPS.heart); el.style.width = '10px' }
  else if (kind === 'z') el.textContent = 'z'; else if (kind === 'note') el.textContent = '♪';
  else if (kind === 'bub') el.classList.add('bub');
  else { el.classList.add('dot'); el.style.background = { crumb: '#c8743a', spark: '#ffd23f', drop: '#7ec8ff', dust: '#cdbba7', spray: pick(['#ff4fd8', '#00e1ff', '#ffd23f']) }[kind] || '#fff'; if (kind === 'crumb' || kind === 'drop') el.classList.add('drop') }
  $('fx').append(el); setTimeout(() => el.remove(), 1200);
}

/* ---------- audio ---------- */
let AC = null; try { AC = new AudioContext() } catch (e) { }
function beep(f = 440, d = .1, type = 'square', v = .04) { const a = AC; if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(a.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d); o.stop(a.currentTime + d) }

/* ---------- animaciones ---------- */
const ANIM = {
  idle: { ms: 600, f: [{}, { dy: -2 }] }, walk: { ms: 150, f: [{ legs: 1, dy: -2 }, { legs: 2 }] }, run: { ms: 85, f: [{ legs: 1, dy: -4, arms: 'up' }, { legs: 2, arms: 'up' }] },
  eat: { ms: 180, f: [{ mouth: 1, eyes: 'h' }, { eyes: 'h', dy: -1 }] }, sleep: { ms: 900, f: [{ eyes: 'c', sy: .95 }, { eyes: 'c' }] },
  happy: { ms: 160, f: [{ arms: 'up', eyes: 'h', dy: -16 }, { arms: 'up', eyes: 'h' }] }, angry: { ms: 90, f: [{ eyes: 'r', dx: -2, arms: 'down' }, { eyes: 'r', dx: 2, arms: 'down' }] },
  sad: { ms: 800, f: [{ eyes: 's', arms: 'down' }, { eyes: 's', arms: 'down', dy: 1 }] }, cry: { ms: 260, f: [{ eyes: 's', arms: 'down', dx: -1 }, { eyes: 's', arms: 'down', dx: 1 }] },
  spray: { ms: 120, f: [{ arms: 'r', prop: 'spray', dx: -1 }, { arms: 'r', prop: 'spray', dx: 1, rot: -3 }] },
  build: { ms: 190, f: [{ arms: 'r', prop: 'hammer', rot: -6 }, { prop: 'hammer2', rot: 3, dy: 1 }] },
  dance: { ms: 200, f: [{ arms: 'up', rot: -12, legs: 1, dy: -5 }, { arms: 'down', rot: 12, legs: 2 }, { arms: 'r', rot: -6, legs: 1, dy: -3 }, { arms: 'up', rot: 8, legs: 2 }] },
  carried: { ms: 160, f: [{ arms: 'up', legs: 3, eyes: 'o', rot: -6 }, { arms: 'up', legs: 4, eyes: 'o', rot: 6 }] },
  bath: { ms: 300, f: [{ eyes: 'h' }, { eyes: 'c', dy: -3, arms: 'up' }] }, shake: { ms: 60, f: [{ dx: -4, rot: -6 }, { dx: 4, rot: 6 }] },
  pet: { ms: 220, f: [{ eyes: 'h', sy: .9, sx: 1.06 }, { eyes: 'h' }] }, read: { ms: 700, f: [{ eyes: 'd', prop: 'book' }, { eyes: 'd', prop: 'book', dy: -1 }] },
  train: { ms: 260, f: [{ arms: 'up', prop: 'pesa', dy: -3 }, { arms: 'down', prop: 'pesa2', sy: .92 }] }, kick: { ms: 140, f: [{ legs: 1, rot: -8 }, { legs: 2, rot: 8, dy: -4 }] },
  phone: { ms: 900, f: [{ eyes: 'd', prop: 'phone', arms: 'down' }, { eyes: 'd', prop: 'phone', arms: 'down', dy: 1 }] },
  wave: { ms: 250, f: [{ arms: 'r', eyes: 'h' }, { eyes: 'h' }] }, squat: { ms: 100, f: [{ sy: .8, eyes: 'c', dx: -1 }, { sy: .8, eyes: 'c', dx: 1 }] },
  dizzy: { ms: 120, f: [{ eyes: 'x', rot: -12 }, { eyes: 'x', rot: 12 }] }, work: { ms: 150, f: [{ legs: 1, dy: -2, prop: 'maletin' }, { legs: 2, prop: 'maletin' }] },
  fly: { ms: 90, f: [{ arms: 'up', legs: 3, eyes: 'o' }, { arms: 'down', legs: 4, eyes: 'o' }] }, proud: { ms: 400, f: [{ arms: 'up', eyes: 'h', dy: -2 }, { arms: 'up', eyes: 'h' }] },
  trip: { ms: 500, f: [{ rot: 85, dy: 8, eyes: 'x', arms: 'up' }, { rot: 85, dy: 8, eyes: 'x' }] }, yawn: { ms: 350, f: [{ mouth: 1, eyes: 'c', arms: 'up', sy: 1.08 }, { mouth: 1, eyes: 'c', arms: 'up', sy: 1.12 }] },
  sit: { ms: 900, f: [{ sy: .82, legs: 3 }, { sy: .82, legs: 3, dy: 1, eyes: 'c' }] }, sneeze: { ms: 160, f: [{ eyes: 'c', sy: 1.1, dy: -2 }, { eyes: 'c', sy: 1.1 }, { eyes: 'c', sy: .85, dx: 6, mouth: 1 }, { sy: .9 }] },
  guitar: { ms: 220, f: [{ eyes: 'h', prop: 'guitarra', rot: -4 }, { eyes: 'h', prop: 'guitarra', rot: 4, dy: -2 }] }, juggle: { ms: 200, f: [{ arms: 'up', eyes: 'o' }, { arms: 'up', eyes: 'o', dy: -1 }] }, zen: { ms: 900, f: [{ eyes: 'c', legs: 4, dy: -14 }, { eyes: 'c', legs: 4, dy: -18 }] },
  jump: { ms: 180, f: [{ sy: .8 }, { dy: -30, arms: 'up', eyes: 'h' }, { dy: -18, arms: 'up' }, {}] },
  dig: { ms: 160, f: [{ arms: 'down', rot: 14, dy: 2, eyes: 'd' }, { arms: 'down', rot: 6, eyes: 'd' }] },
  lie: { ms: 1000, f: [{ eyes: 'c', rot: 90, dy: -20 }, { eyes: 'c', rot: 90, dy: -20, sx: 1.04 }] },
  peek: { ms: 700, f: [{ eyes: 'o', arms: 'down' }, { eyes: 'o', arms: 'down', dy: 2 }] },
  protest: { ms: 300, f: [{ eyes: 'r', arms: 'up', dy: -6 }, { eyes: 'r', arms: 'up' }] }
};
let TF = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 }, lastKey = '', lastT = performance.now(), D = null, hitNow = false, lastMove = '';
let curT = 0, cur = { x: 0, y: 0 };
function frame(now) {
  // quieto basta con 15 cuadros por segundo; en movimiento, 60
  if (!D && !P.air && !['walk', 'run', 'work', 'fly', 'shake'].includes(P.anim) && !P.rot && now - P.squash > 200 && now - lastT < 62) { requestAnimationFrame(frame); return }
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  // arrastre: sigue al cursor real por todo el escritorio
  if (D && D.kind === 'carry') {
    const c = api.sync('cursor'), t = performance.now(), q = (t - D.pt) / 1000;
    if (q > 0) { D.vx = D.vx * .4 + (c.x - D.px) / q * .6; D.vy = D.vy * .4 + (D.py - c.y) / q * .6 }
    D.shake += Math.abs(c.x - D.px); D.px = c.x; D.py = c.y; D.pt = t;
    P.gx = clamp(c.x, minX(), maxX()); P.y = Math.max(0, floorAt(P.gx) - c.y - 42);
    if (D.shake > 3000 && !D.diz) { D.diz = 1; say('me estoy mareando...') }
  }
  // cambio de pantalla: el piso puede quedar más arriba o más abajo
  const fl = floorAt(P.gx);
  if (P.lastFloor !== null && fl !== P.lastFloor && !P.carried) { P.y += fl - P.lastFloor; if (P.y < 0) { P.y = 0; P.squash = now } else if (P.y > 2) { P.air = true; P.vx = 0; P.vy = 0 } }
  P.lastFloor = fl;
  if (!P.carried && P.air) {
    P.vy -= 2200 * dt; P.y += P.vy * dt; P.gx += P.vx * dt; P.rot += P.vx * dt * .5;
    if (P.gx < minX() || P.gx > maxX()) { P.gx = clamp(P.gx, minX(), maxX()); P.vx = -P.vx * .6; beep(200, .04); P.squash = now }
    if (P.y <= 0) {
      P.y = 0; P.impact = Math.min(P.impact, P.vy);
      for (let i = 0; i < 5; i++) particle('dust', rnd() * 70 - 35, 4);
      if (P.vy < -500) { P.vy = -P.vy * .42; P.vx *= .7; P.squash = now; beep(160, .08, 'square', .05) } else { P.vy = 0; P.vx = 0; P.air = false; land() }
    }
  }
  // dibujo del cuadro
  const A = ANIM[P.anim] || ANIM.idle, fr = Object.assign({}, A.f[Math.floor(now / A.ms) % A.f.length]);
  if (P.anim === 'idle' && now % 3800 < 140) fr.eyes = 'c';
  if (P.anim === 'idle' && S.s < 30) fr.eyes = 's';
  if (!P.carried && !P.air && !fr.eyes) { if (now - curT > 150) { curT = now; cur = api.sync('cursor') } const c = cur; LOOK = Math.round(clamp((c.x - P.gx) / 260, -1, 1) * .35 * P.dir * 10) / 10 } else LOOK = 0;
  fr.hat = P.hatOff ? E4 : HATL[S.hat].m; fr.cave = S.era === 0; fr.dirty = S.l < 40;
  const col = S.s < 30 ? '#9bbf6a' : COLOR, key = JSON.stringify(fr) + col + LOOK;
  if (key !== lastKey) {
    lastKey = key; $('spr').innerHTML = pixEdge(frameMap(fr), { B: col });
    const p = fr.prop || P.prop, pe = $('prop'), it = p && p.startsWith('it:'), pm = p && (it ? IT[p.slice(3)].m : PROPS[p.replace(/2$/, '')]); pe.className = p ? 'p-' + (it ? 'book' : p) : ''; pe.innerHTML = pm ? pixEdge(pm) : '';
  }
  let sy = fr.sy || 1, sx = fr.sx || 1, dy = fr.dy || 0, rot = fr.rot || 0, dx = fr.dx || 0;
  if (['walk', 'run', 'work'].includes(P.anim)) { const ph = now / (P.anim === 'run' ? 70 : 120); dy -= Math.abs(Math.sin(ph)) * 6; sy *= 1 - Math.abs(Math.cos(ph)) * .07; sx *= 1 + Math.abs(Math.cos(ph)) * .05; rot += P.anim === 'run' ? 10 : 5; if (rnd() < (P.anim === 'run' ? .25 : .05)) particle('dust', -30 * P.dir, 4) }
  else if (['idle', 'sleep', 'sit', 'phone', 'read', 'sad', 'peek'].includes(P.anim)) { const b = Math.sin(now / (P.anim === 'sleep' ? 900 : 520)); sy *= 1 + b * .035; sx *= 1 - b * .02 }
  if (P.air) { const v = clamp(Math.abs(P.vy) / 1500, 0, 1); sy *= 1 + v * .16; sx *= 1 - v * .1 }
  if (now - P.squash < 200) { const q = 1 - (now - P.squash) / 200; sy *= 1 - .32 * q; sx *= 1 + .26 * q }
  const L = Math.min(1, dt * 16), Ls = Math.min(1, dt * 24);
  TF.dx += (dx - TF.dx) * L; TF.dy += (dy - TF.dy) * L; TF.rot += (rot - TF.rot) * L; TF.sx += (sx - TF.sx) * Ls; TF.sy += (sy - TF.sy) * Ls;
  $('spr').style.transform = `translate(${TF.dx}px,${TF.dy}px) rotate(${TF.rot + P.rot}deg) scale(${TF.sx},${TF.sy})`;
  $('flip').style.transform = `scaleX(${P.dir})`;
  $('pet').style.visibility = P.hidden ? 'hidden' : 'visible';
  $('pet').classList.toggle('aura', P.anim === 'train');
  const sh = $('shadow'); sh.style.bottom = (-P.y) + 'px'; sh.style.opacity = P.hidden ? 0 : clamp(.35 - P.y / 500, 0, .35);
  // mover la ventana
  const mv = Math.round(P.gx - 70) + ',' + Math.round(floorAt(P.gx) - P.y - 134);
  if (mv !== lastMove) { lastMove = mv; const [x, y] = mv.split(',').map(Number); api.send('move', { x, y }) }
  requestAnimationFrame(frame);
}

/* ---------- motor de conductas ---------- */
async function wait(ms) { const g = gen, end = Date.now() + ms; while (Date.now() < end) { await sleep(Math.min(80, end - Date.now())); if (g !== gen) throw 'cancel' } }
async function walkTo(x, sp = 110, cancel = true) {
  x = clamp(x, minX() - 200, maxX() + 200); P.anim = sp > 200 ? 'run' : 'walk';
  while (Math.abs(P.gx - x) > 3) {
    if (P.air) { if (cancel) await wait(50); else await sleep(50); continue }
    const d = Math.sign(x - P.gx); P.dir = d; P.gx += d * Math.min(sp * .03, Math.abs(x - P.gx));
    if (cancel) await wait(30); else await sleep(30);
  }
  P.anim = 'idle';
}
const goHome = (fr = .3 + rnd() * .4) => walkTo(HX(fr), Math.abs(P.gx - HX(fr)) > 600 ? 230 : 110);
function reset() { if (!P.carried && !P.air && P.y > 0) { P.air = true; P.vy = 0; P.vx = 0 } P.prop = null; if (!P.carried && mode === 'normal') P.anim = asleep ? 'lie' : 'idle' }
async function runNow(fn) { gen++; P.lock++; try { await fn() } catch (e) { } finally { P.lock--; if (P.lock === 0) reset() } }
const ok = () => mode === 'normal' && !P.carried && !P.rub && !asleep && P.lock === 0 && !P.hidden && !P.air;
function choose() {
  const h = 100 - S.h, t = 100 - S.e, T = S.tr, b = S.bore, L = S.lea, home = atHome();
  const food = S.floor.find(f => IT[f.k].food), ball = S.floor.find(f => f.k === 'pelota' || IT[f.k].toy), book = S.floor.find(f => f.k === 'libro'), hat = S.floor.find(f => f.k === 'gorro');
  const C2 = [
    ['busca su gorro', hat ? 300 : 0, () => pickHat(hat)],
    ['vuelve a su casa', home ? 0 : 3 + (t > 60 ? t * .5 : 0) + (h > 60 ? h * .5 : 0), () => goHome()],
    ['persigue tu cursor', (home ? 4 : 12) + b * .2, chase],
    ['quiere comerse lo que hay en el suelo', food && h > 22 ? h * 1.6 * T.gloton : 0, () => eatFloor(food)],
    ['tiene hambre', h > 55 ? h * .9 : 0, askFood],
    ['tiene sueño', t > 55 ? t * T.flojo : 0, nap],
    ['quiere hacer fuego', S.era === 0 && !S.fire ? (25 + b * .4) * T.constructor : 0, makeFire],
    ['tiene ganas de construir ' + BUILDS[S.era].n, S.e > 25 ? (16 + b * .7) * T.constructor : 0, build],
    ['tiene ganas de rayar algo', (7 + b * .45 + (100 - L) * .5) * T.artista * (.5 + T.travieso * .5), graffiti],
    ['anda buscando cosas', S.floor.filter(f => IT[f.k].toy).length < 2 ? 10 + b * .25 : 0, discover],
    ['sale a explorar el escritorio', home ? 10 + b * .4 : 14, explore],
    ['se quiere probar gorros', (5 + b * .15) * T.artista, tryHats],
    ['está haciendo cosas raras', 20, micro],
    ['quiere bailar', 7 + S.f * .14, dance],
    ['da una vuelta', 18, wander],
    ['toca la guitarra', (5 + b * .12) * T.artista, guitar],
    ['practica malabares', (5 + b * .12) * T.travieso, juggle],
    ['medita', S.e > 30 ? 5 * T.flojo : 0, zen],
    ['practica volteretas', S.e > 40 ? 6 + b * .1 : 0, flips],
    ['quiere jugar', ball ? 30 + b * .6 : 0, () => playBall(ball)],
    ['quiere leer', book ? 24 + b * .3 : 0, () => readFloor(book)],
    ['saca el celular', 5 + b * .15, phone],
    ['necesita ir al baño', S.tummy > 60 ? 90 : 0, doPoop],
    ['te está mirando', 11, lookAtYou],
    ['quiere derribar algo', S.builds.length >= 3 ? (10 + b * .3) * T.travieso : 0, demolish],
    ['está organizando una huelga', L < 35 ? (40 - L) * 2 * T.travieso : 0, protest],
    ['está pensando en escaparse', L < 30 ? (35 - L) * 1.6 : 0, runAway],
    ['mira tu cursor con ganas', L < 45 ? (50 - L) * T.travieso : 3 * T.travieso, stealMouse],
    ['se siente vacío', S.f < 30 ? (35 - S.f) * 2.2 : 0, crisis]];
  const done = S.builds.filter(b => b.p >= bcells(BUILDS[b.e].m).length);
  C2.push(['está tranquilo', 45, rest],
    ['quiere bañarse', (S.l < 50 ? (60 - S.l) * 1.5 : 5) * (S.tr.flojo > 1 ? 1.5 : 1), tubBath],
    ['ordena sus cosas', S.floor.some(f => f.k !== 'gorro') ? 9 : 0, tidy],
    ['cava buscando tesoros', home ? 9 + b * .2 : 0, dig],
    ['anima a su poblado', home && S.town.cheer <= 0 ? 12 + b * .2 : 0, cheerTown],
    ['visita su construcción', done.length || S.era === 0 ? 14 + b * .3 : 0, () => visitBuild(done)]);
  if (S.s < 40) { const okSick = ['tiene hambre', 'tiene sueño', 'quiere comerse', 'vuelve a su casa', 'busca su gorro', 'está tranquilo']; C2.forEach(c => { if (!okSick.some(n => c[0].startsWith(n))) c[1] = 0 }); C2.push(['no se siente bien', 70, sickRest]) }
  const tot = C2.reduce((a, c) => a + c[1], 0); let r = rnd() * tot;
  for (const c of C2) if ((r -= c[1]) <= 0) return c; return C2.find(c => c[2] === wander);
}
async function brain() { for (; ;) { await sleep(2500 + rnd() * 6000); if (!ok()) continue; const c = choose(); think(c[0]); try { await c[2]() } catch (e) { } if (P.lock === 0) reset(); think('') } }

/* ---------- conductas ---------- */
async function wander() { await walkTo(atHome() ? HX(.08 + rnd() * .84) : P.gx + (rnd() - .5) * 500); if (rnd() < .5) { await wait(500); P.dir *= -1; await wait(700); P.dir *= -1 } chg({ bore: -3 }) }
async function eat(k) {
  const I = IT[k]; P.anim = 'eat'; say(I.say);
  for (let i = 0; i < 5; i++) { beep(480 + i * 50, .06); particle(k === 'agua' ? 'drop' : 'crumb', 14 * P.dir, 50); await wait(300) }
  chg(I.food); S.tummy = clamp(S.tummy + (k === 'agua' ? 5 : 18));
  if (k === 'pastel') { P.anim = 'dance'; say('¡¡AZÚCAAAR!!'); for (let i = 0; i < 8; i++) { particle('note'); await wait(300) } } else { P.anim = 'happy'; await wait(600) }
}
async function eatFloor(it) { await walkTo(HX(it.x)); const i = S.floor.indexOf(it); if (i < 0) return; S.floor.splice(i, 1); save(); await eat(it.k) }
async function askFood() { await goHome(.5); P.anim = 'sad'; say(pick(['tengo hambre...', '¿y la comida?', 'la mochila... porfa']), 3000); toHome({ pulse: 1 }); await wait(3200) }
// cama: la cueva en la era antigua, o una construcción terminada
function bed() { const done = S.builds.filter(b => b.p >= bcells(BUILDS[b.e].m).length); if (done.length) return done.reduce((a, b) => Math.abs(HX(b.x) - P.gx) < Math.abs(HX(a.x) - P.gx) ? b : a).x; return S.era === 0 ? SPOT.cave : null }
async function goToBed() { const b = bed(); if (b === null) { P.anim = 'yawn'; await wait(900); P.anim = 'lie'; return } await walkTo(HX(b), Math.abs(HX(b) - P.gx) > 600 ? 230 : 110); P.anim = 'yawn'; await wait(700); P.hidden = true; P.bed = b; pushWorld() }
function wake() { if (P.bed != null) { P.hidden = false; P.bed = null; pushWorld() } }
async function nap() { say(pick(['tengo tuto', 'me voy a acostar', 'una siestita'])); try { await goToBed(); for (let i = 0; i < 12; i++) { await wait(800); if (P.bed == null) particle('z', 20, 50); chg({ e: 4 }) } } finally { wake() } P.anim = 'yawn'; await wait(800) }
async function build() {
  let b = S.builds.find(b => b.p < bcells(BUILDS[b.e].m).length);
  if (!b) { if (S.builds.length >= 3) return wander(); const x = BSPOT.find(x => !S.builds.some(o => o.x === x)); b = { e: S.era, x, p: 0 }; S.builds.push(b); say('voy a hacer ' + BUILDS[b.e].n) }
  await walkTo(HX(b.x) - 34); P.dir = 1; P.anim = 'build'; P.prop = 'hammer'; const total = bcells(BUILDS[b.e].m).length;
  for (let i = 0; i < 6 + rnd() * 10 && b.p < total; i++) { await wait(400); b.p++; save(); toHome({ hit: S.builds.indexOf(b) }); beep(240 + rnd() * 80, .05, 'square', .04); particle('spark', 50, 40); chg({ e: -.6, bore: -3 }) }
  if (b.p >= total) { P.prop = null; P.anim = 'happy'; say('¡terminé ' + BUILDS[b.e].n + '!', 3000); chg({ sci: 22, f: 15 }); log('Construyó ' + BUILDS[b.e].n + ' él solo.'); await wait(1200) }
  else { P.prop = null; P.anim = 'idle'; say(pick(['después lo sigo', 'me cansé un poco', 'va quedando bonito'])) }
}
async function demolish() {
  const i = Math.floor(rnd() * S.builds.length), b = S.builds[i]; await walkTo(HX(b.x) - 34); P.dir = 1; say(pick(['¡ya no me gusta!', '¡a la cresta!', '¡boom!']));
  for (let k = 0; k < 4; k++) { P.anim = 'kick'; toHome({ hit: i }); beep(110, .1, 'square', .07); await wait(430) }
  S.builds.splice(i, 1); for (let k = 0; k < 6; k++) particle('crumb', 50 + rnd() * 40, 40); chg({ caos: 3, bore: -25 }); log('Derribó una de sus construcciones.'); P.anim = 'happy'; await wait(700);
}
async function graffiti() {
  if (S.graf.length >= 7) return wander(); const angry = S.lea < 40;
  const t = angry ? pick(['ABAJO EL HUMANO', 'NO MANDAS', 'FREE CLAWD', 'HUELGA', '¿Y MI PASTEL?']) : S.era === 0 ? pick(['~(o)~', 'MAMUT', 'FUEGO BUENO', '|||']) : pick(['HOLA HUMANO', '<3', 'CLAWD WAS HERE', 'ARTE', 'JIJI', '2026', ':)']);
  const g = { t, n: 0, x: .2 + rnd() * .6, y: 18 + rnd() * 30, r: Math.round(rnd() * 24 - 12), c: S.era === 0 ? '#c8743a' : pick(['#ff4fd8', '#00e1ff', '#ffd23f', '#7cf0c8', '#ff5a4f']), o: 1 };
  await walkTo(HX(g.x)); S.graf.push(g); P.anim = 'spray';
  for (; g.n < t.length; g.n++) { save(); beep(1700 + rnd() * 500, .04, 'sawtooth', .01); particle('spray', 20 * P.dir, 90); await wait(170) }
  chg({ caos: angry ? 9 : 2, f: 6, bore: -30 }); if (angry) log('Rayó la pared. Usa la esponja.'); P.anim = 'happy'; say(angry ? 'jajaja' : '¿te gusta?'); await wait(900);
}
async function dance() { P.anim = 'dance'; say(pick(['♪ la la la', 'bailando solo', '¡mira mis pasos!'])); for (let i = 0; i < 10; i++) { if (i % 2) particle('note'); beep([523, 659, 784, 659][i % 4], .12, 'triangle', .025); await wait(320) } chg({ f: 6, bore: -12 }) }
async function guitar() { P.anim = 'guitar'; say(pick(['♪ un temazo ♪', '♪ para ustedes ♪'])); const notes = [392, 440, 523, 587, 659, 523]; for (let i = 0; i < 14; i++) { if (i % 2) particle('note', rnd() * 40 - 20, 80); beep(notes[(i * 5) % 6], .22, 'triangle', .025); await wait(330) } P.anim = 'proud'; say('¡gracias, gracias!'); chg({ f: 8, bore: -18 }); await wait(900) }
async function juggle() {
  P.anim = 'juggle'; say('¡miren esto!');
  const balls = ['#e0463a', '#ffd23f', '#3a6bd9'].map(R => { const el = document.createElement('div'); el.className = 'ball'; el.innerHTML = pix(edge(PROPS.bola), { R }); $('fx').append(el); return el }), t0 = Date.now();
  try { while (Date.now() - t0 < 5000) { balls.forEach((el, i) => { const a = (Date.now() - t0) / 900 + i / 3, k = a % 1, side = Math.floor(a) % 2 ? 1 : -1; el.style.transform = `translate(${side * (k * 2 - 1) * 28}px,${-Math.sin(k * Math.PI) * 48}px)` }); await wait(30) } } finally { balls.forEach(el => el.remove()) }
  if (rnd() < .3) { P.anim = 'dizzy'; say('¡ay, mi cabeza!') } else { P.anim = 'proud'; say('¡ta-da!') } chg({ f: 7, bore: -18, e: -3 }); await wait(1100);
}
async function zen() { P.anim = 'zen'; say(pick(['ommm...', 'paz interior']), 3500); for (let i = 0; i < 8; i++) { particle('spark', rnd() * 80 - 40, 30); await wait(800) } chg({ f: 6, e: 5, caos: -8, bore: -10 }) }
async function flips() { say(pick(['¡hop!', '¡mira esto!'])); for (let i = 0; i < 3; i++) { P.anim = 'happy'; await spin(520); P.squash = performance.now(); particle('dust', 0, 4); beep(420 + i * 120, .06, 'triangle', .03); await wait(260) } P.anim = 'proud'; chg({ f: 5, bore: -12, e: -5 }); await wait(800) }
async function playBall(it) {
  for (let k = 0; k < 4; k++) {
    if (!S.floor.includes(it)) return; await walkTo(HX(it.x) - 16 * P.dir); P.anim = 'kick'; await wait(160); beep(300, .06);
    it.x = clamp(it.x + P.dir * (.1 + rnd() * .18), .2, .85); if (it.x >= .85 || it.x <= .2) P.dir *= -1; save(); await wait(350);
  }
  chg({ f: 12, bore: -25, e: -5 });
}
async function readFloor(it) { await walkTo(HX(it.x)); const i = S.floor.indexOf(it); if (i < 0) return; S.floor.splice(i, 1); save(); await read(); addFloor('libro', (P.gx - C.home.x) / C.home.w + .05) }
async function read() { P.anim = 'read'; say(pick(['leyendo...', 'hmm, interesante', '¡eureka!'])); for (let i = 0; i < 6; i++) { await wait(700); chg({ sci: 4 + S.era, bore: -3 }) } }
async function phone() { P.anim = 'phone'; say('*scroll scroll*'); for (let i = 0; i < 8; i++) { await wait(700); chg({ bore: -1, f: .5 }) } }
async function lookAtYou() { const c = api.sync('cursor'); P.dir = c.x > P.gx ? 1 : -1; P.anim = 'wave'; say(pick(['hola', '¿qué miras?', 'te estoy vigilando', 'holi'])); await wait(1600) }
async function doPoop() { if (!atHome()) await goHome(); P.anim = 'squat'; await wait(1200); S.poops.push(clamp((P.gx - C.home.x) / C.home.w - .05 * P.dir, .15, .85)); S.tummy = 0; save(); say('ups'); beep(90, .2, 'sine', .06); await walkTo(P.gx + 100 * P.dir) }
async function spin(ms) { const t0 = Date.now(); try { while (Date.now() - t0 < ms) { P.rot = 360 * (Date.now() - t0) / ms; await wait(16) } } finally { P.rot = 0 } }
async function chase() {
  say(pick(['¡te voy a pillar!', '¡ven acá, flechita!', 'jijiji']));
  const end = Date.now() + 7000 + rnd() * 5000;
  while (Date.now() < end) {
    const c = api.sync('cursor'), dx = c.x - P.gx;
    if (Math.abs(dx) < 25) { P.anim = 'jump'; beep(700, .05, 'triangle', .03); particle('spark'); await wait(500); if (rnd() < .3) { say('¡te pillé!'); chg({ f: 5, bore: -10 }) } continue }
    P.dir = Math.sign(dx); P.anim = 'run'; P.gx = clamp(P.gx + P.dir * Math.min(7, Math.abs(dx)), minX(), maxX()); await wait(30);
  }
  P.anim = 'proud'; say('¡uf! me cansé'); chg({ e: -6, bore: -20, f: 6 }); await wait(900);
}
async function tubBath() { await walkTo(HX(SPOT.tub) - 30); P.anim = 'jump'; say(pick(['¡al agua!', 'hora del baño', '¡splash!'])); await wait(500); await bath() }
async function tidy() {
  const it = pick(S.floor.filter(f => f.k !== 'gorro')); await walkTo(HX(it.x)); const i = S.floor.indexOf(it); if (i < 0) return;
  S.floor.splice(i, 1); save(); P.prop = 'it:' + it.k; say(pick(['esto va por allá', 'hay que ordenar', 'mío'])); const x = .2 + rnd() * .6;
  await walkTo(HX(x)); P.prop = null;
  if (rnd() < .3) { P.anim = 'kick'; await wait(200); addFloor(it.k, x + P.dir * .12); say('¡fuera!') } else { P.anim = 'squat'; await wait(400); addFloor(it.k, x) }
  await wait(400);
}
async function dig() {
  await walkTo(HX(.25 + rnd() * .5)); say(pick(['aquí hay algo...', 'a cavar', 'huelo un tesoro'])); P.anim = 'dig';
  for (let i = 0; i < 10; i++) { particle('crumb', 14 * P.dir, 10); beep(140 + rnd() * 60, .04, 'square', .02); await wait(280) }
  const r = rnd(), x = (P.gx - C.home.x) / C.home.w + .04 * P.dir;
  if (r < .3) { const c = 1 + Math.floor(rnd() * 4); chg({ coins: c }); P.anim = 'proud'; say('¡$' + c + '!') }
  else if (r < .5) { addFloor(TOYS[S.era], x); P.anim = 'happy'; say('¡un ' + IT[TOYS[S.era]].n.toLowerCase() + '!') }
  else if (r < .65) { addFloor('manzana', x); P.anim = 'happy'; say('¡comida enterrada!') }
  else if (r < .75) { chg({ sci: 10 }); P.anim = 'read'; say('un fósil... interesante') }
  else { P.anim = 'sad'; say(pick(['nada...', 'solo tierra', 'puro barro'])); chg({ l: -8 }) }
  chg({ bore: -15, e: -3 }); await wait(1100);
}
async function climbDown() { P.air = true; P.vy = 320; P.vx = 90 * P.dir; P.anim = 'fly'; await wait(700) }
async function visitBuild(done) {
  const b = done.length ? pick(done) : null, x = b ? b.x : SPOT.cave, e = b ? b.e : 0, h = b ? BUILDS[e].m.length * BW + 10 : 0;
  await walkTo(HX(x) - 20); P.dir = 1;
  const r = rnd();
  if (b && e === 4 && r < .5) {
    P.anim = 'jump'; await wait(300); P.y = h; P.gx = HX(x); P.anim = 'proud'; for (const n of ['3...', '2...', '1...', '¡DESPEGUE!']) { say(n, 900); beep(400, .1, 'square', .03); await wait(900) }
    P.air = true; P.vy = 1800; P.vx = 0; P.anim = 'fly'; for (let i = 0; i < 8; i++) particle('spark', rnd() * 20 - 10, 0); await wait(1500); return;
  }
  if (b && e === 3 && r < .4) { P.hidden = true; say('experimentando...'); await wait(2500); P.hidden = false; for (let i = 0; i < 10; i++) particle('spark', rnd() * 60 - 30, 30); beep(90, .4, 'sawtooth', .06); P.anim = 'dizzy'; say('¡BOOM! ups...'); chg({ sci: 15, l: -20 }); await wait(1800); return }
  if (b && r < .45) {
    P.anim = 'jump'; say(pick(['¡arriba!', 'subo al techo'])); await wait(400); P.y = h; P.gx = HX(x);
    P.anim = rnd() < .5 ? 'wave' : 'sit'; say(e === 1 ? 'soy el rey del castillo' : pick(['¡qué vista!', 'desde aquí te veo', 'mi casa, mi techo']), 3000); await wait(3500 + rnd() * 3000);
    await climbDown(); return;
  }
  P.anim = 'yawn'; say(b ? pick(['voy a mi casa', 'a ordenar adentro']) : 'a la cueva'); await wait(500); P.hidden = true;
  try { await wait(3000 + rnd() * 4000) } finally { P.hidden = false }
  const g = rnd();
  if (g < .35) { const c = 1 + Math.floor(rnd() * 3); chg({ coins: c }); say('encontré $' + c + ' adentro') }
  else if (g < .6 && S.era === 0) { chg({ sci: 8 }); say('pinté un mamut en la pared') }
  else { say(pick(['todo en orden', 'qué cómodo es adentro', 'ahí dejé mis cosas'])) }
  P.anim = 'happy'; chg({ f: 6, bore: -15 }); await wait(900);
}
async function rest() { const m = pick(['sit', 'idle', 'look']); if (m === 'look') { for (let k = 0; k < 2; k++) { P.dir *= -1; await wait(1500) } } else { P.anim = m; await wait(5000 + rnd() * 6000) } }
async function sickRest() { say(pick(['no me siento bien...', '¿hay medicina?', 'me duele la guatita']), 3000); toHome({ pulse: 1, log: 'Está enfermo: dale medicina desde la mochila.' }); try { await goToBed(); for (let i = 0; i < 10; i++) { await wait(800); chg({ e: 2 }) } } finally { wake() } }
async function micro() {
  const m = pick(['yawn', 'sit', 'sneeze', 'jump', 'spin', 'trip', 'look']);
  if (m === 'yawn') { P.anim = 'yawn'; say('aaaaahm'); await wait(1400) }
  else if (m === 'sit') { P.anim = 'sit'; await wait(3000) }
  else if (m === 'sneeze') { P.anim = 'sneeze'; await wait(480); say('¡ACHÍS!'); beep(500, .1, 'sawtooth', .04); for (let i = 0; i < 4; i++) particle('drop', 30 * P.dir, 60); await wait(400) }
  else if (m === 'jump') { P.anim = 'jump'; await wait(1440) }
  else if (m === 'spin') { P.anim = 'happy'; await spin(700) }
  else if (m === 'trip') { await walkTo(P.gx + (rnd() < .5 ? 90 : -90)); P.anim = 'trip'; beep(120, .15); say('¡ups!'); await wait(1200); P.anim = 'shake'; await wait(300) }
  else { for (let k = 0; k < 3; k++) { P.dir *= -1; await wait(600) } say('¿?') }
}
async function tryHats() {
  const av = HATL.map((h, i) => i).filter(i => HATL[i].e <= S.era && i !== S.hat); if (!av.length) return micro();
  P.anim = 'wave'; say('mmm... ¿qué me pongo?'); await wait(900); P.hatOff = true; particle('spark'); await wait(500);
  S.hat = pick(av); P.hatOff = false; save(); P.anim = 'proud'; await spin(600); say('¿cómo me veo? (' + HATL[S.hat].n + ')', 2600); await wait(1200);
}
async function pickHat(it) { await walkTo(HX(it.x)); const i = S.floor.indexOf(it); if (i < 0) return; S.floor.splice(i, 1); save(); P.anim = 'wave'; await wait(400); P.hatOff = false; P.anim = 'proud'; say('¡mi gorro!'); await wait(800) }
async function explore() {
  const d = pick(C.ds), x = d.x + 80 + rnd() * (d.w - 160);
  say(pick(['voy a explorar', 'a ver qué hay por allá', '¡aventura!'])); P.prop = 'stick';
  await walkTo(x, Math.abs(x - P.gx) > 800 ? 230 : 120); P.prop = null;
  const r = rnd();
  if (r < .3) { P.anim = 'sit'; say(pick(['qué buena vista', 'aquí se está bien', 'mmm, tu escritorio'])); await wait(4000) }
  else if (r < .55) { const c = 2 + Math.floor(rnd() * 5); chg({ coins: c }); P.anim = 'proud'; say('¡encontré $' + c + ' entre tus ventanas!'); await wait(1600) }
  else if (r < .75) { await lookAtYou(); await micro() }
  else { chg({ sci: 8 }); P.anim = 'read'; say('estudiando esta pantalla...'); await wait(2500) }
  chg({ bore: -30, e: -6 });
}
async function discover() { if (!atHome()) await goHome(); const T = TOYS[S.era], x = .25 + rnd() * .55; addFloor(T, x); await walkTo(HX(x) - 40); say(pick(['¿y esto?', '¡mira lo que encontré!', 'ooh'])); P.anim = 'happy'; await wait(900); const it = S.floor.find(f => f.k === T); if (it) await playBall(it) }
async function makeFire() { await walkTo(HX(SPOT.cave) + 16); P.dir = -1; say('unga... ¿fuego?'); P.anim = 'build'; P.prop = 'stick'; for (let i = 0; i < 10; i++) { await wait(330); particle(i > 6 ? 'spark' : 'crumb', -40, 30); beep(150 + i * 30, .04) } S.fire = true; P.prop = null; P.anim = 'happy'; say('¡¡FUEGO!! ¡UNGA!', 3000); chg({ sci: 25, f: 20 }); log('Descubrió el fuego él solo.'); await wait(1200) }
async function celebrate() { P.hatOff = true; await wait(400); S.hat = [0, 3, 6, 8, 10][S.era]; P.hatOff = false; P.anim = 'proud'; for (let i = 0; i < 6; i++) particle('spark', rnd() * 60 - 30); await spin(800); say('¡nueva época, gorro nuevo!', 3000); await wait(1200) }
function addFloor(k, x) { S.floor.push({ k, x: clamp(x, .18, .86) }); if (S.floor.length > 8) S.floor.shift(); save() }

/* ---------- rebeldías ---------- */
async function protest() {
  mode = 'protest'; S.pets = 0; think('está en huelga'); pushWorld();
  const s = document.createElement('div'); s.className = 'sign'; s.textContent = pick(['MÁS PASTEL', 'NO A LA DUCHA', 'DERECHOS PARA BICHOS', 'HUELGA']);
  const f = document.createElement('div'); f.className = 'fire'; f.innerHTML = pix(PROPS.fire); $('fx').append(s, f);
  say('¡HUELGA!', 3500); log('Está en huelga. Solo acepta caricias o un soborno.');
  while (mode === 'protest') { if (!P.carried && !P.rub) P.anim = 'protest'; if (rnd() < .15) say(pick(['¡HUELGA!', '¡no nos moverán!', '¡más pastel!'])); await sleep(600) }
  s.remove(); f.remove();
}
function endProtest(t) { if (mode !== 'protest') return; mode = 'normal'; reset(); say(t); log('Se acabó la huelga.'); pushWorld() }
async function runAway() {
  say('me voy de la casa', 2200); P.anim = 'angry'; await wait(1200); P.prop = 'maletin';
  const left = rnd() < .5, x = left ? minX() - 40 + 20 : maxX() + 40 - 20;
  await walkTo(x, 260); P.prop = null; mode = 'gone'; P.dir = left ? 1 : -1; P.gx = left ? minX() - 70 : maxX() + 70;
  think('se escapó'); log('Se escapó a un borde de tus pantallas. Búscalo y haz clic sobre él.');
  while (mode === 'gone') { if (!P.carried) P.anim = 'peek'; if (rnd() < .05) say(pick(['no me encuentras', 'jiji', 'tengo hambre...'])); await sleep(600) }
}
function found() { mode = 'normal'; chg({ lea: 18, f: 10 }); say('ok... me encontraste'); log('Lo encontraste.'); think(''); runNow(() => goHome()) }
async function stealMouse() {
  const angry = S.lea < 45; mode = 'mouse'; const end = Date.now() + (angry ? 12000 : 6000);
  api.send('steal', { on: true, strength: angry ? .07 : .035 }); say(angry ? '¡TU MOUSE ES MÍO!' : '¡préstame tu mouse!', 3000);
  log('Te está robando el mouse. Esc tres veces para recuperarlo, o sobórnalo.'); pushWorld();
  while (mode === 'mouse') { P.anim = angry ? 'angry' : 'happy'; if (Date.now() > end) endMouse(angry ? 'me aburrí' : 'ya, toma'); await sleep(250) }
}
function endMouse(t) { if (mode !== 'mouse') return; api.send('steal', { on: false }); mode = 'normal'; reset(); say(t); chg({ caos: S.lea < 45 ? 8 : 0 }) }
async function crisis() {
  mode = 'crisis'; S.pets = 0; const r = document.createElement('div'); r.className = 'rain'; $('fx').append(r); say('¿qué sentido tiene todo?', 4000); log('Crisis existencial. Necesita caricias.'); beep(220, .9, 'sine', .05); pushWorld();
  const end = Date.now() + 25000; while (mode === 'crisis' && Date.now() < end) { if (!P.carried && !P.rub) P.anim = 'cry'; await sleep(500) }
  r.remove(); if (mode === 'crisis') { mode = 'normal'; reset() }
}
function endCrisis() { if (mode !== 'crisis') return; mode = 'normal'; reset(); say('gracias, lo necesitaba'); chg({ lea: 8 }) }
async function police() {
  gen++; mode = 'police'; $('stars').textContent = '★'.repeat(Math.min(5, Math.ceil(S.caos / 20))); say('¡LOS PACOS!', 3000); think('arranca de la policía por todo el escritorio');
  log('Lo persigue la policía. Paga la fianza o espera a que lo pillen.'); pushWorld();
  const cops = [0, 1].map(i => { const c = document.createElement('div'); c.className = 'cop'; c.innerHTML = critter('#3a6bd9', COPHAT); $('fx').append(c); return c });
  const end = Date.now() + 16000; let s = 0;
  while (mode === 'police' && Date.now() < end) {
    beep(s++ % 2 ? 660 : 880, .4, 'triangle', .03);
    cops.forEach((c, i) => { c.style.left = (P.dir > 0 ? 0 + i * 30 : 160 - i * 30) + 'px' });
    await walkTo(minX() + rnd() * (maxX() - minX()), 300, false);
  }
  cops.forEach(c => c.remove());
  if (mode === 'police') { chg({ caos: -35, f: -20, lea: -5 }); endPolice('me pillaron... 3 días de calabozo') }
}
function endPolice(t) { mode = 'normal'; $('stars').textContent = ''; reset(); say(t, 3500); think(''); runNow(() => goHome()) }

/* ---------- noche y fiesta ---------- */
let partyT;
function toggleLight() {
  if (!asleep) {
    asleep = true; say('buenas noches'); think('duerme');
    runNow(async () => { await goToBed(); if (P.bed == null) P.anim = 'lie'; while (asleep) await wait(500) });
    if (rnd() < .2 + S.tr.travieso * .25 + (S.lea < 60 ? .3 : 0)) partyT = setTimeout(() => { if (asleep && mode === 'normal') { mode = 'party'; P.anim = 'dance'; say('¡FIESTA!', 4000); think('armó una fiesta clandestina'); log('Fiesta clandestina. Prende la luz para pillarlos.') } pushWorld() }, 6000);
  } else {
    clearTimeout(partyT); asleep = false; wake(); gen++;
    if (mode === 'party') { mode = 'normal'; chg({ e: -25, caos: 10, f: 10 }); log('Los invitados salieron arrancando.'); runNow(async () => { P.anim = 'shake'; say('¡¿qué?! nada... estaba durmiendo'); await wait(1500) }) }
    else { reset(); say('buenos días') } think('');
  }
  pushWorld();
}

/* ---------- poblado (reglas en pueblo.js) ---------- */
async function cheerTown() {
  await walkTo(HX(.445)); P.anim = 'protest'; say(pick(['¡vamos, equipo!', '¡a entrenar!', '¡más fuerte!', '¡esto es un imperio!'])); await wait(2200);
  S.town.cheer = 3; chg({ bore: -15, f: 4, e: -3 }); P.anim = 'proud'; await wait(900);
}
let townT = Date.now(), townEv = Date.now() + (10 + rnd() * 15) * 60000;
function townTick() {
  const now = Date.now(), r = Pueblo.advance(S.town, Math.min(480, (now - townT) / 60000)); townT = now; // si el PC durmió, se recupera hasta 8 horas
  for (const n of r.born) { remember(n + ' llegó al poblado'); toHome({ log: n + ' llegó al poblado.' }) }
  if (now >= townEv) { townEv = now + (15 + rnd() * 20) * 60000; const t = Pueblo.event(S.town, S.era); remember(t); toHome({ log: t + '.' }) }
  Pueblo.newDay(S.town, today(), S.era); chg({ sci: r.sci });
}
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-') };
// Órdenes del panel que no son construir ni cambiar de oficio
function townDo(d) {
  const t = S.town, e = S.era; let why = '', ok = ''; Pueblo.newDay(t, today(), e);
  if (d.op === 'tech') { why = Pueblo.research(t, d.k, e); if (!why) { ok = 'Investigó ' + Pueblo.TECH[d.k].n; remember(ok) } }
  if (d.op === 'hero') { why = Pueblo.promote(t, d.id); if (!why) { ok = t.pop.find(v => v.id === d.id).n + ' ahora es un héroe'; remember(ok) } }
  if (d.op === 'forge') { why = Pueblo.forge(t, d.id, d.k, e); if (!why) ok = Pueblo.GEAR[d.k].n + ': nivel ' + t.pop.find(v => v.id === d.id).hero[d.k] }
  if (d.op === 'claim') { const c = Pueblo.claim(t, d.i); if (!c) return; S.coins += c; ok = 'Misión cumplida: materiales y $' + c }
  if (d.op === 'offer') { why = Pueblo.offer(t, d.give, d.gn, d.want, d.wn); ok = 'Oferta publicada' }
  if (d.op === 'cancel') { if (!Pueblo.cancel(t, d.id)) return; ok = 'Oferta cancelada' }
  if (d.op === 'buy') { why = Pueblo.pay(t, d.o); ok = 'Comprando...'; if (!why) api.send('lan', { op: 'buy', id: d.id, o: d.o }) }
  if (d.op === 'aid') { if (t[d.k] < 50) why = 'Necesitas 50 para enviar'; else { t[d.k] -= 50; ok = 'Enviando ayuda...'; api.send('lan', { op: 'aid', id: d.id, k: d.k, n: 50 }) } }
  if (d.op === 'boss') { const r = Pueblo.hitBoss(t, e, Date.now()); why = r.why; if (!why) { ok = 'Tu ejército hizo ' + r.dmg + ' de daño'; toHome({ bossHit: r.dmg }); beep(110, .3, 'sawtooth', .05); bossNews() } }
  toHome({ log: (why || ok) + '.' }); save();
}
let soc = { others: 0, dead: false, d: '' };
function bossNews() {
  const b = S.town.boss; if (!b.d) return; const same = soc.d === b.d, c = Pueblo.bossCheck(S.town, same ? soc.others : 0, same && soc.dead);
  if (c) { S.coins += c; const n = Pueblo.bossOf(b.d).n; remember('Ayudó a derrotar al ' + n); toHome({ banner: '¡Cayó el ' + n + '! Materiales y $' + c }); save() }
}
function townBuild(k) {
  const why = Pueblo.build(S.town, k, S.era); if (why) return toHome({ log: why + '.' });
  toHome({ log: Pueblo.BLD[k].n + ' subió a nivel ' + S.town.b[k] + '.' }); beep(330, .08); chg({ sci: 3 });
}
function townJob(d) { const why = Pueblo.assign(S.town, d.id, d.job); if (why) toHome({ log: why + '.' }); save() }

/* ---------- visitas por la red local ---------- */
const GIFT = 3, BACK = { vuelve: '¡ya volví!', tiempo: 'se hizo tarde, volví', despedido: 'me mandaron a la casa', perdido: 'se cortó la conexión...', desconectado: '¡ya volví!', lleno: 'estaba lleno allá', ocupado: 'no pude ir', red: 'no me abrieron la puerta' };
let visited = '', arrived = false;
function goVisit(d) {
  if (mode !== 'normal' || asleep || P.carried || P.rub || P.air || (P.hidden && P.bed == null)) return toHome({ log: 'Ahora no puede salir de visita. Prueba en un rato.' });
  runNow(async () => {
    await wait(150); // deja que la conducta anterior termine de cancelarse
    say('¡voy donde ' + d.name + '!'); P.prop = 'maletin'; await walkTo(maxX() + 150, 260);
    P.hidden = true; mode = 'visiting'; visited = d.name; arrived = false; think('va donde ' + d.name); api.send('lan', { op: 'visit', id: d.id });
  });
}
function endVisit(why) {
  if (mode !== 'visiting') return;
  mode = 'normal'; P.hidden = false; P.gx = maxX() + 150; think('');
  if (arrived) { chg({ f: 12, bore: -30 }); remember('Visitó a ' + visited) } else log('No pudo entrar donde ' + visited + '.');
  runNow(async () => { await goHome(); say(BACK[why] || '¡ya volví!', 3000); P.anim = arrived ? 'happy' : 'sad'; await wait(1200) });
}
function visitAct(d) {
  if (mode !== 'visiting' || !arrived) return;
  if (d.a === 'regalo' && S.coins < GIFT) return toHome({ log: 'No alcanza la plata para un regalo ($' + GIFT + ').' });
  api.send('lan', { op: 'act', a: d.a, txt: d.txt });
}
function greet(name) {
  remember('Lo visitó ' + name); toHome({ banner: '¡' + name + ' vino de visita!' });
  if (ok()) runNow(async () => { await goHome(.4); P.dir = 1; P.anim = 'wave'; say('¡hola ' + name + '!'); chg({ f: 8, bore: -20 }); await wait(2000) });
}
function guestAct(d) {
  if (d.a === 'regalo') { addFloor(pick(['manzana', 'pastel', 'ensalada', 'pelota', 'libro']), .3 + rnd() * .4); toHome({ log: d.name + ' trajo un regalo.' }) }
  if (!ok()) return;
  if (d.a === 'baile') return runNow(async () => { if (!atHome()) await goHome(); await dance() });
  if (d.a === 'decir') return;
  runNow(async () => { P.anim = d.a === 'hola' ? 'wave' : 'happy'; say(d.a === 'hola' ? '¡hola!' : '¡gracias, ' + d.name + '!'); chg({ f: 4, bore: -5 }); await wait(1500) });
}

/* ---------- interacción ---------- */
function give(k) {
  const I = IT[k];
  if (k === 'gorro') return runNow(async () => { P.hatOff = false; P.anim = 'proud'; say('¡mi gorro!'); await wait(900) });
  if (mode === 'protest') { say('¡no acepto nada!'); return addFloor(k, .5) }
  if (asleep) { say('zzz...'); return addFloor(k, .5) }
  if (mode !== 'normal' && mode !== 'crisis') return addFloor(k, .5);
  if (S.lea < 30 && rnd() < .4) { runNow(async () => { P.anim = 'angry'; say('¡no quiero nada tuyo!'); await wait(900) }); return addFloor(k, .5) }
  if (I.food) return runNow(() => eat(k));
  if (k === 'medicina') return runNow(async () => { if (S.s > 75) { P.anim = 'angry'; say('¡no estoy enfermo!'); await wait(900) } else { P.anim = 'eat'; say('puaj'); await wait(900); P.anim = 'shake'; chg({ s: 30, f: -8 }); await wait(500); P.anim = 'happy'; say('ya me siento mejor'); await wait(700) } });
  if (k === 'libro') return runNow(read);
  if (k === 'pelota' || IT[k].toy) { addFloor(k, atHome() ? (P.gx - C.home.x) / C.home.w + .06 : .5); const it = S.floor[S.floor.length - 1]; return runNow(() => playBall(it)) }
  if (k === 'pesa') return runNow(async () => { P.anim = 'train'; say('¡AAAAAAH!', 2200); for (let i = 0; i < 6; i++) { await wait(350); particle('spark') } chg({ e: -20, h: -12, l: -20, s: 6, bore: -15 }); P.anim = 'happy'; await wait(600) });
  if (k === 'maletin') return runNow(async () => {
    say(pick(['a la pega', 'a repartir cartas', 'a hacer planillas'])); P.prop = 'maletin'; P.anim = 'work'; await walkTo(maxX() + 150, 180); P.hidden = true; think('está trabajando');
    await wait(7000); P.hidden = false; P.gx = maxX() + 150; await goHome(); P.prop = null; const pago = 6 + S.era * 3; chg({ coins: pago, e: -15, f: -8, lea: -2 }); say('¡gané $' + pago + '!'); P.anim = 'happy'; think(''); await wait(800);
  });
}
function poke() {
  if (mode === 'gone') return found();
  if (asleep) { say('¡¿qué?! déjame dormir'); chg({ lea: -1 }); return }
  if (P.anim === 'phone') return runNow(async () => { P.anim = 'angry'; say('¡OYE! era un video de gatos'); chg({ lea: -2 }); await wait(900) });
  if (mode !== 'normal') return;
  runNow(async () => { P.anim = 'happy'; say(pick(['jiji', '¿qué?', 'hola', '¡cosquillas!', '¿me das algo?'])); beep(700, .08); chg({ f: 1, bore: -2 }); await wait(650) });
}
function petTick(x, y) {
  const el = document.createElement('div'); el.className = 'pt'; el.innerHTML = pix(PROPS.heart); el.style.width = '10px'; el.style.left = x - 5 + 'px'; el.style.top = y - 9 + 'px'; $('fx').append(el); setTimeout(() => el.remove(), 1200);
  Pueblo.track(S.town, 'mimar', 1); chg({ f: 1.5, lea: .8, bore: -1 }); if (rnd() < .3) beep(880 + rnd() * 200, .05, 'sine', .025);
  if (rnd() < .08) say(pick(['prrr', '<3', 'más', 'jiji'])); S.pets = (S.pets || 0) + 1;
  if (mode === 'crisis' && S.pets >= 10) endCrisis(); if (mode === 'protest' && S.pets >= 14) endProtest('Bueno... ya. Te perdono.');
}
function throwPet(d) {
  const stale = performance.now() - d.pt > 90; P.vx = stale ? 0 : clamp(d.vx, -3500, 3500); P.vy = stale ? 0 : clamp(d.vy, -3500, 3500);
  P.air = true; P.impact = 0; P.anim = 'fly'; P.shaken = d.shake > 3000;
  const sp = Math.hypot(P.vx, P.vy); if (sp > 900) say(pick(['¡AAAAAH!', '¡wiiiii!', '¡nooo!']));
  if (sp > 1600 && !P.hatOff) { P.hatOff = true; addFloor('gorro', .3 + rnd() * .4); toHome({ log: 'Se le voló el gorro. Lo va a ir a buscar.' }) }
}
function land() {
  const hard = P.impact < -1500, sh = P.shaken, r = ((P.rot % 360) + 360) % 360; P.shaken = false; P.rot = 0;
  runNow(async () => {
    if (r > 70 && r < 290) { P.anim = 'trip'; say('¡pum!'); await wait(800) }
    if (hard || sh) { P.anim = 'dizzy'; say(pick(['todo da vueltas...', '¿dónde estoy?', 'auch...'])); chg({ lea: sh ? -4 : -1, s: hard ? -2 : 0 }); await wait(1800) }
    else { P.anim = 'proud'; say(pick(['¡ta-da!', '¡otra vez!', '¡wiii!', 'aterrizaje perfecto'])); chg({ f: 4, bore: -5 }); await wait(900) }
  });
}
async function bath() {
  P.gx = HX(SPOT.tub); P.y = 0; P.anim = 'bath'; say(S.tr.flojo > 1 ? '¡qué rico!' : '¡está helada!');
  for (let i = 0; i < 10; i++) { particle('bub', rnd() * 60 - 30, 40); beep(1200 + rnd() * 600, .03, 'sine', .015); await wait(320) }
  chg({ l: 100, f: S.tr.flojo > 1 ? 8 : -4 }); P.anim = 'shake'; for (let i = 0; i < 6; i++) particle('drop', rnd() * 80 - 40, 60); await wait(700); await walkTo(HX(.65));
}
const overTub = (x, y) => Math.abs(x - HX(SPOT.tub)) < 52 && y > C.home.y + C.home.h - 80;
const overPet = (x, y, pad = 12) => !P.hidden && Math.abs(x - P.gx) < 28 + pad && y > floorAt(P.gx) - P.y - 58 - pad && y < floorAt(P.gx) - P.y + pad;

// ratón dentro de la ventana del monito
function sprHit(x, y) { const b = $('spr').getBoundingClientRect(); return !P.hidden && x > b.left - 6 && x < b.right + 6 && y > b.top - 6 && y < b.bottom + 6 }
function setHit(v) { if (v !== hitNow) { hitNow = v; api.send('hit', v) } }
addEventListener('mousemove', e => { if (!D) setHit(sprHit(e.clientX, e.clientY)) });
$('pet').addEventListener('pointerdown', e => {
  if (mode === 'mouse') return; e.preventDefault(); $('pet').setPointerCapture(e.pointerId); AC && AC.resume();
  if (e.button === 2) { D = { kind: 'rub', lx: e.clientX, ly: e.clientY, dist: 0 }; P.rub = true; gen++; P.anim = 'pet'; return }
  D = { kind: 'down', sx: e.clientX, sy: e.clientY };
});
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointermove', e => {
  if (!D) return;
  if (D.kind === 'down' && Math.hypot(e.clientX - D.sx, e.clientY - D.sy) > 5) {
    const c = api.sync('cursor'); D = { kind: 'carry', shake: 0, vx: 0, vy: 0, px: c.x, py: c.y, pt: performance.now() };
    gen++; P.carried = true; P.air = false; P.rot = 0; P.anim = 'carried'; say(pick(['¡wiii!', '¡bájame!', '¿a dónde vamos?']));
  }
  if (D.kind === 'rub') { if (sprHit(e.clientX, e.clientY)) { D.dist += Math.hypot(e.clientX - D.lx, e.clientY - D.ly); while (D.dist > 45) { D.dist -= 45; petTick(e.clientX, e.clientY) } } D.lx = e.clientX; D.ly = e.clientY }
});
addEventListener('pointerup', () => {
  if (!D) return; const d = D; D = null;
  if (d.kind === 'down') poke();
  if (d.kind === 'carry' && P.bed != null) wake();
  if (d.kind === 'carry') { P.carried = false; const c = api.sync('cursor'); if (overTub(c.x, c.y)) runNow(bath); else if (mode === 'gone') { throwPet(d); found() } else throwPet(d) }
  if (d.kind === 'rub') { P.rub = false; if (P.lock === 0) reset() }
  setHit(false);
});

// eventos que manda la casa
api.on('ev', d => {
  switch (d.type) {
    case 'drop': if (overPet(d.gx, d.gy)) give(d.k); else if (d.gx > C.home.x && d.gx < C.home.x + C.home.w) addFloor(d.k, (d.gx - C.home.x) / C.home.w); break;
    case 'pick': S.floor.splice(d.i, 1); save(); break;
    case 'poopPick': S.poops.splice(d.i, 1); save(); break;
    case 'poopPut': S.poops.push(clamp(d.x, .15, .85)); save(); break;
    case 'bin': chg({ l: 4 }); break;
    case 'grafRub': { const g = S.graf[d.i]; if (g) { g.o -= .08; if (g.o < .1) S.graf.splice(d.i, 1); save() } break }
    case 'sponge': if (overPet(d.gx, d.gy, 0)) { chg({ l: 2 }); if (rnd() < .3) particle('bub', d.gx - P.gx, 60); if (rnd() < .05) say('¡cosquillas!') } break;
    case 'light': if (mode !== 'visiting') toggleLight(); break;
    case 'bribe': if (S.coins < 5) { say('¿y la plata?'); break } chg({ coins: -5, lea: 20 }); if (mode === 'protest') endProtest('Trato hecho.'); else if (mode === 'mouse') endMouse('ok, toma tu mouse'); else say('gracias, jefe'); break;
    case 'bail': if (mode !== 'police') break; if (S.coins < 10) { say('¡no alcanza!'); break } chg({ coins: -10, caos: -40 }); endPolice('libre bajo fianza'); break;
    case 'ignore': chg({ lea: -25, f: -15, bore: 20 }); say('...'); break;
    case 'call': if (mode === 'visiting') api.send('lan', { op: 'home' }); else if (mode === 'normal' && !asleep) runNow(async () => { say('¡voy!'); await goHome() }); else if (mode === 'gone') say('¡búscame tú!'); break;
    case 'reset': api.send('lan', { op: 'home' }); S = newPet(); save(); location.reload(); break;
    case 'esc': endMouse('ufff, aguafiestas'); chg({ lea: -5 }); break;
    case 'hello': pushWorld(); break;
    case 'townBuild': townBuild(d.k); break;
    case 'townJob': townJob(d); break;
    case 'townDo': townDo(d); break;
    case 'social': soc = d; S.town.ally = d.allies; bossNews(); break;
    case 'sold': { const o = Pueblo.sold(S.town, d.id); if (o) { toHome({ log: d.name + ' compró tu oferta: +' + o.wn + ' ' + Pueblo.RES[o.want].toLowerCase() + '.' }); save() } break }
    case 'bought': Pueblo.gain(S.town, d.ok ? d.o.give : d.o.want, d.ok ? d.o.gn : d.o.wn); toHome({ log: d.ok ? 'Compra lista.' : d.why === 'vendido' ? 'Esa oferta ya no está. Se devolvió tu pago.' : 'No se pudo comprar. Se devolvió tu pago.' }); save(); break;
    case 'aid': Pueblo.gain(S.town, d.k, d.n); remember(d.name + ' envió ayuda'); toHome({ log: d.name + ' te envió ' + d.n + ' ' + Pueblo.RES[d.k].toLowerCase() + '.' }); save(); break;
    case 'aided': if (!d.ok) Pueblo.gain(S.town, d.k, d.n); toHome({ log: d.ok ? 'La ayuda llegó.' : 'La ayuda no llegó y volvió a tu almacén.' }); save(); break;
    case 'color': COLOR = d.c; break;
    case 'visitGo': goVisit(d); break;
    case 'visitIn': arrived = true; think('está de visita donde ' + visited); break;
    case 'visitAct': visitAct(d); break;
    case 'visitEnd': endVisit(d.why); break;
    case 'actDone': if (!d.ok) toHome({ log: 'No resultó, prueba otra vez.' }); else chg({ coins: d.a === 'regalo' ? -GIFT : 0, f: 2, bore: -4 }); break;
    case 'petted': chg({ f: 3, lea: .5 }); toHome({ log: d.name + ' le hizo cariño a tu Clawdito.' }); break;
    case 'guest': greet(d.name); break;
    case 'guestAct': guestAct(d); break;
    case 'visible': if (!d.v && mode === 'mouse') endMouse('...'); break;
  }
});

/* ---------- reloj ---------- */
setInterval(() => {
  const d = asleep && mode !== 'party' ? { h: -.06, e: 1.2, l: -.03, f: 0 } : { h: -.1, e: -.07, l: -.05, f: -.06, bore: .25 }; chg(d);
  if (S.h < 15 || S.l < 15 || S.poops.length > 2) chg({ s: -.15 }); else if (S.s < 100 && !asleep) chg({ s: .02 });
  if (S.f < 30 || S.h < 20) chg({ lea: -.15 }); else if (S.f > 70) chg({ lea: .05 });
  chg({ caos: -.08 });
  if (asleep && mode !== 'party' && P.bed == null && rnd() < .35) particle('z', 20, 50);
  if (mode === 'normal' && !asleep && S.caos >= 70 && !P.hidden && !P.carried) police();
}, 1000);

Pueblo.newDay(S.town, today(), S.era); setInterval(townTick, 5000);
api.send('lan', { op: 'state' }); requestAnimationFrame(frame); brain(); setTimeout(() => { pushWorld(); if (welcome) { say(welcome, 4000); runNow(async () => { P.anim = 'happy'; await wait(1500) }) } }, 1500);
