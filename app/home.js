// La casa: dibuja el mundo que manda el monito, el fondo vivo y la mochila.
let C = api.sync('cfg'); api.on('cfg', c => { C = c; growLand() });
let W = null, lastB = '', lastF = '', lastG = '';
const toPet = d => api.send('toPet', d);
function banner(t) { const b = $('banner'); b.textContent = t; b.style.display = 'block'; setTimeout(() => b.style.display = 'none', 3500) }
const STATS = [['h', 'Comida'], ['e', 'Energía'], ['l', 'Limpieza'], ['f', 'Felicidad'], ['s', 'Salud'], ['lea', 'Lealtad'], ['sci', 'Ciencia'], ['bore', 'Aburrimiento'], ['caos', 'Caos']];

/* ---------- lugares fijos ---------- */
$('cave').innerHTML = pix(edge(PROPS.cave)); $('fire').innerHTML = pix(PROPS.fire); $('tub').innerHTML = pix(edge(PROPS.tub)); $('bin').innerHTML = pix(edge(PROPS.bin));
const place = (el, fr, w) => el.style.left = `calc(${fr * 100}% - ${w / 2}px)`;
place($('cave'), SPOT.cave, 98); place($('fire'), SPOT.cave, 26); place($('tub'), SPOT.tub, 80); place($('bin'), SPOT.bin, 28);

