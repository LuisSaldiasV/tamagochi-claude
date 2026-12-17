// Prueba el modo online contra un puente de mentira con el mismo protocolo del servidor.
// El servidor real se prueba aparte: en la carpeta «servidor», npm test.
const test = require('node:test'), assert = require('node:assert'), { randomUUID } = require('crypto');
const { Lan } = require('./lan'), { Room, newCode, cleanServer, parseInvite } = require('./online');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(f, ms = 3000) { const end = Date.now() + ms; while (!f()) { if (Date.now() > end) throw new Error('no ocurrió: ' + f); await sleep(10) } }

const rooms = new Map(), wire = []; let down = false;
global.WebSocket = class {
  constructor(url) {
    this.url = url; this.id = randomUUID(); this.readyState = 0;
    setTimeout(() => { if (down) return this.onclose(); this.readyState = 1; if (!rooms.has(url)) rooms.set(url, new Set()); rooms.get(url).add(this); this.in('{"k":"hola"}') }, 5);
  }
  in(d) { setTimeout(() => this.readyState === 1 && this.onmessage({ data: d }), 1) }
  send(raw) { if (raw === 'ping') return this.in('pong'); wire.push(raw); const m = JSON.parse(raw); for (const o of rooms.get(this.url)) if (o !== this && (m.to === undefined || m.to === o.id)) o.in(JSON.stringify({ k: 'in', from: this.id, d: m.d })) }
  close() { if (this.readyState !== 1) return; this.readyState = 3; rooms.get(this.url).delete(this); for (const o of rooms.get(this.url)) o.in(JSON.stringify({ k: 'out', from: this.id })); setTimeout(() => this.onclose(), 1) }
};
let port = 48500;
async function player(t, name, room, o = {}) {
  const l = new Lan({ name, room, colorAt: port }, { port: port++, bind: '127.0.0.1', broadcast: false, room: { retry: 20, wait: 300 }, times: { beat: 50, lost: 400, grace: 150, act: 0, tcp: 300 }, ...o });
  t.after(() => l.stop()); assert.ok(await l.start()); return l;
}
const invite = () => 'clawdito.prueba.workers.dev/' + newCode();
const via = (a, b) => (a.state().peers.find(p => p.id === b.me.id) || {}).via;

test('invitaciones: se aceptan escritas de varias formas y se rechaza lo inválido', () => {
  const c = newCode(); assert.match(c, /^([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/); assert.notEqual(c, newCode());
  assert.equal(parseInvite(' https://Clawdito.Ana.workers.dev/' + c.toLowerCase().replace(/-/g, '') + ' ').invite, 'clawdito.ana.workers.dev/' + c);
  for (const x of ['', null, c, 'a.cl/ABC', 'a.cl/' + c + 'A', 'javascript:alert(1)/' + c, 'a.cl:80@b.cl/' + c, 'http://10.0.0.1/' + c]) assert.equal(parseInvite(x), null, x);
  assert.equal(cleanServer('127.0.0.1:8787'), '127.0.0.1:8787');
});
test('cifrado: solo se abre con el mismo código y sin alteraciones', () => {
  const p = parseInvite(invite()), a = new Room(p), b = new Room(p), x = new Room(parseInvite(invite())), s = a.seal({ hola: 1 });
  assert.deepEqual(b.unseal(s), { hola: 1 }); assert.equal(x.unseal(s), null); assert.notEqual(x.room, a.room); assert.ok(!a.url.includes(p.code));
  const bad = Buffer.from(s, 'base64'); bad[bad.length - 1] ^= 1; assert.equal(b.unseal(bad.toString('base64')), null); assert.equal(b.unseal('x'), null);
});
test('online: se encuentran, visitan, comercian y ayudan; el servidor no ve nada', async t => {
  const i = invite(), a = await player(t, 'Anastasia', i), b = await player(t, 'Beto', i), ev = []; wire.length = 0;
  for (const k of ['arrived', 'act', 'sold', 'aid']) a.on(k, () => ev.push(k)); b.on('petted', () => ev.push('petted'));
  await until(() => via(a, b) === 'online' && via(b, a) === 'online'); await until(() => a.me.color !== b.me.color);
  a.setProfile({ ali: 'Norte' }); b.setProfile({ ali: 'Norte' }); a.setSocial([{ id: 1, give: 'wood', gn: 5, want: 'stone', wn: 5 }], { d: '2026-12-16', n: 9 }); b.setSocial([], { d: '2026-12-16', n: 1 }); await until(() => b.social().others === 9);
  assert.ok((await b.visit(a.me.id)).ok); assert.ok((await b.act('hola')).ok); assert.ok((await a.petGuest(b.me.id)).ok); assert.ok((await b.buy(a.me.id, 1)).ok); assert.ok((await b.aid(a.me.id, 'wood', 50)).ok);
  await sleep(400); assert.equal(a.guests.size, 1); assert.equal(b.at, a.me.id); b.endVisit('vuelve'); await until(() => !a.guests.size);
  assert.deepEqual(ev, ['arrived', 'act', 'petted', 'sold', 'aid']); assert.ok(wire.length && !wire.join().includes('Anastasia') && !wire.join().includes('Norte'));
});
test('online: en silencio no se gastan mensajes', async t => {
  const i = invite(), a = await player(t, 'A', i), b = await player(t, 'B', i); await until(() => via(a, b) && via(b, a)); await sleep(150); const n = wire.length; await sleep(400); assert.equal(wire.length, n);
});
test('salas distintas no se ven', async t => { const a = await player(t, 'A', invite()), b = await player(t, 'B', invite()); await sleep(200); assert.equal(a.peers.size + b.peers.size, 0) });
test('por las dos vías aparece una vez, usa LAN y, si falla, sigue online', async t => {
  const i = invite(), a = await player(t, 'A', i), b = await player(t, 'B', i, { seeds: ['127.0.0.1:' + (port - 1)] });
  await until(() => via(a, b) === 'LAN' && via(b, a) === 'LAN' && a.peers.get(b.me.id).conn && b.peers.get(a.me.id).conn); assert.equal(a.state().peers.length, 1);
  a.tcp.close(); assert.ok((await b.visit(a.me.id)).ok); // la LAN no contesta: entra por la sala
  a.udp.removeAllListeners('message'); b.udp.removeAllListeners('message'); await until(() => via(a, b) === 'online' && via(b, a) === 'online'); assert.equal(b.at, a.me.id);
  b.stop(); await until(() => a.peers.size === 0);
});
test('se reconecta sola si el servidor se cae, y salir de la sala desconecta', async t => {
  const i = invite(), a = await player(t, 'A', i), b = await player(t, 'B', i); await until(() => via(a, b) && via(b, a));
  down = true; a.room.ws.close(); await until(() => !a.state().online && !a.peers.size); await sleep(60); down = false; await until(() => via(a, b) && via(b, a));
  b.setRoom(''); await until(() => !a.peers.size && !b.peers.size); assert.equal(b.state().room, ''); assert.equal(b.setRoom('malo'), false);
});
test('si el puerto local está ocupado, igual funciona online', async t => {
  const i = invite(), a = await player(t, 'A', i), b = await player(t, 'B', i, { port: port - 1 }); assert.equal(b.udp, undefined); await until(() => via(a, b) === 'online' && via(b, a) === 'online'); assert.ok((await b.visit(a.me.id)).ok);
});
