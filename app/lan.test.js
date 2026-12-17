const test = require('node:test'), assert = require('node:assert'), net = require('net');
const { Lan, address, losesColor } = require('./lan');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(f, ms = 3000) { const end = Date.now() + ms; while (!f()) { if (Date.now() > end) throw new Error('no ocurrió: ' + f); await sleep(10) } }
const times = { beat: 50, lost: 400, grace: 150, act: 0, tcp: 500 };
let port = 48100;
// Solo el primero de la lista es conocido por los demás, como cuando se agrega una IP a mano.
async function group(t, n, o = {}) {
  const base = port; port += n;
  const l = Array.from({ length: n }, (_, i) => new Lan({ name: 'P' + i, colorAt: i + 1, ...(o.profile || {}) }, { port: base + i, bind: '127.0.0.1', broadcast: false, seeds: i ? ['127.0.0.1:' + base] : [], times: { ...times, ...o.times } }));
  t.after(() => l.forEach(x => x.stop()));
  for (const x of l) assert.ok(await x.start());
  await until(() => l.slice(1).every(x => x.peers.has(l[0].me.id) && l[0].peers.has(x.me.id)));
  return l;
}
const raw = (p, s) => new Promise(res => { let b = ''; const c = net.connect(p, '127.0.0.1', () => c.write(s)); c.on('data', d => b += d); c.on('error', () => { }); c.on('close', () => res(b)) });

