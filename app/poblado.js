// El poblado en la casa: panel para administrarlo, aldeanos y edificios en la franja.
let TW = null, townEra = 0, lastPeople = '', lastBld = '', lastTown = '';
const r1 = n => (n > 0 ? '+' : '') + n.toFixed(1);

/* ---------- panel ---------- */
$('bPoblado').onclick = () => { $('town').classList.toggle('on');['stats', 'lan', 'bag'].forEach(i => $(i).classList.remove('on')); tallNow() };
['bStats', 'bAmigos', 'bMochila'].forEach(i => $(i).addEventListener('click', () => { $('town').classList.remove('on'); tallNow() }));
$('tPeople').addEventListener('change', e => { const s = e.target.closest('select'); if (!s) return; toPet({ type: 'townJob', id: +s.dataset.id, job: s.value }); s.blur(); lastPeople = '' });
$('tBld').addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) toPet({ type: 'townBuild', k: b.dataset.b }) });

function drawPanel() {
  const t = TW, top = Pueblo.store(t), f = Pueblo.flow(t), p = Pueblo.power(t, townEra), c = Pueblo.cap(t);
  const res = [['Comida', 'food'], ['Madera', 'wood'], ['Piedra', 'stone']].map(([n, k]) => `<span>${n} <b>${Math.floor(t[k])}</b>/${top} <small>${r1(f[k])}/min</small></span>`).join('');
  const next = t.pop.length >= c ? 'sin casas libres' : t.food < 20 ? 'falta comida para crecer' : 'llega alguien en ' + Math.max(1, Math.ceil(Pueblo.birth(t) - t.grow)) + ' min';
  $('tRes').innerHTML = res + `<span>Ideas <b>${Math.floor(t.ideas)}</b></span><span>Gente <b>${t.pop.length}</b>/${c} <small>${next}</small></span><span>Ataque <b>${p.atk}</b></span><span>Defensa <b>${p.def}</b></span>` + (t.food <= 0 ? '<span class="bad">¡Tienen hambre! Pon más granjeros.</span>' : t.cheer > 0 ? '<span class="good">¡Motivados!</span>' : '');
  const kp = JSON.stringify([t.pop.map(v => [v.id, v.job, Pueblo.lvOf(v)]), !!t.b.cuartel, LN && LN.color]);
  // no se redibuja con una lista abierta, porque la cerraría
  if (kp !== lastPeople && !(document.activeElement && document.activeElement.tagName === 'SELECT')) {
    lastPeople = kp;
    $('tPeople').innerHTML = t.pop.map(v => `<div class="tr"><i>${villager(v, LN ? LN.color : PAL.B)}</i><span>${v.n} <small>nv ${Pueblo.lvOf(v)}</small></span><select data-id="${v.id}">${Object.entries(Pueblo.JOBS).map(([k, j]) => `<option value="${k}" ${k === v.job ? 'selected' : ''} ${j.atk && !t.b.cuartel ? 'disabled' : ''}>${j.n}</option>`).join('')}</select></div>`).join('');
  }
  drawMore();
  const kb = JSON.stringify(Object.keys(t.b).map(k => [t.b[k], Pueblo.blocked(t, k, townEra)]));
  if (kb !== lastBld) {
    lastBld = kb;
    $('tBld').innerHTML = Object.entries(Pueblo.BLD).map(([k, b]) => { const why = Pueblo.blocked(t, k, townEra), q = Pueblo.cost(t, k); return `<div class="tr"><span>${b.n} <small>nv ${t.b[k]} · ${b.d}</small></span><button data-b="${k}" title="${why || 'Construir'}" ${why ? 'disabled' : ''}>${why.includes('áximo') ? 'Máx.' : `${q.wood} mad${q.stone ? ' ' + q.stone + ' pie' : ''}`}</button></div>` }).join('');
  }
}

