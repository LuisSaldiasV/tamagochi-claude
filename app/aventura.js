// Pestañas del panel «Poblado»: héroes, investigación, misiones, comercio y alianza. Las reglas están en pueblo.js.
let tab = 'gente', lastMore = '', bossT = null;
const TABS = { gente: 'Gente', heroes: 'Héroes', ciencia: 'Investigación', misiones: 'Misiones', comercio: 'Comercio', alianza: 'Alianza' };
const order = d => toPet(Object.assign({ type: 'townDo' }, d));
const btn = (txt, d, off) => `<button data-o="${encodeURIComponent(JSON.stringify(d))}" ${off ? 'disabled' : ''}>${txt}</button>`;
const line = (txt, b = '') => `<div class="tr"><span>${txt}</span>${b}</div>`;
const bar = (n, of, c = '') => `<div class="pb ${c}"><b style="width:${Math.min(100, 100 * n / of)}%"></b></div>`;
const low = k => Pueblo.RES[k].toLowerCase();

const VIEW = {
  heroes(t) {
    const rank = v => `<small>${Pueblo.JOBS[v.job].n} nv ${Pueblo.lvOf(v)}</small>`, max = Pueblo.maxHeroes(t);
    const h = t.pop.filter(v => v.hero), c = t.pop.filter(v => !v.hero && Pueblo.soldier(v) && Pueblo.lvOf(v) >= Pueblo.HERO_LEVEL);
    const gear = v => Object.entries(Pueblo.GEAR).map(([k, g]) => {
      const q = Pueblo.gearCost(v.hero[k]), full = v.hero[k] > townEra;
      return line(`${g.n} <small>nv ${v.hero[k]} · ${g.d}</small>`, btn(full ? 'Máx.' : `${q.wood} mad ${q.stone} pie`, { op: 'forge', id: v.id, k }, full || t.wood < q.wood || t.stone < q.stone));
    }).join('');
    return `<h4>Héroes ${h.length}/${max}</h4>` + (h.map(v => line(`<b>${v.n}</b> ${rank(v)}`) + gear(v)).join('') || '<p>Todavía no tienes héroes. Un héroe vale por dos y puede llevar equipo.</p>')
      + '<h4>Candidatos</h4>' + (c.map(v => line(v.n + ' ' + rank(v), btn(`Nombrar héroe (${Pueblo.HERO_FOOD} comida)`, { op: 'hero', id: v.id }, h.length >= max || t.food < Pueblo.HERO_FOOD))).join('') || `<p>Entrena un soldado hasta el nivel ${Pueblo.HERO_LEVEL}.</p>`);
  },
  ciencia(t) {
    const row = ([k, x]) => line(`${x.n} <small>${x.d}</small>`, Pueblo.has(t, k) ? '<span class="good">Lista</span>' : btn(x.era > townEra ? 'Otra época' : x.c + ' ideas', { op: 'tech', k }, x.era > townEra || t.ideas < x.c));
    return '<p>Los sabios juntan ideas para investigar.</p>' + ERAS.map((e, i) => `<h4>${e}</h4>` + Object.entries(Pueblo.TECH).filter(([, x]) => x.era === i).map(row).join('')).join('');
  },
  misiones(t) {
    return '<p>Tres por día. Cada una da materiales y $5. La última que cobres da $10 extra.</p>'
      + t.day.m.map((m, i) => line(`${Pueblo.QUEST[m.k].n} <small>${Math.floor(m.n)}/${m.goal}</small>`, m.paid ? '<span class="good">Cobrada</span>' : btn('Cobrar', { op: 'claim', i }, m.n < m.goal)) + bar(m.n, m.goal)).join('');
  },
  comercio(t) {
    const all = (LN ? LN.peers : []).flatMap(p => p.offers.map(o => ({ p, o })));
    return '<h4>Tus ofertas</h4>' + (t.offers.map(o => line(`${o.gn} ${low(o.give)} por ${o.wn} ${low(o.want)}`, btn('Cancelar', { op: 'cancel', id: o.id }))).join('') || '<p>Lo que ofreces queda apartado hasta que se venda o lo canceles.</p>')
      + '<h4>Ofertas de tus amigos</h4>' + (all.map(({ p, o }) => line(`<b>${safe(p.name)}</b> da ${o.gn} ${low(o.give)} por ${o.wn} ${low(o.want)}`, btn('Comprar', { op: 'buy', id: p.id, o }, t[o.want] < o.wn))).join('') || `<p>${LN && LN.on ? 'Nadie ofrece nada por ahora.' : 'Conéctate en «Amigos» para comerciar.'}</p>`);
  },
  alianza(t) {
    const peers = LN ? LN.peers : [], s = LN ? LN.social : { others: 0, d: '' }, b = Pueblo.bossOf(t.boss.d), pw = Pueblo.power(t, townEra), food = Pueblo.bossFood(t);
    const left = t.boss.dead ? 0 : Math.max(0, b.hp - t.boss.n - (s.d === t.boss.d ? s.others : 0)), wait = Math.ceil((Pueblo.BOSS_WAIT - (Date.now() - t.boss.last)) / 60000);
    const hit = btn(!pw.atk ? 'Necesitas soldados' : wait > 0 ? `Descansan ${wait} min` : `Atacar (${food} comida)`, { op: 'boss' }, !pw.atk || wait > 0 || t.food < food);
    const me = { id: '', name: (LN && LN.name) || 'Tú', ali: LN ? LN.ali : '', s: Pueblo.score(t.pop.length, pw.atk + pw.def, townEra) };
    const rank = [me, ...peers.map(p => ({ ...p, s: Pueblo.score(p.pop, p.pow, p.era) }))].sort((x, y) => y.s - x.s), mates = me.ali ? peers.filter(p => p.ali === me.ali) : [];
    return `<h4>Jefe de hoy: ${b.n}</h4>` + bar(left, b.hp, 'hp') + line(`<small>Vida ${left}/${b.hp} · tu daño ${t.boss.n}</small>`, t.boss.dead ? '<span class="good">Derrotado</span>' : hit)
      + '<h4>Ranking de conectados</h4>' + rank.map((p, i) => line(`${i + 1}. ${p.id ? safe(p.name) : `<b>${safe(p.name)}</b>`} ${p.ali ? `<small>[${safe(p.ali)}]</small>` : ''}`, `<span>${p.s} pts</span>`)).join('')
      + '<h4>Enviar ayuda a un aliado</h4>' + (mates.map(p => line(safe(p.name), Object.keys(Pueblo.RES).map(k => btn('50 ' + low(k), { op: 'aid', id: p.id, k }, t[k] < 50)).join(' '))).join('') || '<p>Guarden todos el mismo nombre de alianza. Cada aliado conectado da +5% de producción (máximo 15%).</p>');
  }
};

