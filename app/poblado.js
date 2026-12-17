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
const TSPR = {
  casas: ['..R..', '.RRR.', 'RRRRR', '.WKW.', '.WKW.'], granja: ['Y.Y.Y.Y', 'YVYVYVY', 'DDDDDDD'], aserradero: ['..TTT..', '.TTTTT.', 'DDSSSDD', 'DD...DD'], cantera: ['..S....', '.SSS.S.', 'SSKSSSS'],
  almacen: ['.TTTTT.', 'TTTTTTT', 'DDDKDDD', 'DDDKDDD'], escuela: ['...L...', '.LLLLL.', '.WLWLW.', '.WWKWW.'], cuartel: ['R.....R', 'S.S.S.S', 'SSSSSSS', 'SSSKSSS', 'SSSKSSS'], muralla: ['S.S.S.S.S', 'SSSSSSSSS', 'SSSSSSSSS']
};
// Con los niveles aparecen más casas, más cultivos y otro tramo de muralla
const TPOS = { casas: [.2, .31, .42, .63, .68], granja: [.73, .77, .85], aserradero: [.47], cantera: [.82], almacen: [.26], escuela: [.57], cuartel: [.36], muralla: [.97, .06] };
const copies = { casas: 2, granja: 3, muralla: 5 };
function drawTown() {
  const k = JSON.stringify(TW.b); if (k === lastTown) return; lastTown = k;
  $('tback').innerHTML = Object.entries(TW.b).filter(([, n]) => n).map(([k, n]) => {
    const w = TSPR[k][0].length * (2.6 + .16 * n), art = pix(TSPR[k]);
    return TPOS[k].slice(0, Math.ceil(n / (copies[k] || n))).map(x => `<div class="tb" style="left:calc(${x * 100}% - ${w / 2}px);width:${w}px">${art}</div>`).join('');
  }).join('');
}

/* ---------- aldeanos: cada oficio tiene gorro, ropa y herramienta ---------- */
// J es la ropa y H su detalle (dorado desde el nivel 5). tool: dos columnas a la derecha, de arriba hacia abajo.
const SKIN = {
  campo: { J: '#4f7fc0', hat: ['...YYY...', 'YYYYYYYYY'], tool: ['ST', 'ST', '.T', '.T', '.T', '.T'] },
  bosque: { J: '#b8322a', hat: ['..GGGGG..', '.GGGGGGG.'], tool: ['SS', 'ST', '.T', '.T', '.T', '..'] },
  mina: { J: '#6a6259', hat: ['..OOWOO..', '.OOOOOOO.'], tool: ['SS', 'TS', 'TS', 'T.', 'T.', '..'] },
  sabio: { J: '#6b4fb0', hat: ['....L....', '..LLYLL..'], tool: ['..', '..', 'WW', 'LL', 'WW', '..'] },
  guerrero: { J: '#8c929c', hat: ['W..SSS..W', '.SSSSSSS.'], tool: ['.W', '.W', '.W', 'YY', '.T', '..'] },
  arquero: { J: '#3f7a3a', hat: ['......RR.', '.GGGGGGG.'], tool: ['T.', 'WT', 'WT', 'WT', 'T.', '..'] },
  guardia: { J: '#35507f', hat: ['....R....', '.SSSSSSS.'], tool: ['..', 'LL', 'LY', 'LY', 'LL', 'L.'] }
};
const SHADE = [0, .22, -.2, .38, -.1, .12]; // tono propio de cada uno, para distinguir a dos del mismo oficio
function villager(p, col, o = {}) {
  const s = SKIN[p.job], k = SHADE[p.id % SHADE.length], lv = Pueblo.lvOf(p), e = o.blink ? 'B' : 'E';
  const body = [`..B${e}B${e}B..`, '.BBBBBBB.', 'BJJJJJJJB', '.JJHHHJJ.', o.legs === 1 ? '.B..B..B.' : o.legs === 2 ? '..B.B.B..' : '..B...B..'];
  const rows = [...s.hat, ...body], up = o.swing ? 0 : 1;
  return pix(rows.map((r, i) => r + (s.tool[i - up] || '..')), { B: mix(col, k < 0 ? '#000000' : '#ffffff', Math.abs(k)), J: s.J, H: lv >= 5 ? '#ffd23f' : mix(s.J, '#000000', .35) });
}

/* ---------- aldeanos en la franja (más terreno, más se ven) ---------- */
const folk = new Map();
const WHERE = { campo: .77, bosque: .47, mina: .82, sabio: .57, guerrero: .36, arquero: .4, guardia: .93 };
setInterval(() => {
  if (!TW) return; const wide = C.home.w, list = TW.pop.slice(0, Math.floor(wide / 65)), col = LN ? LN.color : PAL.B;
  for (const [id, v] of folk) if (!list.some(p => p.id === id)) { v.el.remove(); folk.delete(id) }
  for (const p of list) {
    let v = folk.get(p.id);
    if (!v) { const el = document.createElement('div'); el.className = 'ald'; el.dataset.hit = ''; $('gente').append(el); v = { el, x: .2, to: .2, n: p.id * 3, dir: 1 }; folk.set(p.id, v) }
    v.n++; const dx = v.to - v.x, walking = Math.abs(dx) > 3 / wide;
    if (walking) { v.dir = Math.sign(dx); v.x += v.dir * Math.min(3 / wide, Math.abs(dx)) } else if (rnd() < .02) v.to = clamp(WHERE[p.job] + (rnd() - .5) * .18, .05, .97);
    const st = Math.floor(v.n / 2) % 2, blink = v.n % 30 < 2, lv = Pueblo.lvOf(p), key = [walking, st, blink, p.job, lv, col, !!p.hero].join();
    if (key !== v.key) { v.key = key; v.el.innerHTML = villager(p, col, { legs: walking ? 1 + st : 0, swing: !walking && st, blink }); v.el.classList.toggle('hero', !!p.hero); v.el.title = `${p.hero ? 'Héroe ' : ''}${p.n} · ${Pueblo.JOBS[p.job].n} nv ${lv}` }
    v.el.style.left = `calc(${v.x * 100}% - 13px)`; v.el.style.transform = `scaleX(${v.dir})`;
  }
}, 140);

/* ---------- tamaño del terreno ---------- */
let compact = localStorage.getItem('terrenoCompacto') === '1';
const landUI = () => { $('tLand').textContent = 'Terreno: ' + (compact ? 'compacto' : 'completo') }; landUI(); api.send('compact', compact);
$('tLand').onclick = () => { compact = !compact; localStorage.setItem('terrenoCompacto', compact ? '1' : '0'); landUI(); api.send('compact', compact) };

api.on('world', d => { if (!d.S || !d.S.town) return; TW = d.S.town; townEra = d.S.era; drawTown(); if ($('town').classList.contains('on')) drawPanel() });
$('bPoblado').addEventListener('click', () => { if (TW) drawPanel() });