/* ---------- edificios en la franja ---------- */
// u y v: techo y su borde. w y q: muro y su sombra. z: ventana (se enciende de noche). i: brillo de la piedra.
const TSPR = {
  casas: ['.......u.......', '......uuu..qq..', '.....uuuuu.qq..', '....uuuuuuuqq..', '...uuuuuuuuu...', '..uuuuuuuuuuu..', '.vvvvvvvvvvvvv.', '..wwwwwwwwwww..', '..wzzwwwwwwww..', '..wzzwwDDDwww..', '..wwwwwDDDwww..', '..qqqqqDDYqqq..', '..qqqqqDDDqqq..'],
  granja: ['.....vvvvv............', '...vvuuuuuvv..........', '..vuuuuuuuuuv.........', '.vuuuuuuuuuuuv........', '..RRRRRRRRRRR.........', '..RRWWWWWWWRR.........', '..RRWWRRRWWRR..Y..Y..Y', '..RRWRWRWRWRR.YYY.YYYY', '..RRWRRWRRWRR..G..G..G', '..RRWRWRWRWRR.GG.GG.GG', '..RRWWRRRWWRR..G..G..G', '..RRWWWWWWWRR.DDDDDDDD'],
  aserradero: ['..uuuuuuuuuuu.......', '.uuuuuuuuuuuuu......', 'vvvvvvvvvvvvvvv.....', '.T....WWW....T......', '.T...WSSSW...T......', '.T..WSSKSSW..T..TT..', '.T...WSSSW...T.TYYT.', '.TTTTTTTTTTTTT.TYYT.', '.TDDDDDDDDDDDT..TT..', '.T...........TTT.TT.', '.T..CCCCCCC..YYTTYYT', '.T.CCCCCCCCC.YYTTYYT', '.T.CCCCCCCCC.TT..TT.'],
  cantera: ['.......SSSS.........', '.....SSSSSSSS.......', '....SSiiSSSSSS......', '...SSSiSSSSSSSS.....', '..SSSTTTTTTTSSSS....', '..SSSTKKKKKTSSSSS...', '.SSSSTKKKKKTSSiiSS..', '.SiiSTKKKKKTSSSiSS..', '.SSiSTKKKKKTSS......', 'SSSSSTKKKKKTS.NSNSN.', 'SSSSSTKKKKKT.qqqqqqq', 'SSSSSTKKKKKTS.K...K.'],
  almacen: ['...uuuuuuuuuuuu......', '..uuuuuuuuuuuuuu.....', '.uuuuuuuuuuuuuuuu....', '.vvvvvvvvvvvvvvvv....', '..TTTTTTTTTTTTTT.....', '..TTYYYYYYYYYYTT.....', '..TTTTTTTTTTTTTT.....', '..TTDDDDCDDDDTTT.YYYY', '..TTDCCDCDCCDTTT.YTTY', '..TTDCCDCDCCDTTT.YYYY', '..TTDDDDCDDDDTTYYYYYY', '..TTDDDDCDDDDTTYTTYTY', '..TTDDDDCDDDDTTYYYYYY'],
  escuela: ['........Y........', '.......LLL.......', '......LLLLL......', '......WWYWW......', '......WWWWW......', '....LLLLLLLLL....', '..LLLLLLLLLLLLL..', '.LLLLLLLLLLLLLLL.', '..WWWWWWWWWWWWW..', '..WzzWWDDDWWzzW..', '..WzzWWDDDWWzzW..', '..WWWWWDDDWWWWW..', '.SSSSSSSSSSSSSSS.'],
  cuartel: ['.S.S.S.....S.S.S.', '.SSSSS.....SSSSS.', '.SSKSS.....SSKSS.', '.SSKSSS.S.SSSKSS.', '.SRRRSSSSSSSRRRS.', '.SRYRSSSSSSSRYRS.', '.SRRRSSKKKSSRRRS.', '.SSRSSKTTTKSSRSS.', '.SSSSSKTTTKSSSSS.', '.SSSSSKTTTKSSSSS.', '.qqqqqKTTTKqqqqq.', '.qqqqqKTTTKqqqqq.'],
  muralla: ['SS..SS..SS..SS', 'SS..SS..SS..SS', 'SSSSSSSSSSSSSS', 'SiiSSSSSSiiSSS', 'SSSSqqSSSSSSqq', 'SSSSSSSSSSSSSS', 'SSiiSSSqqSSSSS', 'qqqqqqqqqqqqqq', 'qqqqqqqqqqqqqq']
};
// Cada época construye con otros materiales: techo, borde, muro y sombra
const EPOCA = [['#c79a4b', '#9a7030', '#b98a5e', '#93683f'], ['#b5483a', '#84302a', '#e6d6b4', '#c0a97f'], ['#59616e', '#3f4650', '#b5694e', '#8d4c38'], ['#2f9aa0', '#1f6c74', '#dfe6e6', '#a9b8ba'], ['#7a5bd0', '#543c9c', '#cfd2ee', '#9498c6']];
// Puestos fijos, sin encimarse entre ellos ni con las obras de Clawdito (BSPOT). Con los niveles aparecen más casas, más granjas y otro tramo de muralla
const TPOS = { casas: [.19, .3, .41, .63], granja: [.74, .795], aserradero: [.52], cantera: [.85], almacen: [.355], escuela: [.575], cuartel: [.465], muralla: [.975, .055] };
const copies = { casas: 3, granja: 5, muralla: 5 };
const MAST = { escuela: [8, 0], cuartel: [3, 0] }; // dónde va la bandera
function townPal(era, dim) {
  const [u, v, w, q] = EPOCA[era], dk = c => mix(c, '#0b0d22', dim), p = { i: dk('#c9ced6'), z: dim > .2 ? '#ffd86b' : '#8fd0f0' };
  Object.assign(p, { u: dk(u), v: dk(v), w: dk(w), q: dk(q) }); for (const k of 'RWYGDTSKNLCV') p[k] = dk(PAL[k]); return p;
}
// Lo del fondo que queda tapado por un edificio no se muestra ni se trabaja
const openAt = x => { const near = Math.min(44, C.home.w * .024); return !townSpots.some(s => Math.abs(s - x) * C.home.w < near) };
let townSpots = [];
function drawTown() {
  const obras = W ? W.S.builds.map(b => b.x) : [], dim = dimNow(), key = JSON.stringify([TW.b, townEra, dim, obras, C.home.w]); if (key === lastTown) return; lastTown = key;
  const pal = townPal(townEra, dim * .8);
  townSpots = [...obras, ...(townEra ? [] : [SPOT.cave]), ...Object.entries(TW.b).filter(([, n]) => n).flatMap(([k, n]) => TPOS[k].slice(0, Math.ceil(n / (copies[k] || n))))];
  THINGS.forEach(o => { o.seen = openAt(o.x) });
  $('tback').innerHTML = Object.entries(TW.b).filter(([, n]) => n).map(([k, n]) => {
    const art = pix(edge(TSPR[k]), pal), cols = TSPR[k][0].length + 2, u = 4 + .06 * n, w = cols * u;
    const flag = MAST[k] ? `<i class="flag" style="left:${(MAST[k][0] + 1.5) * u}px;background:${k === 'cuartel' ? PAL.R : PAL.Y}"></i>` : '';
    return TPOS[k].slice(0, Math.ceil(n / (copies[k] || n))).map(x => `<div class="tb" data-tip="${Pueblo.BLD[k].n} · nivel ${n}" style="left:calc(${x * 100}% - ${w / 2}px);width:${w}px">${art}${flag}</div>`).join('');
  }).join('') + (TW.b.cuartel ? `<div class="tb diana" data-tip="Blanco de tiro" style="left:49.8%">${pix(edge(['.RRR.', 'RWWWR', 'RWRWR', 'RWWWR', '.RRR.', '.T.T.', 'T...T']), pal)}</div>` : '');
}

