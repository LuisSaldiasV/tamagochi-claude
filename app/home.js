// La casa: dibuja el mundo que manda el monito, el fondo vivo y la mochila.
let C = api.sync('cfg'); api.on('cfg', c => { C = c; growLand() });
let W = null, lastB = '', lastF = '', lastG = '';
const toPet = d => api.send('toPet', d);
function banner(t) { const b = $('banner'); b.textContent = t; b.style.display = 'block'; setTimeout(() => b.style.display = 'none', 3500) }
const STATS = [['h', 'Comida'], ['e', 'Energía'], ['l', 'Limpieza'], ['f', 'Felicidad'], ['s', 'Salud'], ['lea', 'Lealtad'], ['sci', 'Ciencia'], ['bore', 'Aburrimiento'], ['caos', 'Caos']];

/* ---------- lugares fijos ---------- */
$('cave').innerHTML = pix(PROPS.cave); $('fire').innerHTML = pix(PROPS.fire); $('tub').innerHTML = pix(PROPS.tub); $('bin').innerHTML = pix(PROPS.bin);
const place = (el, fr, w) => el.style.left = `calc(${fr * 100}% - ${w / 2}px)`;
place($('cave'), SPOT.cave, 66); place($('fire'), SPOT.cave, 17); place($('tub'), SPOT.tub, 52); place($('bin'), SPOT.bin + .02, 17);

/* ---------- mundo ---------- */
api.on('world', d => {
  if (d.banner) banner(d.banner);
  if (d.log) $('log').textContent = d.log;
  if (d.pulse) { $('bMochila').classList.add('pulse'); setTimeout(() => $('bMochila').classList.remove('pulse'), 3500) }
  if (d.hit !== undefined) { const el = $('bld' + d.hit); if (el) { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 120) } }
  if (!d.S) return; W = d; const S = d.S;
  $('bars').innerHTML = STATS.map(([k, n]) => { const v = Math.round(S[k]), low = k === 'caos' || k === 'bore' ? v > 65 : v < 25; return `<div class="bar"><span>${n}</span><i><b class="${low ? 'low' : ''}" style="width:${v}%"></b></i><span>${v}</span></div>` }).join('')
    + `<div class="bar"><span>Plata</span><span>$${S.coins}</span><span></span></div>`;
  const T = S.tr, N = { constructor: 'constructor', artista: 'artista', travieso: 'travieso', gloton: 'glotón', flojo: 'flojo' };
  $('traits').textContent = ERAS[S.era] + ' · personalidad ' + Object.keys(T).sort((a, b) => T[b] - T[a]).slice(0, 2).map(k => N[k]).join(' y ');
  const age = Math.floor((Date.now() - (S.born || Date.now())) / 86400000);
  $('mem').innerHTML = `<b>Tiene ${age} día${age === 1 ? '' : 's'}.</b> Recuerdos:<br>` + (S.mem && S.mem.length ? '' : '· todavía ninguno, se anotan solos<br>') + (S.mem || []).slice(0, 5).map(m => '· ' + m.txt.replace(/[&<>]/g, '')).join('<br>');
  $('think').textContent = d.think || (d.away ? 'Clawdito anda fuera de casa' : '');
  $('cave').style.display = S.era === 0 ? '' : 'none'; $('fire').style.display = S.era === 0 && S.fire ? '' : 'none';
  $('bLuz').textContent = d.asleep ? 'Prender luz' : 'Apagar luz';
  $('bFianza').style.display = d.mode === 'police' ? '' : 'none';
  $('dark').className = d.mode === 'party' ? 'party' : d.asleep ? 'on' : '';
  party(d.mode === 'party');
  $('party').querySelectorAll('.zz').forEach(z => z.remove());
  if (d.sleepAt != null && d.mode !== 'party') for (let i = 0; i < 3; i++) $('party').insertAdjacentHTML('beforeend', `<div class="zz" style="left:${d.sleepAt * 100}%;animation-delay:${i * .6}s">z</div>`);
  const kb = JSON.stringify(S.builds);
  if (kb !== lastB) { lastB = kb; $('builds').innerHTML = S.builds.map((b, i) => { const m = BUILDS[b.e].m, set = new Set(bcells(m).slice(0, b.p)), mm = m.map((row, y) => [...row].map((ch, x) => set.has(x + ',' + y) ? ch : '.').join('')), w = m[0].length * 7; return `<div class="bld" id="bld${i}" style="left:calc(${b.x * 100}% - ${w / 2}px);width:${w}px">${pix(mm)}</div>` }).join('') }
  const kg = JSON.stringify(S.graf);
  if (kg !== lastG) { lastG = kg; $('wall').innerHTML = S.graf.map((g, i) => `<span data-g="${i}" style="left:${g.x * 100}%;top:${g.y}%;color:${g.c};opacity:${g.o};transform:rotate(${g.r}deg) translateX(-50%)">${g.t.slice(0, g.n).replace(/[&<>]/g, '')}</span>`).join('') }
  const kf = JSON.stringify([S.floor, S.poops, S.hat]);
  if (kf !== lastF) { lastF = kf; $('floor').innerHTML = S.floor.map((f, i) => `<div class="fl" data-hit data-i="${i}" style="left:calc(${f.x * 100}% - 7px)">${pix(f.k === 'gorro' ? HATL[S.hat].m : IT[f.k].m)}</div>`).join('') + S.poops.map((x, i) => `<div class="pp" data-hit data-p="${i}" style="left:calc(${x * 100}% - 5px)">${pix(PROPS.poop)}</div>`).join('') }
});
let partyOn = false, beat = null, AC = null;
function party(on) {
  if (on === partyOn) return; partyOn = on;
  if (on) {
    $('party').innerHTML = ['#5fe08a', '#ff4fd8', '#3fb6ff', '#ffd23f'].map((c, i) => `<div class="guest" style="left:${18 + i * 17}%;animation-delay:${i * .1}s">${critter(c, i === 1 ? HATL[12].m : null)}</div>`).join('');
    try { AC = AC || new AudioContext() } catch (e) { }
    let i = 0; beat = setInterval(() => { tone(i % 2 ? 90 : 60, .15, 'sine', .2); if (i % 2) tone(2400, .03, 'square', .015); if (i % 4 === 3) tone(pick([330, 392, 440, 523]), .2, 'sawtooth', .03); i++ }, 250);
  } else { $('party').innerHTML = ''; clearInterval(beat) }
}
function tone(f, d, type, v) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d) }

