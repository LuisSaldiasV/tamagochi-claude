const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const P = require('./pueblo');
const rich = t => { t.food = t.wood = t.stone = P.store(t); return t };

test('el poblado inicial come, produce y crece hasta llenar las casas', () => {
  const t = P.fresh(); assert.ok(P.flow(t).food > 0); const r = P.advance(t, 60);
  assert.equal(t.pop.length, P.cap(t)); assert.equal(r.born.length, 2); assert.equal(new Set(t.pop.map(v => v.n)).size, 4); assert.ok(t.wood > 30);
});
test('construir cobra, respeta la época y el almacén', () => {
  const t = P.fresh(); assert.equal(P.build(t, 'casas', 0), ''); assert.equal(t.wood, 0); assert.equal(P.cap(t), 6);
  assert.equal(P.build(t, 'casas', 0), 'Máximo de esta época'); assert.equal(P.build(t, 'casas', 1), 'Faltan materiales'); assert.equal(P.build(t, 'toString', 1), 'No existe');
  t.b.muralla = 5; assert.equal(P.blocked(rich(t), 'muralla', 4), 'Falta almacén');
});
test('todo llega al nivel máximo si se sube el almacén', () => {
  const t = P.fresh(); for (let i = 0; i < 10; i++) for (const k of ['almacen', ...Object.keys(P.BLD).filter(k => k !== 'almacen')]) if (t.b[k] < 10) assert.equal(P.build(rich(t), k, 4), '', k);
  assert.ok(Object.values(t.b).every(n => n === 10));
});
test('entrenar exige cuartel y su nivel pone el tope', () => {
  const t = P.fresh(); assert.match(P.assign(t, 1, 'guerrero'), /cuartel/); t.b.cuartel = 1; assert.equal(P.assign(t, 2, 'guerrero'), '');
  const a = P.power(t, 0).atk; P.advance(t, 120); assert.equal(P.lvOf(t.pop[1]), 2); assert.ok(P.power(t, 0).atk > a);
  t.b.cuartel = 2; P.advance(t, 120); assert.equal(P.lvOf(t.pop[1]), 4);
});
test('con hambre nadie muere y se puede recuperar', () => {
  const t = P.fresh(); t.b.cuartel = 1; t.pop.forEach(v => P.assign(t, v.id, 'guardia')); t.food = 0; P.advance(t, 60);
  assert.equal(t.food, 0); assert.equal(t.pop.length, 2); assert.equal(P.lvOf(t.pop[0]), 0); t.pop.forEach(v => P.assign(t, v.id, 'campo')); P.advance(t, 30); assert.ok(t.food > 0);
});
test('la defensa decide el ataque de los lobos', () => {
  const seq = (...a) => () => a.shift(), t = P.fresh(); assert.match(P.event(t, 0, seq(0, .5)), /no alcanzó/); assert.ok(t.food < 40);
  t.b.muralla = 5; assert.match(P.event(t, 0, seq(0, .5)), /los echó/);
});
test('los eventos nunca dejan el poblado en un estado inválido', () => {
  const t = P.fresh(); for (let i = 0; i < 2000; i++) { assert.ok(P.event(t, i % 5)); P.step(t, 1); for (const k of ['food', 'wood', 'stone']) assert.ok(t[k] >= 0 && t[k] <= P.store(t)); assert.ok(t.pop.length <= P.cap(t)) }
});