/* ---------- aldeanos: cada oficio tiene gorro, ropa y herramienta ---------- */
// J es la ropa y H su detalle (dorado desde el nivel 5). tool: cinco columnas a la derecha. at: altura a la que la sostiene.
const SKIN = {
  campo: { J: '#4f7fc0', hat: ['............', '....YYYY....', '...YYYYYY...', 'YYYYYYYYYYYY'], at: 2, tool: ['S.S.S', 'S.S.S', 'SSSSS', '..T..', '..T..', '..T..', '..T..', '..T..', '..T..', '..T..'] },
  bosque: { J: '#b8322a', hat: ['.....WW.....', '...GGGGGG...', '..GGGGGGGG..', '..VVVVVVVV..'], at: 3, tool: ['.TSS.', '.TSSS', '.TSSS', '.TSS.', '.T...', '.T...', '.T...', '.T...', '.T...'] },
  mina: { J: '#6a6259', hat: ['............', '....OWWO....', '...OOWWOO...', '..OOOOOOOOO.'], at: 3, tool: ['.SSS.', 'SSTSS', 'S.T.S', '..T..', '..T..', '..T..', '..T..', '..T..', '..T..'] },
  sabio: { J: '#6b4fb0', beard: 1, hat: ['......L.....', '.....LLL....', '....LLYLL...', '..LLLLLLLLL.'], at: 7, tool: ['LLLLL', 'LWWWL', 'LWKWL', 'LWWWL', 'LLLLL'] },
  guerrero: { J: '#8c929c', hat: ['W..........W', 'WW.SSSSSS.WW', '.WSSSSSSSSW.', '..SSSSSSSS..'], at: 2, tool: ['..W..', '.WW..', '.WW..', '.WW..', '.WW..', '.WW..', 'YYYY.', '.TT..', '.TT..'] },
  arquero: { J: '#3f7a3a', hat: ['.........R..', '....GGGGRR..', '...GGGGGG...', '.GGGGGGGGGG.'], at: 4, tool: ['WTT..', 'W..T.', 'W...T', 'W...T', 'W...T', 'W...T', 'W..T.', 'WTT..'] },
  guardia: { J: '#35507f', hat: ['.....RR.....', '....RRRR....', '...SSSSSS...', '..SSSSSSSS..'], at: 5, tool: ['YYYYY', 'YLLLY', 'YLWLY', 'YWWWY', 'YLWLY', 'YLLLY', '.YLY.', '..Y..'] }
};
// Lo que llevan al almacén
const PACK = { campo: ['.Y.Y.', 'YYYYY', '.YYY.', '.TTT.', '.YYY.'], bosque: ['CCCCY', 'TTTTT', 'CCCCY', 'TTTTT', 'CCCCY'], mina: ['..SS.', '.SSSS', 'SSNSS', 'SSSSS', 'NSSSN'] };
const SHADE = [0, .22, -.2, .38, -.1, .12]; // tono propio de cada uno, para distinguir a dos del mismo oficio
const STEP = [['..DD....DD..', '..DD....DD..'], ['..DD....DD..', '.DD......DD.'], ['....DDDD....', '....DD.DD...']];
// o: legs (0 a 2), rot (giro de la herramienta en grados), blink, pack (lleva carga), sleep
function villager(p, col, o = {}) {
  const s = SKIN[p.job], k = SHADE[p.id % SHADE.length], lv = Pueblo.lvOf(p), e = o.blink || o.sleep ? 'B' : 'E', m = o.sleep ? 'c' : e;
  const body = [...s.hat, '..BBBBBBBB..', `..BB${e}BB${e}BB..`, `..BB${m}BB${m}BB..`, s.beard ? '..BWWWWWWB..' : '..BBBBBBBB..', s.beard ? '.JJWWWWWWJJ.' : '.JJJJJJJJJJ.', s.beard ? 'BJJHWWWWHJJB' : 'BJJHHHHHHJJB', 'BJJJJJJJJJJB', '..JJJJJJJJ..', ...STEP[o.legs || 0]];
  const pal = { B: mix(col, k < 0 ? '#000000' : '#ffffff', Math.abs(k)), J: s.J, H: lv >= 5 ? '#ffd23f' : mix(s.J, '#000000', .35) };
  const pack = o.pack && PACK[p.job], tool = pack || s.tool, at = pack ? 6 : s.at;
  return `<svg viewBox="0 0 19 15" shape-rendering="crispEdges">${cells(edge(body), pal)}${o.sleep ? '' : `<g transform="translate(11.6 ${at}) rotate(${pack ? 0 : o.rot || 0} 2.5 ${tool.length - 2})">${cells(edge(tool), pal)}</g>`}</svg>`;
}