/* ---------- botones ---------- */
const tallNow = () => api.send('tall', ['bag', 'stats', 'lan', 'town'].some(id => $(id).classList.contains('on')));
$('bMochila').onclick = () => { $('bag').classList.toggle('on'); tallNow() };
$('bag').innerHTML = Object.entries(IT).filter(([k, v]) => !v.toy && !v.hat).map(([k, v]) => `<div class="it" data-k="${k}" title="${v.n}" data-hit>${pix(v.m)}</div>`).join('') + '';
$('bag').addEventListener('click', e => { if (e.target.id === 'bCerrarBag') { $('bag').classList.remove('on'); tallNow() } });
$('bLuz').onclick = () => toPet({ type: 'light' });
$('bStats').onclick = () => { $('stats').classList.toggle('on'); tallNow() };
$('bCasa').onclick = () => $('ui').classList.toggle('open');
let locked = localStorage.getItem('casaFija') === '1';
const lockUI = () => { $('bMover').style.display = locked ? 'none' : ''; $('bFijar').textContent = locked ? 'Fijada' : 'Fijar' }; lockUI();
$('bFijar').onclick = () => { locked = !locked; localStorage.setItem('casaFija', locked ? '1' : '0'); lockUI() };
$('bMover').addEventListener('pointerdown', e => { if (locked) return; e.preventDefault(); $('bMover').setPointerCapture(e.pointerId); api.send('homeDragStart') });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => $('bMover').addEventListener(ev, () => api.send('homeDragEnd')));
$('bOcultar').onclick = () => api.send('hide');
$('bLlamar').onclick = () => toPet({ type: 'call' });
$('bSoborno').onclick = () => toPet({ type: 'bribe' });
$('bFianza').onclick = () => toPet({ type: 'bail' });
$('bIgnorar').onclick = () => toPet({ type: 'ignore' });
let pinned = true; $('bPin').onclick = () => { pinned = !pinned; api.send('pin', pinned); $('bPin').textContent = 'Casa sobre las ventanas: ' + (pinned ? 'sí' : 'no') };
let arm = 0; $('bReset').onclick = () => { if (Date.now() - arm > 3000) { arm = Date.now(); $('bReset').textContent = '¿Borrarlo? Clic otra vez'; setTimeout(() => $('bReset').textContent = 'Empezar de cero', 3000); return } toPet({ type: 'reset' }) };
$('bSalir').onclick = () => api.send('quit');