function drawMore() {
  const g = tab === 'gente'; $('tCols').style.display = g ? '' : 'none'; $('tMore').style.display = g ? 'none' : '';
  $('tForm').style.display = tab === 'comercio' ? 'flex' : 'none'; $('aForm').style.display = tab === 'alianza' ? 'flex' : 'none';
  if (g) return; const h = VIEW[tab](TW); if (h !== lastMore) { lastMore = h; $('tMore').innerHTML = h }
}
function drawTabs() { $('tTabs').innerHTML = Object.entries(TABS).map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('') }
drawTabs();
$('tTabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  tab = b.dataset.tab; lastMore = ''; $('tMsg').textContent = ''; drawTabs(); if (tab === 'alianza' && LN) $('aName').value = LN.ali; if (TW) drawMore();
});
// con pointerdown: las cifras cambian a cada rato y un redibujo a medio clic lo perdería
$('tMore').addEventListener('pointerdown', e => { const b = e.target.closest('[data-o]'); if (b && !b.disabled && e.button === 0) order(JSON.parse(decodeURIComponent(b.dataset.o))) });
$('oGive').innerHTML = $('oWant').innerHTML = Object.entries(Pueblo.RES).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
$('oGive').value = 'wood'; $('oWant').value = 'stone';
$('oPost').onclick = () => order({ op: 'offer', give: $('oGive').value, gn: +$('oGn').value, want: $('oWant').value, wn: +$('oWn').value });
$('aSave').onclick = () => { lan({ op: 'profile', ali: $('aName').value }); $('tMsg').textContent = 'Alianza guardada.' };

/* ---------- el jefe aparece en la franja cuando lo atacas ---------- */
const BOSS_ART = ['.B.......B.', '.BB.....BB.', '..BBBBBBB..', '.BBxBBBxBB.', '.BBBBBBBBB.', 'BBBKWKWKBBB', 'BBBBBBBBBBB', '.BB.BBB.BB.', '.BB.....BB.'];
api.on('world', d => {
  if (d.log && $('town').classList.contains('on')) $('tMsg').textContent = d.log;
  if (!d.bossHit || !TW) return; const b = Pueblo.bossOf(TW.boss.d);
  $('jefe').innerHTML = `<div class="jf">${pix(BOSS_ART, { B: b.c })}</div><div class="jd">-${d.bossHit}</div>`; clearTimeout(bossT); bossT = setTimeout(() => $('jefe').innerHTML = '', 6000);
});