/* ---------- mundo ---------- */
function drawStats(S) {
  $('bars').innerHTML = STATS.map(([k, n]) => { const v = Math.round(S[k]), low = k === 'caos' || k === 'bore' ? v > 65 : v < 25; return `<div class="bar"><span>${n}</span><i><b class="${low ? 'low' : ''}" style="width:${v}%"></b></i><span>${v}</span></div>` }).join('')
    + `<div class="bar"><span>Plata</span><span>$${S.coins}</span><span></span></div>`;
  const T = S.tr, N = { constructor: 'constructor', artista: 'artista', travieso: 'travieso', gloton: 'glotón', flojo: 'flojo' };
  $('traits').textContent = ERAS[S.era] + ' · personalidad ' + Object.keys(T).sort((a, b) => T[b] - T[a]).slice(0, 2).map(k => N[k]).join(' y ');
  const age = Math.floor((Date.now() - (S.born || Date.now())) / 86400000);
  $('mem').innerHTML = `<b>Tiene ${age} día${age === 1 ? '' : 's'}.</b> Recuerdos:<br>` + (S.mem && S.mem.length ? '' : '· todavía ninguno, se anotan solos<br>') + (S.mem || []).slice(0, 5).map(m => '· ' + m.txt.replace(/[&<>]/g, '')).join('<br>');
}
api.on('world', d => {
  if (d.banner) banner(d.banner);
  if (d.log) $('log').textContent = d.log;
  if (d.pulse) { $('bMochila').classList.add('pulse'); setTimeout(() => $('bMochila').classList.remove('pulse'), 3500) }
  if (d.hit !== undefined) { const el = $('bld' + d.hit); if (el) { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 120) } }
  if (!d.S) return; W = d; const S = d.S;
  if ($('stats').classList.contains('on')) drawStats(S);
  $('think').textContent = d.think || (d.away ? 'Clawdito anda fuera de casa' : '');
  $('cave').style.display = S.era === 0 ? '' : 'none'; $('fire').style.display = S.era === 0 && S.fire ? '' : 'none';
  $('bLuz').textContent = d.asleep ? 'Prender luz' : 'Apagar luz';
  $('bFianza').style.display = d.mode === 'police' ? '' : 'none';
  $('dark').className = d.mode === 'party' ? 'party' : d.asleep ? 'on' : '';
  party(d.mode === 'party');
  $('party').querySelectorAll('.zz').forEach(z => z.remove());
  if (d.sleepAt != null && d.mode !== 'party') for (let i = 0; i < 3; i++) $('party').insertAdjacentHTML('beforeend', `<div class="zz" style="left:${d.sleepAt * 100}%;animation-delay:${i * .6}s">z</div>`);
  const kb = JSON.stringify(S.builds);
  if (kb !== lastB) { lastB = kb; $('builds').innerHTML = S.builds.map((b, i) => { const m = BUILDS[b.e].m, set = new Set(bcells(m).slice(0, b.p)), mm = m.map((row, y) => [...row].map((ch, x) => set.has(x + ',' + y) ? ch : '.').join('')), w = (m[0].length + 2) * BW; return `<div class="bld" id="bld${i}" style="left:calc(${b.x * 100}% - ${w / 2}px);width:${w}px">${pix(edge(mm))}</div>` }).join('') }
  const kg = JSON.stringify(S.graf);
  if (kg !== lastG) { lastG = kg; $('wall').innerHTML = S.graf.map((g, i) => `<span data-g="${i}" style="left:${g.x * 100}%;top:${g.y}%;color:${g.c};opacity:${g.o};transform:rotate(${g.r}deg) translateX(-50%)">${g.t.slice(0, g.n).replace(/[&<>]/g, '')}</span>`).join('') }
  const kf = JSON.stringify([S.floor, S.poops, S.hat]);
  if (kf !== lastF) { lastF = kf; $('floor').innerHTML = S.floor.map((f, i) => `<div class="fl" data-hit data-i="${i}" style="left:calc(${f.x * 100}% - 11px)">${pix(edge(f.k === 'gorro' ? HATL[S.hat].m : IT[f.k].m))}</div>`).join('') + S.poops.map((x, i) => `<div class="pp" data-hit data-p="${i}" style="left:calc(${x * 100}% - 9px)">${pix(edge(PROPS.poop))}</div>`).join('') }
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
$('bStats').onclick = () => { $('stats').classList.toggle('on'); if (W) drawStats(W.S); tallNow() };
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

/* ---------- fondo vivo (pixel art a 1/3 de resolución) ---------- */
// El cielo queda transparente. Los cerros y el suelo se pintan una vez en «base»; cada cuadro solo agrega lo que se mueve.
const cv = $('cv'), cx = cv.getContext('2d'), SH = 33; let SW = Math.round(C.home.w / 3); cv.width = SW; cv.height = SH;
const base = document.createElement('canvas'); let baseKey = '';
const GR = 9; // alto del suelo en pixeles del canvas
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') };
const pxOn = (c2, x, y, c, w = 1, h = 1) => { c2.fillStyle = c; c2.fillRect(Math.round(x), Math.round(y), w, h) };
const px = (x, y, c, w, h) => pxOn(cx, x, y, c, w, h);
// 0 de día, .25 al amanecer y atardecer, .5 de noche
function dimNow() { const n = new Date(), h = n.getHours() + n.getMinutes() / 60; return h < 6 || h >= 20.5 ? .5 : h < 7.5 || h > 18.5 ? .25 : 0 }
const ERA_COL = [ // cerros, tierra, pasto, árboles, sendero
  ['#5f7448', '#5a4330', '#6f9443', '#3a7034', '#a07c50'],
  ['#5c8a55', '#5d4630', '#74ad4e', '#357a3c', '#b09468'],
  ['#75716a', '#4a443e', '#7d8258', '#58603f', '#8f8880'],
  ['#4c6c70', '#3a484e', '#5a9080', '#356a60', '#87989c'],
  ['#554882', '#352d52', '#8866b4', '#55438a', '#8a7fb8']];
const seeded = n => { let s = n; return () => (s = (s * 9301 + 49297) % 233280) / 233280 }; const R = seeded(7);
// el pasto se agrega por tramos: al crecer el terreno, lo que ya estaba no cambia
const grass = []; let sown = 0;
function growLand() {
  const w = Math.round(C.home.w / 3); if (w !== SW) { SW = w; cv.width = SW }
  for (; sown < SW; sown += 40) {
    for (let i = 0; i < 9; i++) grass.push({ x: sown + R() * 40 | 0, y: R() < .6 ? 0 : 8, h: 1 + R() * 2 | 0, p: R() * 6, f: R() < .2 ? pick(['#ff8fb1', '#ffd23f', '#ffffff']) : null });
  }
}
growLand();
function paintBase(era, dim) {
  const key = [SW, era, dim].join(); if (key === baseKey) return; baseKey = key; base.width = SW; base.height = SH;
  const b = base.getContext('2d'), q = (x, y, c, w, h) => pxOn(b, x, y, mix(c, '#0b0d22', dim), w, h), [hill, soil, gras, , path] = ERA_COL[era], top = SH - GR;
  b.clearRect(0, 0, SW, SH);
  for (let x = 0; x < SW; x++) { // cerros suaves, que bajan hasta nada en los bordes
    const side = Math.min(1, x / 30, (SW - x) / 30), y = Math.round((5 + 3 * Math.sin(x * .031) + 2 * Math.sin(x * .083 + 1)) * side);
    if (y > 0) { q(x, top - y, hill, 1, y); q(x, top - y, mix(hill, '#ffffff', .18), 1, 1) }
  }
  q(0, top, soil, SW, GR); q(0, top, gras, SW, 3); q(0, top, mix(gras, '#ffffff', .2), SW, 1);
  for (let x = 0; x < SW; x++) if ((x * 7 + (x >> 2)) % 5 < 2) q(x, top + 3, gras);
  q(0, top + 5, path, SW, 3); for (let x = 3; x < SW; x += 11) { q(x, top + 5, mix(path, '#ffffff', .25), 3, 1); q(x + 5, top + 7, mix(path, '#000000', .2), 2, 1) }
  q(0, SH - 1, mix(soil, '#000000', .25), SW, 1);
}
/* Árboles, rocas y arbustos del fondo: los aldeanos los trabajan. x es una fracción del ancho.
   grow va de 0 (recién cortado) a 1 (entero); fall es la caída del árbol; shake, el golpe. */
const THINGS = [[.11, 'tree'], [.15, 'tree'], [.217, 'tree'], [.272, 'bush'], [.33, 'tree'], [.383, 'rock'], [.437, 'tree'], [.547, 'tree'], [.603, 'bush'], [.66, 'tree'], [.712, 'bush'], [.768, 'bush'], [.822, 'rock'], [.885, 'rock'], [.945, 'tree'],
  // estos ocupan los puestos donde todavía no se construye nada
  [.19, 'tree'], [.245, 'tree'], [.3, 'tree'], [.355, 'rock'], [.41, 'tree'], [.465, 'bush'], [.52, 'tree'], [.575, 'tree'], [.63, 'tree'], [.685, 'bush'], [.74, 'bush'], [.795, 'tree'], [.85, 'rock'], [.975, 'tree'], [.055, 'tree']
].map(([x, k]) => ({ x, k, h: 6 + R() * 4 | 0, p: R() * 6, pine: R() < .4, grow: 1, fall: 0, shake: 0, busy: 0, seen: true }));
function drawThings(t, era, dk, by) {
  const leaf = dk(ERA_COL[era][3]), lite = mix(leaf, '#ffffff', .18), bark = dk('#6a4528'), stone = dk('#8d9299'), shine = dk('#c9ced6');
  for (const o of THINGS) {
    if (o.fall) { o.fall += .12; if (o.fall > 1.5) { o.fall = 0; o.grow = 0 } } else if (o.grow < 1) o.grow = Math.min(1, o.grow + 1 / 900); // vuelve a crecer en poco más de un minuto
    if (!o.seen) continue;
    const x = Math.round(o.x * SW) + (o.shake ? (o.shake % 2 ? 1 : -1) : 0), g = o.grow; if (o.shake) o.shake--;
    if (o.k === 'rock') {
      const h = Math.round(2 + 5 * g), half = i => Math.round((2 + 4 * g) * Math.sqrt((i + 1) / h)); // i: fila, desde arriba
      for (let i = 0; i < h; i++) px(x - half(i) - 1, by - h + i - (i ? 0 : 1), dk('#1b1916'), half(i) * 2 + 2, i ? 1 : 2);
      for (let i = 0; i < h; i++) { px(x - half(i), by - h + i, stone, half(i) * 2, 1); if (i < 3) px(x - half(i) + 1, by - h + i, shine, half(i), 1) }
      if (g > .6) { px(x + 1, by - 3, dk('#7ec8ff')); px(x - 3, by - 2, dk('#ffd23f')) } continue;
    }
    if (o.k === 'bush') {
      px(x - 5, by - 4, leaf, 10, 4); px(x - 4, by - 6, leaf, 7, 2); px(x - 3, by - 6, lite, 3, 1);
      if (g > .5) for (const [i, j] of [[-3, 4], [0, 5], [2, 3], [-1, 2], [3, 2]]) px(x + i, by - j, dk('#e0463a')); continue;
    }
    if (g < .15) { px(x - 1, by - 2, bark, 4, 2); px(x - 1, by - 2, dk('#d9a868'), 4, 1); continue } // tocón
    const h = Math.max(2, Math.round(o.h * g)), sw = o.fall ? 0 : Math.round(Math.sin(t / 900 + o.p)), small = g < .6;
    cx.save(); cx.translate(x, by); if (o.fall) cx.rotate(Math.min(1, o.fall) ** 2 * 1.5);
    px(0, -h, bark, 2, h);
    if (small) { px(-1 + sw, -h - 2, leaf, 4, 3); px(-1 + sw, -h - 2, lite, 2, 1) }
    else if (era === 4) { px(-2 + sw, -h - 4, dk('#7cf0c8'), 6, 4); px(-1 + sw, -h - 5, dk('#b9ffe6'), 4, 1) }
    else if (o.pine) for (let i = 0; i < 4; i++) { const q = -3 + i + (i > 1 ? sw : 0); px(q, -h + 2 - i * 3, leaf, 8 - i * 2, 3); px(q, -h + 2 - i * 3, lite, 2, 1) }
    else { px(-3 + sw, -h - 4, leaf, 8, 5); px(-2 + sw, -h - 6, leaf, 6, 2); px(-2 + sw, -h - 5, lite, 3, 2) }
    cx.restore();
  }
}
let birds = [], smoke = [], drops = [], rainUntil = 0, shoot = null, hens = [];
const flies = [...Array(14)].map(() => ({ x: R(), y: 4 + R() * 18, p: R() * 6 })), moths = [...Array(4)].map(() => ({ x: R(), p: R() * 6 }));
function draw(t) {
  const dim = dimNow(), night = dim > .4, era = W ? W.S.era : 0, dk = c => mix(c, '#0b0d22', dim), by = SH - GR, b = W && W.S.town ? W.S.town.b : null;
  paintBase(era, dim); cx.clearRect(0, 0, SW, SH);
  // humo: sale de las chimeneas y del fuego
  if (b && rnd() < .25) { const x = pick(TPOS.casas.slice(0, Math.ceil(b.casas / copies.casas))); if (x) smoke.push({ x: x * SW + 5, y: SH - 23, a: 1, g: '#d8d4cf' }) }
  if (era === 0 && W && W.S.fire && rnd() < .3) smoke.push({ x: SPOT.cave * SW, y: by - 8, a: 1, g: '#8a8580' });
  smoke = smoke.filter(s => { s.y -= .45; s.x += .12 + Math.sin(t / 400 + s.y) * .2; s.a -= .05; if (s.a > 0) { cx.globalAlpha = s.a * .6; px(s.x, s.y, s.g, s.a < .6 ? 3 : 2, 2); cx.globalAlpha = 1 } return s.a > 0 });
  cx.drawImage(base, 0, 0);
  drawThings(t, era, dk, by);
  const blade = dk(ERA_COL[era][2]);
  grass.forEach(g => { const sw = Math.sin(t / 700 + g.p + g.x * .05) > .3 ? 1 : 0, y = by + g.y; for (let i = 0; i < g.h; i++) px(g.x + (i === g.h - 1 ? sw : 0), y - 1 - i, blade); if (g.f) px(g.x + sw, y - 1 - g.h, dk(g.f)) });
  // gallinas picoteando cerca de la granja
  if (b && b.granja) { while (hens.length < Math.min(4, 1 + b.granja)) hens.push({ x: .67 + rnd() * .16, to: .75, d: 1 }) } else hens = [];
  hens.forEach((c, i) => {
    const go = Math.abs(c.to - c.x) * SW > 1; if (go) { c.d = Math.sign(c.to - c.x); c.x += c.d * .5 / SW } else if (rnd() < .02) c.to = .67 + rnd() * .16;
    const x = c.x * SW, y = by + 3 + (i % 2) * 2, peck = !go && Math.sin(t / 260 + i * 2) > .4, col = dk(i % 2 ? '#c98a4a' : '#f4f0e6'), leg = dk('#e0902c'), hx = c.d > 0 ? 3 : -1;
    px(x, y - 3, col, 4, 2); px(x + 1, y - 1, leg); px(x + (go && Math.floor(t / 160) % 2 ? 3 : 2), y - 1, leg);
    px(x + hx, y - (peck ? 2 : 5), col, 2, 2); px(x + hx, y - (peck ? 3 : 6), dk('#e0463a')); px(x + (c.d > 0 ? 5 : -2), y - (peck ? 1 : 4), leg);
  });
  // pájaros y mariposas de día; luciérnagas y estrellas fugaces de noche
  if (!night && birds.length < 3 && rnd() < .012) birds.push({ x: -4, y: 1 + rnd() * 7, s: .9 + rnd() * .7 });
  birds = birds.filter(b => { b.x += b.s; const f = Math.sin(t / 120 + b.y) > 0; px(b.x, b.y + (f ? 0 : 1), '#2a2a3a'); px(b.x + 1, b.y + 1, '#2a2a3a'); px(b.x + 2, b.y + (f ? 0 : 1), '#2a2a3a'); return b.x < SW + 4 });
  if (night) flies.forEach(f => { if (Math.sin(t / 500 + f.p * 4) > .2) px(f.x * SW + Math.sin(t / 1300 + f.p) * 6, f.y + Math.cos(t / 1700 + f.p) * 3, era === 4 ? '#8ff0ff' : '#f6ff7a') });
  else moths.forEach((m, i) => { const x = (m.x * SW + t / 260 + Math.sin(t / 700 + m.p) * 10) % SW, y = by - 4 + Math.sin(t / 420 + m.p) * 4, o = Math.floor(t / 160 + i) % 2 ? 1 : 2, c = ['#ff8fb1', '#ffd23f', '#9fd8ff', '#ffffff'][i]; px(x, y, c, o); px(x + 2, y, c, o) });
  if (night && !shoot && rnd() < .004) shoot = { x: rnd() * SW, y: rnd() * 6, l: 0 };
  if (shoot) { for (let i = 0; i < 6; i++) px(shoot.x - i * 2, shoot.y - i, i ? '#99aabb' : '#ffffff', 2); shoot.x += 5; shoot.y += 2.4; if (++shoot.l > 8) shoot = null }
  // lluvia ocasional
  if (rainUntil < t && rnd() < .0003) rainUntil = t + 40000 + rnd() * 60000;
  if (rainUntil > t) for (let i = 0; i < SW / 40; i++) drops.push({ x: rnd() * (SW + 20), y: -2 });
  drops = drops.filter(d => { d.y += 5; d.x -= 1.4; if (d.y < SH - 3) { px(d.x, d.y, '#9bc4e8', 1, 3); return true } px(d.x - 1, SH - 4, '#cfe6f7', 3); return false });
  // fuego y banderas van a este mismo ritmo: una animación CSS infinita obliga a redibujar la ventana a 60 cuadros
  $('fire').style.transform = Math.floor(t / 160) % 2 ? 'scaleY(1.15)' : ''; $('dio').classList.toggle('f2', Math.floor(t / 400) % 2 === 1);
}
setInterval(() => draw(performance.now()), 80); // 12 cuadros por segundo: alcanza para pixel art y gasta mucho menos

/* ---------- nombre de lo que está bajo el mouse (sin bloquear los clics) ---------- */
addEventListener('mousemove', e => {
  const el = !Dg && document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('[data-tip]'), tip = $('tip'); if (!b) { tip.style.display = 'none'; return }
  tip.textContent = b.dataset.tip; tip.style.display = 'block'; tip.style.left = clamp(e.clientX, 80, innerWidth - 80) + 'px'; tip.style.bottom = innerHeight - b.getBoundingClientRect().top + 4 + 'px';
});
addEventListener('mouseleave', () => $('tip').style.display = 'none');
toPet({ type: 'hello' });