test('se encuentran y quedan con colores distintos', async t => {
  const [a, b] = await group(t, 2);
  await until(() => a.me.color !== b.me.color);
  assert.equal(a.me.color, '#d97757'); // a lo eligió antes
  await until(() => a.state().peers[0].color === b.me.color);
});
test('visita completa: llegar, actuar, caricia y volver', async t => {
  const [a, b] = await group(t, 2), ev = [];
  a.on('arrived', g => ev.push('llega ' + g.name)); a.on('act', x => ev.push(x.a + ':' + x.txt)); b.on('petted', x => ev.push('caricia ' + x.name)); b.on('visitEnd', w => ev.push('fin ' + w));
  assert.ok((await b.visit(a.me.id)).ok);
  assert.ok((await b.act('decir', 'hola <b>x</b>')).ok);
  assert.ok((await a.petGuest(b.me.id)).ok);
  await sleep(400); assert.equal(a.guests.size, 1); assert.equal(b.at, a.me.id); // se mantiene pasada la gracia
  b.endVisit('vuelve'); await until(() => a.guests.size === 0);
  assert.deepEqual(ev, ['llega P1', 'decir:hola bx/b', 'caricia P0', 'fin vuelve']);
});
test('el dueño de casa puede despedir a la visita', async t => {
  const [a, b] = await group(t, 2); let why; b.on('visitEnd', w => why = w);
  await b.visit(a.me.id); await sleep(200); a.dismiss(b.me.id); await until(() => why); assert.equal(why, 'despedido');
});
test('si la casa se cierra, la visita vuelve; si la visita se cierra, desaparece', async t => {
  const [a, b, c] = await group(t, 3); let why; b.on('visitEnd', w => why = w);
  await b.visit(a.me.id); await until(() => c.peers.has(a.me.id)); await c.visit(a.me.id); assert.equal(a.guests.size, 2);
  await sleep(200); c.stop(); await until(() => a.guests.size === 1); a.stop(); await until(() => why); assert.equal(why, 'perdido');
});
test('la visita se acaba sola por tiempo', async t => {
  const [a, b] = await group(t, 2, { times: { visit: 300 } }); let why; b.on('visitEnd', w => why = w);
  await b.visit(a.me.id); await until(() => why); assert.equal(why, 'tiempo'); await until(() => !a.guests.size);
});
test('la casa recibe cuatro visitas como máximo', async t => {
  const l = await group(t, 6); const r = []; for (const x of l.slice(1)) r.push(await x.visit(l[0].me.id));
  assert.deepEqual(r.map(x => x.ok), [true, true, true, true, false]); assert.equal(r[4].why, 'lleno');
});
test('basura y mensajes de desconocidos no hacen nada', async t => {
  const [a, b] = await group(t, 2), p = a.o.port, m = o => JSON.stringify({ v: 1, id: '00000000-0000-0000-0000-000000000000', ...o }) + '\n';
  assert.match(await raw(p, 'hola\n'), /formato/); assert.match(await raw(p, m({ t: 'act', a: 'hola' })), /fuera/); assert.match(await raw(p, m({ t: 'pet' })), /fuera/);
  assert.equal(await raw(p, 'x'.repeat(9000)), '');
  a.hear(Buffer.from('{'), {}); a.hear(Buffer.from('null'), {});
  await raw(p, m({ t: 'arrive', name: '<img src=x>', color: 'red" onload=', hat: 99, era: 'x' }));
  const g = a.state().guests[0]; assert.equal(g.name, 'img src=x'); assert.equal(g.color, '#d97757'); assert.equal(g.hat, 0); assert.equal(g.era, 0);
  assert.ok((await b.visit(a.me.id)).ok);
});
test('puerto ocupado se informa', async t => {
  const [a] = await group(t, 1); const b = new Lan({}, { port: a.o.port, bind: '127.0.0.1', broadcast: false });
  assert.equal(await b.start(), false); assert.match(b.err, /ocupado/);
});
test('direcciones y desempate de color', () => {
  assert.deepEqual(address('10.0.0.5'), { ip: '10.0.0.5', port: 47800 }); assert.equal(address('algo.cl'), null); assert.equal(address('10.0.0.5:99999'), null);
  const x = { id: 'a', color: 'c', colorAt: 5 }, y = { id: 'b', color: 'c', colorAt: 5 }; assert.ok(losesColor(y, x)); assert.ok(!losesColor(x, y));
});
test('comercio: se vende una vez y un reintento no cobra doble', async t => {
  const [a, b, c] = await group(t, 3), sold = []; a.on('sold', x => sold.push(x.id)); a.setSocial([{ id: 7, give: 'wood', gn: 10, want: 'stone', wn: 5 }, { id: 8, give: 'wood', gn: -1, want: 'stone', wn: 5 }], null);
  await until(() => b.state().peers.find(p => p.id === a.me.id).offers.length === 1); const tx = '00000000-0000-0000-0000-000000000009';
  assert.ok((await b.buy(a.me.id, 7, tx)).ok); assert.ok((await b.buy(a.me.id, 7, tx)).ok); assert.equal((await c.buy(a.me.id, 7)).why, 'vendido'); assert.deepEqual(sold, [7]);
  const old = { id: 7, give: 'wood', gn: 10, want: 'stone', wn: 5 }; a.setSocial([old], null); assert.equal(a.offers.length, 0); a.setSocial([], null); a.setSocial([old], null); assert.equal(a.offers.length, 1);
});
test('ayuda solo entre aliados; jefe y versión se comparten', async t => {
  const [a, b] = await group(t, 2), got = []; a.on('aid', x => got.push(x.k + x.n)); assert.equal((await b.aid(a.me.id, 'wood', 50)).why, 'alianza');
  a.setProfile({ ali: 'Norte' }); b.setProfile({ ali: 'Norte' }); assert.ok((await b.aid(a.me.id, 'wood', 50)).ok); assert.equal((await b.aid(a.me.id, 'wood', 9000)).ok, false); assert.deepEqual(got, ['wood50']);
  const d = '2026-12-16'; a.setSocial([], { d, n: 10 }); b.setSocial([], { d, n: 40 }); b.o.ver = '1.10.0'; a.o.ver = '1.9.0'; await until(() => a.social().others === 40 && a.social().allies === 1 && a.state().newer === '1.10.0');
  assert.equal(b.state().newer, ''); b.stop(); await until(() => a.peers.size === 0); assert.equal(a.social().others, 40);
});