/* ---------- actualizaciones ---------- */
let updSeen = '';
api.on('update', u => {
  const b = $('bUpd'), t = { hay: 'Actualizar', baja: 'Bajando ' + u.p + '%', instala: 'Instalando...', fallo: 'Reintentar' }[u.s];
  b.style.display = t ? '' : 'none'; b.textContent = t || ''; b.title = t ? 'Versión ' + u.v + '. Clawdito se cierra, se actualiza y vuelve a abrirse. Tu progreso se conserva.' : '';
  const m = { hay: 'Hay una versión nueva de Clawdito: ' + u.v, fallo: 'No se pudo actualizar. Prueba otra vez.', aldia: 'Ya tienes la última versión.', sinred: 'No se pudo buscar. Revisa tu internet.' }[u.s];
  // el aviso de versión nueva sale una vez, aunque se busque cada pocas horas
  if (m && !(u.s === 'hay' && updSeen === u.v)) banner(m); if (u.s === 'hay') updSeen = u.v;
});
$('bUpd').onclick = () => api.send('update', 'install');
api.send('update', 'state');

/* ---------- clics que atraviesan las zonas vacías ---------- */
let hitNow = false, Dg = null;
function setHit(v) { if (v !== hitNow) { hitNow = v; api.send('hit', v) } }
addEventListener('mousemove', e => { if (Dg) return; const el = document.elementFromPoint(e.clientX, e.clientY); setHit(!!(el && el.closest('[data-hit]'))) });
addEventListener('mouseleave', () => { if (!Dg) setHit(false) });

/* ---------- arrastrar cosas ---------- */
const gpt = e => ({ gx: C.home.x + e.clientX, gy: C.home.y + C.home.h - innerHeight + e.clientY });
function ghost(map, x, y) { const g = $('ghost'); if (map) { g.innerHTML = pix(map); g.style.display = 'block' } g.style.left = x - 17 + 'px'; g.style.top = y - 17 + 'px' }
document.addEventListener('pointerdown', e => {
  const it = e.target.closest('.it'), fl = e.target.closest('.fl'), pp = e.target.closest('.pp'); if (!it && !fl && !pp) return;
  e.preventDefault(); document.body.setPointerCapture(e.pointerId);
  if (it) { Dg = { kind: 'item', k: it.dataset.k }; ghost(IT[Dg.k].m, e.clientX, e.clientY) }
  else if (fl) { const f = W.S.floor[+fl.dataset.i]; Dg = { kind: 'item', k: f.k }; toPet({ type: 'pick', i: +fl.dataset.i }); ghost(f.k === 'gorro' ? HATL[W.S.hat].m : IT[f.k].m, e.clientX, e.clientY) }
  else { Dg = { kind: 'poop' }; toPet({ type: 'poopPick', i: +pp.dataset.p }); ghost(PROPS.poop, e.clientX, e.clientY) }
  setHit(true);
});
let lastScrub = 0;
document.addEventListener('pointermove', e => {
  if (!Dg) return; ghost(null, e.clientX, e.clientY);
  if (Dg.k === 'esponja' && Date.now() - lastScrub > 60) {
    lastScrub = Date.now(); const p = gpt(e); toPet({ type: 'sponge', gx: p.gx, gy: p.gy });
    document.querySelectorAll('#wall span').forEach(s => { const b = s.getBoundingClientRect(); if (e.clientX > b.left && e.clientX < b.right && e.clientY > b.top - 8 && e.clientY < b.bottom + 8) toPet({ type: 'grafRub', i: +s.dataset.g }) });
    document.querySelectorAll('.pp').forEach(p2 => { const b = p2.getBoundingClientRect(); if (e.clientX > b.left - 6 && e.clientX < b.right + 6 && e.clientY > b.top - 6 && e.clientY < b.bottom + 6) { toPet({ type: 'poopPick', i: +p2.dataset.p }); toPet({ type: 'bin' }) } });
  }
});
document.addEventListener('pointerup', e => {
  if (!Dg) return; const d = Dg; Dg = null; $('ghost').style.display = 'none'; const p = gpt(e);
  if (d.kind === 'item' && d.k !== 'esponja') toPet({ type: 'drop', k: d.k, gx: p.gx, gy: p.gy });
  if (d.kind === 'poop') { const b = $('bin').getBoundingClientRect(); if (e.clientX > b.left - 14 && e.clientX < b.right + 14 && e.clientY > b.top - 30) toPet({ type: 'bin' }); else toPet({ type: 'poopPut', x: e.clientX / innerWidth }) }
  setHit(false);
});