/* ---------- aldeanos en la franja: van a su trabajo, llevan la carga y descansan ---------- */
const folk = new Map();
const WHERE = { campo: .76, bosque: .535, mina: .85, sabio: .585, guerrero: .467, arquero: .42, guardia: .93 };
// Giro de la herramienta en cada paso del trabajo
const WORK = { campo: [0, -18, -18, 24, 24, 10], bosque: [-30, -30, 35, 35, 10, 0], mina: [-35, -35, 30, 30, 5, 0], sabio: [0], guerrero: [-25, -25, 60, 60, 20, 0], arquero: [0], guardia: [0, 0, -8, -8] };
const CHIP = { campo: '#ffd23f', bosque: '#c8743a', mina: '#c9ced6', guerrero: '#fff3b0' };
const EMO = { heart: PROPS.heart, idea: ['.YYY.', 'YYYYY', 'YYYYY', '.YYY.', '.SSS.'], food: ['.CC..', 'CCCC.', 'CCCC.', '.CCW.', '...WW'], zz: ['LLL..', '.L...', 'LLLLL', '...L.', '..LLL'], note: ['.KKKK', '.K..K', '.K..K', 'KK.KK', 'KK.KK'] };
function spawnFx(cls, x, html, ms, css = '') { const el = document.createElement('div'); el.className = cls; el.style.cssText = `left:${x * 100}%;${css}`; el.innerHTML = html; $('gente').append(el); setTimeout(() => el.remove(), ms) }
function emote(v, k) { spawnFx('emo', v.x, pix(EMO[k]), 1900, `bottom:${50 + 10 * v.z}px`) }
function chips(v, c) { for (let i = 0; i < 3; i++) spawnFx('chip', v.x + v.dir * (24 - 8 * v.z) / C.home.w, '', 600, `bottom:${12 + 22 * v.z}px;background:${c};--dx:${Math.round(v.dir * (4 + rnd() * 18))}px;--up:${-Math.round(10 + rnd() * 16)}px`) }
// de varios puntos cerca de su trabajo, elige el más despejado
function goal(p) {
  const busy = [...folk].filter(([id]) => id !== p.id).map(([, v]) => v.to), room = x => Math.min(1, ...busy.map(b => Math.abs(b - x)));
  return Array.from({ length: 6 }, () => clamp(WHERE[p.job] + (rnd() - .5) * (p.job === 'campo' ? .15 : .075), .04, .965)).reduce((a, x) => room(x) > room(a) ? x : a);
}
/* Salidas al fondo: cada oficio con lo suyo. v.z es la profundidad: 0 en el sendero, 1 junto a los cerros. */
const TRIP = { bosque: 'tree', mina: 'rock', campo: 'bush', sabio: 'paseo', guardia: 'paseo' };
function findTrip(v, p) {
  const k = TRIP[p.job]; if (!k) return null;
  if (k === 'paseo') { const x = Array.from({ length: 12 }, () => .05 + rnd() * .9).find(openAt); return x === undefined ? null : { k, x } }
  const free = THINGS.filter(o => o.k === k && o.seen && !o.busy && !o.fall && o.grow >= 1).sort((a, b) => Math.abs(a.x - v.x) - Math.abs(b.x - v.x)); return pick(free.slice(0, 3)) || null;
}
function endTrip(v) { if (v.trip) v.trip.busy = 0; v.trip = null }
const depot = () => (TW.b.almacen ? TPOS.almacen[0] : TPOS.casas[0]) + (rnd() - .5) * .03;
function workTrip(v, p) {
  const o = v.trip; v.dir = v.side || 1; v.w = (v.w || 0) + 1;
  if (o.k === 'paseo') { if (v.w === 30) emote(v, p.job === 'sabio' ? 'idea' : 'note'); if (v.w > 110) { endTrip(v); v.to = goal(p) } return { blink: v.w % 30 < 2 } }
  const turn = WORK[p.job], rot = turn[Math.floor(v.w / 3) % turn.length];
  if (v.w % (turn.length * 3) === 6) { chips(v, o.k === 'bush' ? '#e0463a' : CHIP[p.job]); o.shake = 4 }
  if (v.w > 100) { if (o.k === 'tree') o.fall = .01; else o.grow = 0; endTrip(v); v.pack = true; v.to = depot() }
  return { rot };
}
function liveOne(v, p, wide, night) {
  const deep = v.trip ? 1 : 0, dx = v.to - v.x, sp = (v.z > .5 ? 1.9 : 2.4) / wide; v.n++;
  if (v.z !== deep) v.z = clamp(v.z + (deep ? .04 : -.04), 0, 1);
  if (v.trip && v.z === 1 && Math.abs(dx) <= sp) { v.x = v.to; return workTrip(v, p) }
  if (v.z !== deep && Math.abs(dx) <= sp) return { legs: [1, 0, 2, 0][Math.floor(v.n / 2) % 4], pack: v.pack };
  if (Math.abs(dx) > sp) { v.dir = Math.sign(dx); v.x += v.dir * sp; return { legs: [1, 0, 2, 0][Math.floor(v.n / 2) % 4], bob: Math.floor(v.n / 2) % 2, pack: v.pack } }
  v.x = v.to;
  if (v.pack) { v.pack = false; v.to = goal(p); emote(v, 'heart'); return {} }
  // de noche la mayoría duerme en su puesto; la guardia y los que tienen turno siguen
  if (night && p.job !== 'guardia' && p.id % 3) { if (v.n % 90 === p.id) emote(v, 'zz'); return { sleep: true } }
  if (TW.cheer > 0 && v.n % 40 < 12) return { bob: Math.floor(v.n / 3) % 2 * 3, rot: -20 };
  if (TW.food <= 0 && rnd() < .006) emote(v, 'food');
  if (v.n - v.t0 > 130 + p.id * 9) {
    v.t0 = v.n; const trip = rnd() < .5 && findTrip(v, p);
    if (trip) { v.trip = trip; trip.busy = p.id; v.w = 0; v.side = rnd() < .5 ? 1 : -1; v.to = clamp(trip.x - (trip.k === 'paseo' ? 0 : v.side * (trip.k === 'rock' ? 32 : 26) / wide), .02, .98) }
    else if (PACK[p.job] && rnd() < .5) { v.pack = true; v.to = depot() } else v.to = goal(p);
    return {};
  }
  const turn = WORK[p.job], rot = turn[Math.floor(v.n / 3) % turn.length];
  if (p.job === 'guardia') v.dir = p.id % 2 ? 1 : -1; if (p.job === 'arquero') v.dir = 1;
  if (CHIP[p.job] && v.n % (turn.length * 3) === 6) chips(v, CHIP[p.job]);
  if (p.job === 'arquero' && v.n % 34 === 0 && v.x < .49) spawnFx('flecha', v.x, pix(['K.....S', 'TTTTTTS', 'K.....S']), 500, `--far:${Math.round((.498 - v.x) * wide)}px`);
  if (p.job === 'sabio' && rnd() < .004) emote(v, 'idea');
  if (rnd() < .0008) emote(v, 'note');
  return { rot, bob: rot < -20 ? 1 : 0 };
}
setInterval(() => {
  if (!TW) return; const wide = C.home.w, list = TW.pop.slice(0, Math.floor(wide / 65)), col = LN ? LN.color : PAL.B, night = dimNow() > .4;
  for (const [id, v] of folk) if (!list.some(p => p.id === id)) { endTrip(v); v.el.remove(); folk.delete(id) }
  for (const p of list) {
    let v = folk.get(p.id);
    if (!v) { const el = document.createElement('div'), x = goal(p); el.className = 'ald'; $('gente').append(el); v = { el, x, to: x, n: p.id * 7, t0: p.id * 7, dir: p.id % 2 ? 1 : -1, job: p.job, z: 0, trip: null }; folk.set(p.id, v) }
    if (v.job !== p.job) { endTrip(v); v.job = p.job; v.pack = false; v.to = goal(p); emote(v, 'note') }
    const o = liveOne(v, p, wide, night), lv = Pueblo.lvOf(p); o.blink = v.n % 46 < 2;
    const key = [o.legs, o.rot, o.pack, o.sleep, o.blink, p.job, lv, col, !!p.hero].join();
    if (key !== v.key) { v.key = key; v.el.innerHTML = villager(p, col, o); v.el.classList.toggle('hero', !!p.hero); v.el.dataset.tip = `${p.hero ? 'Héroe ' : ''}${p.n} · ${Pueblo.JOBS[p.job].n} nivel ${lv}` }
    const back = v.z > .5; if (back !== !!v.back) { v.back = back; $(back ? 'lejos' : 'gente').append(v.el) } // detrás de los edificios
    const size = 1 - .32 * v.z, tr = `translate(${Math.round(v.x * wide) - 19}px,${-(o.bob || 0) * 2 - Math.round(22 * v.z)}px) scale(${(v.dir * size).toFixed(2)},${size.toFixed(2)})`; if (tr !== v.tr) { v.tr = tr; v.el.style.transform = tr }
  }
}, 80);

/* ---------- tamaño del terreno ---------- */
let compact = localStorage.getItem('terrenoCompacto') === '1';
const landUI = () => { $('tLand').textContent = 'Terreno: ' + (compact ? 'compacto' : 'completo') }; landUI(); api.send('compact', compact);
$('tLand').onclick = () => { compact = !compact; localStorage.setItem('terrenoCompacto', compact ? '1' : '0'); landUI(); api.send('compact', compact) };

api.on('world', d => { if (!d.S || !d.S.town) return; TW = d.S.town; townEra = d.S.era; drawTown(); if ($('town').classList.contains('on')) drawPanel() });
$('bPoblado').addEventListener('click', () => { if (TW) drawPanel() });