// Carga los guiones reales de cada ventana con una página simulada, sin abrir Electron.
function page(html, saved) {
  const src = fs.readFileSync(path.join(__dirname, html), 'utf8'), ids = new Map(), on = {}, sent = [], iv = [], store = new Map(saved ? [['clawdito-app', JSON.stringify(saved)]] : []);
  const el = () => { const c = new Set(), h = {}; return { style: { setProperty() { } }, dataset: {}, h, innerHTML: '', textContent: '', value: '', classList: { add: x => c.add(x), remove: x => c.delete(x), contains: x => c.has(x), toggle: (x, f) => (f ?? !c.has(x)) ? c.add(x) : c.delete(x) }, addEventListener: (k, f) => (h[k] = h[k] || []).push(f), append() { }, remove() { }, insertAdjacentHTML() { }, querySelector: el, querySelectorAll: () => [], getBoundingClientRect: () => ({}), getContext: () => new Proxy({}, { get: () => () => { } }) } };
  const cfg = { ds: [{ x: 0, y: 0, w: 1920, h: 1080, floor: 1040 }], home: { x: 100, y: 932, w: 600, h: 108 } };
  const g = { console, JSON, Math, Date, performance, innerHeight: 108, location: { reload() { } }, addEventListener() { }, requestAnimationFrame() { }, setTimeout: () => 0, clearTimeout() { }, clearInterval() { }, setInterval: f => iv.push(f), localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    api: { send: (c, d) => sent.push([c, d]), sync: c => c === 'cfg' ? cfg : { x: 0, y: 0 }, on: (c, f) => (on[c] = on[c] || []).push(f) } };
  const known = new Set([...src.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  g.document = { createElement: el, addEventListener() { }, querySelectorAll: () => [], body: el(), activeElement: null, getElementById: id => { if (!known.has(id)) return null; if (!ids.has(id)) ids.set(id, el()); return ids.get(id) } };
  vm.createContext(g); for (const m of src.matchAll(/<script src="([^"]+)"/g)) vm.runInContext(fs.readFileSync(path.join(__dirname, m[1]), 'utf8'), g, { filename: m[1] });
  return { sent, iv, run: s => vm.runInContext(s, g), emit: (c, d) => (on[c] || []).forEach(f => f(d)), id: i => g.document.getElementById(i), store };
}
test('monito: una partida antigua gana poblado y conserva lo suyo', () => {
  const w = page('pet.html', { last: Date.now() - 3600e3, coins: 77, era: 1, builds: [], floor: [], mem: [], graf: [], poops: [], tr: { constructor: 1, artista: 1, travieso: 1, gloton: 1, flojo: 1 } });
  assert.ok(w.run('S.coins') >= 77); assert.equal(w.run('S.town.pop.length'), 4);
  w.emit('ev', { type: 'townBuild', k: 'casas' }); assert.equal(w.run('S.town.b.casas'), 2);
  w.emit('ev', { type: 'townJob', id: 1, job: 'mina' }); assert.equal(w.run('S.town.pop[0].job'), 'mina');
  const f = w.run('townT -= 60000; S.town.stone'); w.iv.forEach(f => f()); assert.ok(w.run('S.town.stone') > f); w.run('pushWorld()');
  assert.equal(JSON.parse(w.store.get('clawdito-app')).town.b.casas, 2); assert.equal(w.sent.filter(s => s[0] === 'toHome').pop()[1].town.pop, 4);
});
test('fondo: el leñador tala un árbol, este cae, deja un tocón y vuelve a crecer', () => {
  const pet = page('pet.html'), w = page('home.html'); w.emit('world', JSON.parse(JSON.stringify((pet.run('pushWorld()'), pet.sent.filter(s => s[0] === 'toHome').pop()[1])))); w.run('dimNow = () => 0; 1');
  w.run("TW.pop = TW.pop.slice(0, 1); TW.pop[0].job = 'bosque'"); w.iv.forEach(f => f());
  w.run("{ const v = [...folk.values()][0], o = findTrip(v, TW.pop[0]); v.trip = o; o.busy = 1; v.w = 0; v.side = 1; v.to = o.x; globalThis.arbol = o }"); const seen = new Set();
  for (let i = 0; i < 2600; i++) { w.iv.forEach(f => f()); const s = w.run("[...folk.values()][0].pack ? 'carga' : arbol.fall ? 'cae' : arbol.grow < .15 ? 'tocon' : ''"); if (s) seen.add(s); if (w.run('arbol.fall > 0')) seen.add('cae'); if (w.run('arbol.grow < .15')) seen.add('tocon') }
  assert.deepEqual([...seen].sort(), ['cae', 'carga', 'tocon']); assert.ok(w.run('THINGS.every(o => !o.busy || [...folk.values()].some(v => v.trip === o))'));
  w.emit('world', JSON.parse(JSON.stringify(pet.sent.filter(s => s[0] === 'toHome').pop()[1]))); w.run('TW.pop = []'); w.iv.forEach(f => f()); assert.ok(w.run('THINGS.every(o => !o.busy)'));
});
test('monito: las obras de una partida antigua se mudan a su lugar', () => {
  const w = page('pet.html', { builds: [{ e: 0, x: .5, p: 40 }, { e: 1, x: .7, p: 3 }] }); assert.deepEqual(JSON.parse(w.run('JSON.stringify(S.builds.map(b => [b.x, b.p]))')), [[.245, 40], [.685, 3]]);
});
test('monito: el poblado avanza con la app cerrada', () => {
  const t = P.fresh(), w = page('pet.html', { last: Date.now() - 3 * 3600e3, town: t }); assert.equal(w.run('S.town.pop.length'), 4);
});
test('casa: dibuja panel, edificios y aldeanos con lo que manda el monito', () => {
  const pet = page('pet.html'), w = page('home.html'); pet.run('S.town.b.cuartel = 1; pushWorld()'); const d = JSON.parse(JSON.stringify(pet.sent.filter(s => s[0] === 'toHome').pop()[1]));
  w.emit('world', d); w.id('bPoblado').onclick(); w.id('bPoblado').h.click.forEach(f => f());
  assert.match(w.id('tRes').innerHTML, /Comida <b>40/); assert.match(w.id('tPeople').innerHTML, /Tito/); assert.match(w.id('tBld').innerHTML, /Cuartel/); assert.match(w.id('tback').innerHTML, /svg/);
  w.iv.forEach(f => f()); assert.equal(w.run('folk.size'), 2);
  const skins = w.run("Object.keys(Pueblo.JOBS).map(job => villager({ id: 1, job, xp: {} }, '#d97757'))"); assert.equal(new Set(skins).size, 7); assert.ok(skins.every(s => !s.includes('undefined') && !s.includes('#000"')));
  assert.ok(w.run("Object.values(SKIN).every(s => s.hat.every(r => r.length === 12) && s.tool.every(r => r.length === 5))"));
  const before = w.run('grass.length'); w.emit('cfg', { ds: [], home: { x: 0, y: 0, w: 1500, h: 108 } }); assert.equal(w.run('SW'), 500); assert.ok(w.run('grass.length') > before); assert.ok(w.sent.some(s => s[0] === 'tall' && s[1] === true));
});
test('casa: avisa de la versión nueva y la instala al hacer clic', () => {
  const w = page('home.html'), b = w.id('bUpd'); w.emit('update', { s: 'hay', v: '1.4.0', p: 0 }); assert.equal(b.textContent, 'Actualizar'); assert.equal(b.style.display, ''); assert.match(w.id('banner').textContent, /1\.4\.0/);
  b.onclick(); assert.deepEqual(w.sent.pop(), ['update', 'install']); w.emit('update', { s: 'baja', v: '1.4.0', p: 30 }); assert.equal(b.textContent, 'Bajando 30%'); w.emit('update', { s: 'aldia', v: '', p: 0 }); assert.equal(b.style.display, 'none');
});
test('aldeanos y edificios: los dibujos calzan y los puestos no se enciman', () => {
  const w = page('home.html');
  assert.ok(w.run("Object.values(TSPR).every(m => m.every(r => r.length === m[0].length))"));
  const spots = JSON.parse(w.run('JSON.stringify([...Object.values(TPOS).flat(), ...BSPOT])')).sort((a, b) => a - b); spots.slice(1).forEach((x, i) => assert.ok(x - spots[i] > .024, spots[i] + ' y ' + x));
  assert.ok(!/undefined|NaN/.test(w.run("[0, 1, 2, 3, 4].map(e => Object.keys(TSPR).map(k => pix(edge(TSPR[k]), townPal(e, .4))).join('')).join('')")));
});
test('aldeanos: trabajan, cargan, duermen y celebran sin salirse del mapa', () => {
  const pet = page('pet.html'), w = page('home.html'); pet.run("Object.keys(S.town.b).forEach(k => S.town.b[k] = 4); S.town.pop = Object.keys(Pueblo.JOBS).map((job, i) => ({ ...S.town.pop[0], id: i + 1, n: 'A' + i, job, xp: {} })); pushWorld()");
  w.emit('world', JSON.parse(JSON.stringify(pet.sent.filter(s => s[0] === 'toHome').pop()[1])));
  for (const dim of [0, .5]) for (const cheer of [0, 5]) { w.run(`dimNow = () => ${dim}; TW.cheer = ${cheer}; 1`); for (let i = 0; i < 900; i++) w.iv.forEach(f => f()) }
  assert.ok(w.run('[...folk.values()].every(v => v.x > 0 && v.x < 1 && !/undefined|NaN/.test(v.tr + v.el.innerHTML))')); assert.equal(w.run('folk.size'), 7);
  for (const s of ['{ sleep: true }', '{ pack: true }', '{ legs: 1 }', '{ rot: -30 }']) assert.ok(!/undefined|NaN/.test(w.run(`Object.keys(SKIN).map(job => villager({ id: 1, job, xp: {} }, '#d97757', ${s})).join('')`)));
});
test('investigar cobra ideas, exige época y mejora la producción', () => {
  const t = P.fresh(), f = P.rate(t, t.pop[0]); assert.match(P.research(t, 'riego', 0), /ideas/); t.ideas = 500; assert.equal(P.research(t, 'riego', 0), ''); assert.equal(t.ideas, 485);
  assert.ok(Math.abs(P.rate(t, t.pop[0]) / f - 1.2) < 1e-9); assert.match(P.research(t, 'riego', 0), /Ya/); assert.match(P.research(t, 'robots', 0), /época/); assert.match(P.research(t, 'constructor', 4), /existe/);
  const s = P.fresh(); P.assign(s, 2, 'sabio'); P.advance(s, 60); assert.ok(s.ideas > 15);
});
test('héroes: requisitos, cupo, equipo y fuerza', () => {
  const t = P.fresh(); t.b.cuartel = 2; t.food = t.wood = t.stone = 100; t.pop.forEach(v => P.assign(t, v.id, 'guerrero')); assert.match(P.promote(t, 1), /nivel/);
  t.pop.forEach(v => v.xp.guerrero = 60); const a = P.power(t, 0).atk; assert.equal(P.promote(t, 1), ''); assert.ok(P.power(t, 0).atk > a); t.food = 100; assert.match(P.promote(t, 2), /cuartel/);
  const b = P.power(t, 0).atk; assert.equal(P.forge(t, 1, 'arma', 0), ''); assert.ok(P.power(t, 0).atk > b); assert.match(P.forge(t, 1, 'arma', 0), /época/); assert.match(P.forge(t, 2, 'arma', 4), /puede/);
});
test('misiones: tres distintas por día, se cobran una vez', () => {
  for (let i = 1; i < 29; i++) { const t = P.fresh(); P.newDay(t, '2026-02-' + String(i).padStart(2, '0'), 0); assert.equal(new Set(t.day.m.map(m => m.k)).size, 3); assert.ok(!t.day.m.some(m => m.k === 'entrenar')) }
  const t = P.fresh(); P.newDay(t, '2026-12-16', 0); assert.equal(P.claim(t, 0), 0); t.day.m.forEach(m => P.track(t, m.k, 1e6)); assert.deepEqual([0, 1, 2, 2, 9].map(i => P.claim(t, i)), [5, 5, 15, 0, 0]);
  const d = t.day; P.newDay(t, '2026-12-16', 0); assert.equal(t.day, d); P.newDay(t, '2026-12-17', 0); assert.notEqual(t.day, d);
});
test('jefe: espera, comida, premio único y solo a quien participó', () => {
  const t = P.fresh(); P.newDay(t, '2026-12-16', 0); assert.match(P.hitBoss(t, 0, 1e9).why, /soldados/); t.b.cuartel = 1; P.assign(t, 1, 'guerrero'); const hp = P.bossOf('2026-12-16').hp;
  assert.equal(P.bossCheck(t, hp, true), 0); t.boss.dead = false; const r = P.hitBoss(t, 0, 1e9, () => .5); assert.equal(r.dmg, 3); assert.match(P.hitBoss(t, 0, 1e9 + 1000).why, /descansa/);
  assert.equal(P.bossCheck(t, hp - 4, false), 0); assert.equal(P.bossCheck(t, hp - 3, false), 20); assert.equal(P.bossCheck(t, hp, true), 0);
});
test('comercio: aparta, vende, cancela y valida', () => {
  const t = P.fresh(); assert.equal(P.offer(t, 'wood', 30, 'stone', 20), ''); assert.equal(t.wood, 0); assert.match(P.offer(t, 'wood', 1, 'stone', 1), /suficiente/); assert.match(P.offer(t, 'food', -5, 'stone', 1), /válida/); assert.match(P.offer(t, 'pop', 1, 'stone', 1), /distintos/);
  const id = t.offers[0].id; assert.ok(P.sold(t, id)); assert.equal(t.stone, 30); assert.equal(P.sold(t, id), null); P.offer(t, 'stone', 10, 'wood', 1); P.cancel(t, t.offers[0].id); assert.equal(t.stone, 30);
});
test('un poblado de la versión anterior se completa solo', () => {
  const t = P.fresh(); for (const k of ['ideas', 'tech', 'offers', 'day', 'boss', 'ally']) delete t[k]; t.b.casas = 2;
  const w = page('pet.html', { last: Date.now() - 3600e3, town: t }); assert.equal(w.run('S.town.b.casas'), 2); assert.equal(w.run('S.town.day.m.length'), 3); assert.equal(w.run('S.town.tech.length'), 0);
});
test('ventanas: todas las pestañas y órdenes del panel funcionan juntas', () => {
  const pet = page('pet.html'), w = page('home.html'), sync = () => { pet.run('pushWorld()'); w.emit('world', JSON.parse(JSON.stringify(pet.sent.filter(s => s[0] === 'toHome' && s[1].S).pop()[1]))) };
  const o = d => pet.emit('ev', { type: 'townDo', ...d }), id = '00000000-0000-0000-0000-000000000001', of = { id: 5, give: 'stone', gn: 20, want: 'wood', wn: 10 };
  pet.run("S.town.b.cuartel = 2; S.town.b.almacen = 3; S.town.food = S.town.wood = S.town.stone = 300; S.town.ideas = 50; S.town.pop[0].job = 'guerrero'; S.town.pop[0].xp.guerrero = 60");
  w.emit('lan', { on: true, name: 'Ana', color: '#d97757', ali: 'Norte', colors: [], at: null, guests: [], social: { d: '', others: 0, allies: 1 }, peers: [{ id, name: 'Beto', color: '#5fb3e8', hat: 0, era: 0, pop: 2, pow: 5, ali: 'Norte', offers: [of] }] });
  sync(); w.id('town').classList.add('on'); const see = t => { w.run(`tab = '${t}'; lastMore = ''; drawMore()`); const h = w.id('tMore').innerHTML; assert.ok(!/undefined|NaN/.test(h), t); return h };
  assert.match(see('heroes'), /Nombrar héroe/); assert.match(see('ciencia'), /Riego/); assert.match(see('misiones'), /Cobrar/); assert.match(see('comercio'), /Beto.*20 piedra por 10 madera/); assert.match(see('alianza'), /Jefe de hoy.*Atacar.*Ranking.*Beto.*50 madera/s);
  o({ op: 'hero', id: 1 }); o({ op: 'forge', id: 1, k: 'arma' }); o({ op: 'tech', k: 'riego' }); o({ op: 'boss' });
  assert.equal(pet.run('S.town.pop[0].hero.arma'), 1); assert.ok(pet.run('S.town.boss.n') > 0); assert.ok(pet.run("Pueblo.has(S.town, 'riego')"));
  const wood = pet.run('S.town.wood'); o({ op: 'buy', id, o: of }); assert.equal(pet.run('S.town.wood'), wood - 10); pet.emit('ev', { type: 'bought', o: of, ok: false, why: 'vendido' }); assert.equal(pet.run('S.town.wood'), wood);
  o({ op: 'aid', id, k: 'wood' }); pet.emit('ev', { type: 'aided', k: 'wood', n: 50, ok: false }); assert.equal(pet.run('S.town.wood'), wood);
  pet.emit('ev', { type: 'social', d: pet.run('S.town.boss.d'), others: 5000, dead: false, allies: 2 }); assert.ok(pet.run('S.town.boss.paid')); sync(); assert.match(see('heroes'), /Arma/); assert.match(see('alianza'), /Derrotado/);
});