/* ---------- fondo vivo (pixel art a 1/4 de resolución) ---------- */
const cv = $('cv'), cx = cv.getContext('2d'), SH = 15; let SW = Math.round(C.home.w / 3); cv.width = SW; cv.height = SH;
const GR = 3; // alto del suelo en pixeles del canvas
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') };
const px = (x, y, c, w = 1, h = 1) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h) };
function disc(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) px(x + i, y + j, c) }
const SKY = [[0, '#0b0d22', '#1a1f45'], [5, '#141a3c', '#3a2f5a'], [6.5, '#e8846a', '#ffd29a'], [8.5, '#5aa8f0', '#bfe3ff'], [17, '#5aa8f0', '#cfe9ff'], [19, '#b8507a', '#ff9f6b'], [20.5, '#1a1f45', '#3a2f5a'], [24, '#0b0d22', '#1a1f45']];
function sky(h) { for (let i = 0; i < SKY.length - 1; i++) { const [a, t1, b1] = SKY[i], [b, t2, b2] = SKY[i + 1]; if (h >= a && h < b) { const t = (h - a) / (b - a); return [mix(t1, t2, t), mix(b1, b2, t)] } } return [SKY[0][1], SKY[0][2]] }
const ERA_COL = [ // montañas lejanas, cerros, suelo, pasto, árboles
  ['#6a5a7a', '#4a5a3a', '#3d2f22', '#5d7a3a', '#2f5a2a'],
  ['#6a7fa0', '#4f7a45', '#4a3a28', '#6aa04a', '#2f6a35'],
  ['#77737a', '#5d5a55', '#3e3a36', '#6a6a50', '#4a4a3a'],
  ['#4a6070', '#3a5050', '#2f3a40', '#4f7a6a', '#2f4f4a'],
  ['#5a4a7a', '#3f3560', '#2a2440', '#7a5aa0', '#4a3a70']];
const seeded = n => { let s = n; return () => (s = (s * 9301 + 49297) % 233280) / 233280 }; const R = seeded(7);
const stars = [...Array(40)].map(() => [R() * SW | 0, R() * (SH - 12) | 0, R() * 6]);
const far = [...Array(SW)].map((_, x) => SH - 9 - Math.round(4 + 3 * Math.sin(x * .06) + 1.5 * Math.sin(x * .17 + 1)));
const near = [...Array(SW)].map((_, x) => SH - GR - 2 - Math.round(1.5 + 1.5 * Math.sin(x * .09 + 2) + Math.sin(x * .27)));
const clouds = [...Array(5)].map(() => ({ x: R() * SW, y: 2 + R() * 5, w: 6 + R() * 10 | 0, s: .4 + R() }));
// árboles y pasto se agregan por tramos: al crecer el terreno, lo que ya estaba no cambia
const trees = [], grass = []; let sown = 0;
function growLand() {
  const w = Math.round(C.home.w / 3); if (w !== SW) { SW = w; cv.width = SW }
  for (; sown < SW; sown += 40) {
    trees.push({ x: sown + 6 + R() * 28 | 0, h: 2 + R() * 3 | 0, p: R() * 6 });
    for (let i = 0; i < 16; i++) grass.push({ x: sown + R() * 40 | 0, h: 1 + R() * 1.5 | 0, p: R() * 6, f: R() < .12 ? pick(['#ff8fb1', '#ffd23f', '#fff']) : null });
  }
}
growLand();
let birds = [], flies = [...Array(10)].map(() => ({ x: R() * SW, y: 2 + R() * 8, p: R() * 6 })), smoke = [], drops = [], rainUntil = 0, shoot = null, mammoth = null;
function draw(t) {
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60, night = h < 6 || h >= 20.5, era = W ? W.S.era : 0, EC = ERA_COL[era];
  const [top, bot] = sky(h);
  cx.clearRect(0, 0, SW, SH); const NOSKY = true;
  const dim = night ? .55 : h < 7.5 || h > 18.5 ? .25 : 0;
  if (!NOSKY && (night || era === 4)) stars.forEach(([x, y, p]) => { const tw = Math.sin(t / 600 + p * 3); if (tw > -.4) px(x, y, tw > .7 ? '#ffffff' : '#9aa6d6') });
  // sol / luna
  const dT = (h - 6) / 14.5;
  if (NOSKY) { } else if (dT > 0 && dT < 1) { const sx = dT * SW, sy = SH - 8 - Math.sin(dT * Math.PI) * 14; disc(sx, sy, 2, '#fff1a8'); disc(sx, sy, 1, '#ffe27a') }
  else { const nt = ((h + 24 - 20.5) % 24) / 9.5, sx = nt * SW, sy = SH - 8 - Math.sin(nt * Math.PI) * 14; disc(sx, sy, 2, '#e8ecff'); disc(sx + 1, sy - 1, 1, top) }
  if (!NOSKY && era === 4) { disc(165, 6, 3, '#c58aff'); px(160, 6, '#ffd23f', 11, 1) }
  if ((night || era === 4) && !shoot && rnd() < .004) shoot = { x: rnd() * SW, y: rnd() * 6, l: 0 };
  if (shoot) { for (let i = 0; i < 5; i++) px(shoot.x - i, shoot.y - i * .5, i ? '#9ab' : '#fff'); shoot.x += 1.6; shoot.y += .8; if (++shoot.l > 30) shoot = null }
  // nubes
  if (!NOSKY) clouds.forEach(c => { c.x += c.s * .03; if (c.x > SW + 25) c.x = -25; const col = night ? '#2c3158' : rainUntil > t ? '#8a93a6' : '#ffffff'; px(c.x, c.y, col, c.w, 3); px(c.x + 2, c.y - 2, col, c.w - 5, 2); px(c.x + c.w * .35, c.y - 3, col, c.w * .3, 1) });
  // montañas
  if (!NOSKY) for (let x = 0; x < SW; x++) px(x, far[x], mix(EC[0], top, .35 + dim * .3), 1, SH - far[x]);
  if (!NOSKY && era === 0 && (mammoth || rnd() < .002)) { mammoth = mammoth || { x: -12 }; const m = mammoth, y = far[Math.max(0, Math.min(SW - 1, m.x | 0))] - 2; px(m.x, y, '#3a2a22', 4, 2); px(m.x + 4, y + 1, '#3a2a22', 1, 2); px(m.x, y + 2, '#3a2a22', 1, 1); px(m.x + 3, y + 2, '#3a2a22', 1, 1); m.x += .03; if (m.x > SW + 10) mammoth = null }
  if (!NOSKY && era === 2) [[20, far[20]], [40, far[40]]].forEach(([x, y]) => { px(x, y - 5, '#4a4540', 2, 5); if (rnd() < .08) smoke.push({ x: x, y: y - 6, a: 1, g: '#9a958f' }) });
  if (!NOSKY && era === 3) { const x = 175, y = far[175]; for (let i = 0; i < 6; i++) px(x + (i % 2), y - i, '#5a6a70'); if (Math.sin(t / 300) > 0) px(x, y - 7, '#ff3b30', 2, 1) }
  if (!NOSKY) for (let x = 0; x < SW; x++) px(x, near[x], mix(EC[1], '#000000', dim), 1, SH - near[x]);
  if (!NOSKY && era === 1) { const x = 175, y = near[175]; px(x, y - 6, '#d8c8a8', 2, 6); const a = t / 900; for (let k = 0; k < 4; k++) { const an = a + k * Math.PI / 2; for (let r = 1; r < 4; r++) px(x + 1 + Math.cos(an) * r, y - 6 + Math.sin(an) * r, '#f2efe6') } }
  // árboles con viento
  trees.forEach(tr => { const by = SH - GR, sw = Math.round(Math.sin(t / 900 + tr.p)); px(tr.x, by - tr.h, '#5a3a22', 1, tr.h); const c = mix(EC[4], '#000000', dim);
    if (era === 4) { px(tr.x - 1 + sw, by - tr.h - 1, '#7cf0c8', 3, 1) } else { px(tr.x - 1 + sw, by - tr.h - 2, c, 3, 2); px(tr.x + sw, by - tr.h - 3, c, 1, 1) } });
  // suelo y pasto
  px(0, SH - GR, mix(EC[2], '#000000', dim), SW, GR); px(0, SH - GR, mix(EC[3], '#000000', dim), SW, 1);
  grass.forEach(g => { const sw = Math.sin(t / 700 + g.p + g.x * .05) > .3 ? 1 : 0; for (let i = 0; i < g.h; i++) px(g.x + (i === g.h - 1 ? sw : 0), SH - GR - 1 - i, mix(EC[3], '#000000', dim)); if (g.f) px(g.x + sw, SH - GR - 1 - g.h, g.f) });
  // humo del fuego
  if (era === 0 && W && W.S.fire && rnd() < .1) smoke.push({ x: SPOT.cave * SW, y: SH - GR - 3, a: 1, g: '#8a8580' });
  smoke = smoke.filter(s => { s.y -= .12; s.x += Math.sin(t / 400 + s.y) * .05; s.a -= .012; if (s.a > 0) { cx.globalAlpha = s.a * .7; px(s.x, s.y, s.g, 1, 1); cx.globalAlpha = 1 } return s.a > 0 });
  // pájaros de día, luciérnagas de noche
  if (!night && birds.length < 3 && rnd() < .004) birds.push({ x: -4, y: 1 + rnd() * 4, s: .15 + rnd() * .15 });
  birds = birds.filter(b => { b.x += b.s; const f = Math.sin(t / 120 + b.y) > 0; px(b.x, b.y + (f ? 0 : 1), '#2a2a3a'); px(b.x + 1, b.y + 1, '#2a2a3a'); px(b.x + 2, b.y + (f ? 0 : 1), '#2a2a3a'); return b.x < SW + 4 });
  if (night && era < 3) flies.forEach(f => { f.x += Math.sin(t / 1300 + f.p) * .05; f.y += Math.cos(t / 1700 + f.p) * .03; if (Math.sin(t / 500 + f.p * 4) > .2) px(f.x, f.y, '#f6ff7a') });
  // lluvia ocasional
  if (rainUntil < t && rnd() < .00015) rainUntil = t + 40000 + rnd() * 60000;
  if (!NOSKY && rainUntil > t) { if (drops.length < 70) drops.push({ x: rnd() * (SW + 20), y: -2 }); drops = drops.filter(d => { d.y += 1.4; d.x -= .4; px(d.x, d.y, '#9bc4e8', 1, 2); return d.y < SH - GR }) } else drops = [];
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
toPet({ type: 'hello' });
