// Amigos: en la red local cada Clawdito se anuncia por UDP y se visita por TCP, sin servidor central.
// Además puede entrar a una sala online (online.js). Si alguien está por las dos vías, se prefiere la red local.
// Solo usa Node (nada de Electron), para poder probarlo aparte con «npm test».
// Todo lo que llega de la red pasa por las funciones de limpieza antes de llegar a las ventanas.
const dgram = require('dgram'), net = require('net'), os = require('os'), { randomUUID } = require('crypto');
const { EventEmitter } = require('events');
const { Room, newCode, cleanServer, parseInvite } = require('./online');

const PORT = 47800, V = 1, MAX_GUESTS = 4, MAX_PEERS = 50, MAX_BYTES = 4096;
const ACTS = ['hola', 'baile', 'regalo', 'decir'];
const COLORS = ['#d97757', '#5fb3e8', '#4a6fe0', '#9b6bdf', '#ff8fb1', '#e04fc0', '#e0463a', '#f2c832', '#35c2b0', '#4fae5a', '#e8e4dc', '#8d95a3'];
const TIMES = { beat: 3000, lost: 12000, grace: 6000, visit: 5 * 60000, tcp: 3000, act: 300, aid: 2000 };

/* ---------- limpieza ---------- */
const text = (s, n) => typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f<>&"'`]/g, '').trim().slice(0, n) : '';
const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : 0;
const isId = s => typeof s === 'string' && /^[0-9a-f-]{36}$/.test(s);
const card = m => ({ id: m.id, name: text(m.name, 16) || 'Sin nombre', color: COLORS.includes(m.color) ? m.color : COLORS[0], hat: int(m.hat, 12), era: int(m.era, 4), pop: int(m.pop, 99), pow: int(m.pow, 99999), ali: text(m.ali, 16), ver: text(m.ver, 12) });
const RES = ['food', 'wood', 'stone'], good = n => Number.isInteger(n) && n > 0 && n <= 9999;
const offersOf = l => Array.isArray(l) ? l.filter(o => o && Number.isInteger(o.id) && RES.includes(o.give) && RES.includes(o.want) && o.give !== o.want && good(o.gn) && good(o.wn)).slice(0, 3).map(({ id, give, gn, want, wn }) => ({ id, give, gn, want, wn })) : [];
const bossOf = b => b && typeof b.d === 'string' && /^\d{4}-\d\d-\d\d$/.test(b.d) ? { d: b.d, n: int(b.n, 99999), dead: b.dead === true } : { d: '', n: 0, dead: false };
const newer = (a, b) => { const A = a.split('.').map(Number), B = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) > (B[i] || 0); return false };
function parse(buf) {
  try { const m = JSON.parse(buf.toString('utf8')); return m && m.v === V && isId(m.id) ? m : null } catch (e) { return null }
}
// «10.0.0.5» o «10.0.0.5:47801»
function address(s, port = PORT) {
  const [ip, p] = String(s).trim().split(':'), n = p === undefined ? port : Number(p);
  return net.isIPv4(ip) && Number.isInteger(n) && n > 0 && n < 65536 ? { ip, port: n } : null;
}
function broadcasts() {
  const out = new Set();
  for (const a of Object.values(os.networkInterfaces()).flat()) {
    if (a.family !== 'IPv4' || a.internal || a.netmask === '255.255.255.255') continue;
    const m = a.netmask.split('.').map(Number); out.add(a.address.split('.').map((o, i) => (+o & m[i]) | (~m[i] & 255)).join('.'));
  }
  return [...out];
}
// Dos con el mismo color: se lo queda quien lo eligió primero.
const losesColor = (me, p) => me.color === p.color && (me.colorAt > p.colorAt || (me.colorAt === p.colorAt && me.id > p.id));

// Eventos: state (cambió algo visible), arrived, act, petted, visitEnd(motivo), save(perfil)
class Lan extends EventEmitter {
  constructor(profile = {}, o = {}) {
    super();
    this.o = Object.assign({ port: PORT, bind: '0.0.0.0', broadcast: true, seeds: [], ver: '0.0.0' }, o); this.t = Object.assign({}, TIMES, o.times);
    this.me = {
      id: isId(profile.id) ? profile.id : randomUUID(), name: text(profile.name, 16),
      color: COLORS.includes(profile.color) ? profile.color : COLORS[0], colorAt: Number(profile.colorAt) || Date.now(),
      ali: text(profile.ali, 16), on: !!profile.on, room: (parseInvite(profile.room) || {}).invite || '', seeds: Array.isArray(profile.seeds) ? profile.seeds.filter(s => address(s)) : []
    };
    this.look = { hat: 0, era: 0, pop: 0, pow: 0 }; this.offers = []; this.boss = bossOf(); this.hits = new Map(); this.deals = []; this.gone = new Set(); this.aids = new Map(); this.peers = new Map(); this.guests = new Map();
    this.at = null; this.atSince = 0; this.busy = false; this.err = ''; this.running = false; this.room = null; this.said = '';
  }
  save() { this.emit('save', Object.assign({}, this.me)) }
  changed() { this.emit('state') }
  state() {
    const name = id => id === this.me.id ? 'tu casa' : (this.peers.get(id) || {}).name || '';
    return {
      room: this.me.room, online: !!(this.room && this.room.up), on: this.running, err: this.err, name: this.me.name, color: this.me.color, ali: this.me.ali, ver: this.o.ver, newer: [...this.peers.values()].map(p => p.ver).filter(v => newer(v, this.o.ver)).sort((a, b) => newer(b, a) ? 1 : -1)[0] || '', social: this.social(), colors: COLORS, seeds: this.me.seeds,
      at: this.at && { id: this.at, name: name(this.at) },
      peers: [...this.peers.values()].map(p => ({ id: p.id, name: p.name, color: p.color, hat: p.hat, era: p.era, pop: p.pop, pow: p.pow, ali: p.ali, offers: p.offers, via: p.ip ? 'LAN' : 'online', at: p.at ? name(p.at) : '' })).sort((a, b) => a.name.localeCompare(b.name)),
      guests: [...this.guests.values()].map(({ id, name, color, hat, era }) => ({ id, name, color, hat, era }))
    };
  }

  // Aliados conectados y lo que los demás le han hecho al jefe de hoy (se recuerda aunque se desconecten)
  social() {
    const h = [...this.hits.values()].filter(x => x.d && x.d === this.boss.d);
    return { d: this.boss.d, allies: this.me.ali ? [...this.peers.values()].filter(p => p.ali === this.me.ali).length : 0, others: h.reduce((a, x) => a + x.n, 0), dead: h.some(x => x.dead) };
  }
  setSocial(offers, boss) {
    // un estado atrasado puede traer todavía una oferta recién vendida: no se vuelve a publicar
    const all = offersOf(offers), o = all.filter(x => !this.gone.has(x.id)), b = bossOf(boss); for (const id of this.gone) if (!all.some(x => x.id === id)) this.gone.delete(id);
    if (JSON.stringify([o, b]) === JSON.stringify([this.offers, this.boss])) return;
    this.offers = o; this.boss = b; this.announce(); this.changed();
  }

  /* ---------- encendido ---------- */
  async start() {
    if (this.running) return true;
    this.err = '';
    const udp = dgram.createSocket('udp4'), tcp = net.createServer(s => this.serve(s));
    const up = (em, open) => new Promise((res, rej) => { em.once('error', rej); open(() => { em.off('error', rej); res() }) });
    try {
      await up(tcp, cb => tcp.listen(this.o.port, this.o.bind, cb));
      await up(udp, cb => udp.bind(this.o.port, this.o.bind, cb));
    } catch (e) {
      try { tcp.close() } catch (x) { } try { udp.close() } catch (x) { }
      if (this.me.room) return this.begin(); // sin red local todavía se puede jugar online
      this.err = e.code === 'EADDRINUSE' ? 'El puerto ' + this.o.port + ' está ocupado (¿hay otro Clawdito abierto?)' : 'No se pudo abrir la red: ' + e.code;
      this.changed(); return false;
    }
    udp.on('error', () => { }); tcp.on('error', () => { });
    udp.setBroadcast(this.o.broadcast); udp.on('message', (b, r) => this.hear(b, r));
    this.udp = udp; this.tcp = tcp; return this.begin();
  }
  begin() {
    this.running = true; this.me.on = true; this.save(); this.openRoom();
    this.timer = setInterval(() => this.tick(), this.t.beat); this.announce(); this.changed(); return true;
  }

  /* ---------- sala online ---------- */
  openRoom() {
    if (this.room) { this.room.close(); this.room = null; this.lostRoom() }
    const p = parseInvite(this.me.room); if (!p || !this.running) return;
    const r = this.room = new Room(p, this.o.room);
    r.answer = m => { const c = parse(JSON.stringify(m)); return c && this.running ? this.receive(c) : { ok: false, why: 'formato' } };
    r.on('up', () => { this.said = ''; this.announce(); this.changed() });
    r.on('down', () => { this.lostRoom(); this.changed() });
    r.on('out', c => { for (const p of this.peers.values()) if (p.conn === c) { p.conn = null; if (!p.ip) this.peers.delete(p.id) } this.check(); this.changed() });
    r.on('msg', (c, m) => { const v = parse(JSON.stringify(m)); if (v) this.meet(v, { conn: c }) });
    r.open();
  }
  lostRoom() { for (const p of this.peers.values()) { p.conn = null; if (!p.ip) this.peers.delete(p.id) } this.check() }
  // Entra a la sala de una invitación, o sale si viene vacía. Devuelve false si la invitación no sirve.
  setRoom(invite) {
    const p = invite ? parseInvite(invite) : null; if (invite && !p) return false;
    this.me.room = p ? p.invite : ''; this.save(); this.openRoom(); this.changed(); return true;
  }
  createRoom(server) { const s = cleanServer(server); return !!s && this.setRoom(s + '/' + newCode()) }

  // keep: se cierra la app, pero la próxima vez vuelve a conectarse sola
  stop(keep) {
    if (!this.running) return;
    this.endVisit('desconectado'); this.announce(null, true);
    clearInterval(this.timer); this.running = false; if (this.room) { this.room.close(); this.room = null }
    if (this.tcp) this.tcp.close(); const u = this.udp; if (u) setTimeout(() => { try { u.close() } catch (e) { } }, 50); this.udp = this.tcp = null;
    this.peers.clear(); this.guests.clear(); if (!keep) { this.me.on = false; this.save() } this.changed();
  }
  setProfile({ name, color, ali }) {
    if (ali !== undefined) this.me.ali = text(ali, 16);
    if (name !== undefined) this.me.name = text(name, 16);
    if (COLORS.includes(color) && color !== this.me.color) { this.me.color = color; this.me.colorAt = Date.now() }
    this.save(); this.announce(); this.changed();
  }
  setLook(hat, era, town = {}) {
    const l = { hat: int(hat, 12), era: int(era, 4), pop: int(town.pop, 99), pow: int(town.pow, 99999) };
    if (Object.keys(l).every(k => l[k] === this.look[k])) return; this.look = l; this.announce();
  }
  addSeed(s) {
    const a = address(s); if (!a) return false;
    const v = a.port === PORT ? a.ip : a.ip + ':' + a.port;
    if (!this.me.seeds.includes(v)) { this.me.seeds.push(v); this.me.seeds = this.me.seeds.slice(-20); this.save() }
    this.announce(); this.changed(); return true;
  }

  /* ---------- presencia (UDP) ---------- */
  card() { return { v: V, id: this.me.id, name: this.me.name, color: this.me.color, ali: this.me.ali, ver: this.o.ver, ...this.look } }
  announce(to, bye) {
    if (!this.running) return;
    const full = Object.assign(this.card(), { colorAt: this.me.colorAt, port: this.o.port, offers: this.offers, boss: this.boss, at: this.at, guests: [...this.guests.keys()], bye: bye ? 1 : undefined });
    // por internet no hay latidos: se manda solo lo que cambió, así la sala duerme y no gasta
    if (this.room && !(to && to.ip)) {
      const { port, ...m } = full, s = JSON.stringify(m);
      if (to) this.room.send({ k: 'p', m }, to.conn); else if (s !== this.said && this.room.send({ k: 'p', m })) this.said = s;
    }
    if (!this.udp || (to && !to.ip)) return; const b = Buffer.from(JSON.stringify(full));
    const dst = to ? [to] : [...(this.o.broadcast ? broadcasts().map(ip => ({ ip, port: PORT })) : []), ...this.me.seeds.map(s => address(s)), ...this.o.seeds.map(s => address(s)), ...[...this.peers.values()].filter(p => p.ip)];
    const seen = new Set();
    for (const d of dst) { const k = d.ip + ':' + d.port; if (!seen.has(k)) { seen.add(k); this.udp.send(b, d.port, d.ip, () => { }) } }
  }
  hear(buf, r) {
    const m = buf.length <= MAX_BYTES && parse(buf); if (!m || m.id === this.me.id || !this.running) return;
    this.meet(m, { ip: r.address, port: int(m.port, 65535) || PORT });
  }
  // Llegó la presencia de alguien, por la red local ({ ip, port }) o por la sala ({ conn })
  meet(m, r) {
    if (m.id === this.me.id || !this.running) return;
    const old = this.peers.get(m.id), now = Date.now();
    if (m.bye) { if (old) { if (r.ip) old.ip = null; else old.conn = null; if (!old.ip && !old.conn) this.peers.delete(m.id); this.check(); this.changed() } return }
    if (!old && this.peers.size >= MAX_PEERS) return;
    const p = Object.assign(card(m), { colorAt: Number(m.colorAt) || 0, offers: offersOf(m.offers), boss: bossOf(m.boss), at: isId(m.at) ? m.at : null, guests: Array.isArray(m.guests) ? m.guests.filter(isId).slice(0, MAX_GUESTS) : [] }), o = old || {};
    // con varias tarjetas de red llega por más de una dirección: se conserva la que ya funciona
    Object.assign(p, { conn: r.conn || o.conn || null, ip: o.ip || null, port: o.port, ipSeen: o.ipSeen || 0, seen: r.ip ? now : o.seen || 0 });
    if (r.ip && !(o.ip && o.ip !== r.ip && now - o.ipSeen < this.t.grace)) Object.assign(p, { ip: r.ip, port: r.port, ipSeen: now });
    this.peers.set(p.id, p);
    const h = this.hits.get(p.id); if (p.boss.d && (h || this.hits.size < 200)) this.hits.set(p.id, h && h.d === p.boss.d ? { d: h.d, n: Math.max(h.n, p.boss.n), dead: h.dead || p.boss.dead } : p.boss);
    if (!old || (r.conn && o.conn !== r.conn)) this.announce(r); // así basta con que uno de los dos conozca la dirección del otro
    if (losesColor(this.me, p)) {
      const used = new Set([...this.peers.values()].map(x => x.color)), free = COLORS.filter(c => !used.has(c));
      if (free.length) this.setProfile({ color: free[Math.floor(Math.random() * free.length)] });
    }
    const g = this.guests.get(p.id); if (g) Object.assign(g, card(m));
    this.check(); this.changed();
  }
  tick() {
    const now = Date.now();
    for (const p of this.peers.values()) { if (p.ip && now - p.seen > this.t.lost) p.ip = null; if (!p.ip && !p.conn) this.peers.delete(p.id) }
    this.check(); this.announce(); this.changed();
  }
  // La presencia de cada uno dice dónde está y a quién recibe: si no calza, la visita terminó.
  check() {
    const now = Date.now();
    for (const g of this.guests.values()) {
      if (now - g.since < this.t.grace) continue;
      const p = this.peers.get(g.id); if (!p || p.at !== this.me.id) this.guests.delete(g.id);
    }
    if (!this.at) return;
    const h = this.peers.get(this.at), age = now - this.atSince;
    if (!h) this.endVisit('perdido'); else if (age > this.t.visit) this.endVisit('tiempo');
    else if (age > this.t.grace && !h.guests.includes(this.me.id)) this.endVisit('despedido');
  }

  /* ---------- visitas (TCP: un mensaje y una respuesta por conexión) ---------- */
  // Primero por la red local; si ahí no contesta, por la sala
  async request(id, m) {
    const p = this.peers.get(id); let r = { ok: false, why: 'red' }; if (!p || !this.running) return r;
    if (p.ip) r = await this.direct(p, m);
    if (r.why === 'red' && p.conn && this.room) r = await this.room.request(p.conn, Object.assign(this.card(), m));
    return { ok: r.ok, why: text(r.why, 20) };
  }
  direct(p, m) {
    return new Promise(res => {
      let b = '', done = false; const s = net.connect(p.port, p.ip);
      const end = r => { if (done) return; done = true; clearTimeout(t); s.destroy(); res(r) }, t = setTimeout(() => end({ ok: false, why: 'red' }), this.t.tcp);
      s.setEncoding('utf8');
      s.on('connect', () => s.write(JSON.stringify(Object.assign(this.card(), m)) + '\n'));
      s.on('data', d => { b += d; if (b.length > MAX_BYTES) return end({ ok: false, why: 'red' }); if (b.includes('\n')) { try { const r = JSON.parse(b); end({ ok: r.ok === true, why: text(r.why, 20) }) } catch (e) { end({ ok: false, why: 'red' }) } } });
      s.on('error', () => end({ ok: false, why: 'red' })); s.on('close', () => end({ ok: false, why: 'red' }));
    });
  }
  serve(s) {
    let b = ''; const t = setTimeout(() => s.destroy(), this.t.tcp);
    s.setEncoding('utf8'); s.on('error', () => { }); s.on('close', () => clearTimeout(t));
    s.on('data', d => {
      b += d; if (b.length > MAX_BYTES) return s.destroy(); if (!b.includes('\n')) return;
      s.removeAllListeners('data'); const m = parse(b); s.end(JSON.stringify(m && this.running ? this.receive(m) : { ok: false, why: 'formato' }) + '\n');
    });
  }
  receive(m) {
    const now = Date.now(), g = this.guests.get(m.id);
    if (m.t === 'arrive') {
      if (m.id === this.me.id) return { ok: false, why: 'formato' };
      if (!g && this.guests.size >= MAX_GUESTS) return { ok: false, why: 'lleno' };
      const n = Object.assign(card(m), { since: now, last: 0 }); this.guests.set(n.id, n);
      this.emit('arrived', n); this.announce(); this.changed(); return { ok: true };
    }
    if (m.t === 'act') {
      if (!g) return { ok: false, why: 'fuera' };
      if (!ACTS.includes(m.a)) return { ok: false, why: 'formato' };
      if (now - g.last < this.t.act) return { ok: false, why: 'rapido' };
      g.last = now; this.emit('act', { id: g.id, name: g.name, a: m.a, txt: text(m.txt, 40) }); return { ok: true };
    }
    if (m.t === 'pet') { if (m.id !== this.at) return { ok: false, why: 'fuera' }; this.emit('petted', { name: card(m).name }); return { ok: true } }
    if (m.t === 'buy') {
      if (!isId(m.tx)) return { ok: false, why: 'formato' };
      if (this.deals.includes(m.tx)) return { ok: true }; // reintento de una compra ya hecha: no se cobra dos veces
      const i = this.offers.findIndex(o => o.id === m.offer); if (i < 0) return { ok: false, why: 'vendido' };
      const [o] = this.offers.splice(i, 1); this.gone.add(o.id); this.deals.push(m.tx); this.deals = this.deals.slice(-100);
      this.emit('sold', { id: o.id, name: card(m).name }); this.announce(); return { ok: true };
    }
    if (m.t === 'aid') {
      if (!this.me.ali || text(m.ali, 16) !== this.me.ali) return { ok: false, why: 'alianza' };
      if (!RES.includes(m.k) || !good(m.n) || m.n > 100 || !isId(m.tx)) return { ok: false, why: 'formato' };
      if (this.deals.includes(m.tx)) return { ok: true };
      if (now - (this.aids.get(m.id) || 0) < this.t.aid) return { ok: false, why: 'rapido' };
      if (this.aids.size > 200) this.aids.clear();
      this.deals.push(m.tx); this.deals = this.deals.slice(-100); this.aids.set(m.id, now); this.emit('aid', { name: card(m).name, k: m.k, n: m.n }); return { ok: true };
    }
    return { ok: false, why: 'formato' };
  }
  async buy(id, offer, tx = randomUUID()) { let r; for (let i = 0; i < 3; i++) { r = await this.request(id, { t: 'buy', offer, tx }); if (r.why !== 'red') break } return r }
  aid(id, k, n) { return this.request(id, { t: 'aid', k, n, tx: randomUUID() }) }
  async visit(id) {
    if (this.at || this.busy) return { ok: false, why: 'ocupado' };
    this.busy = true; const r = await this.request(id, { t: 'arrive' }); this.busy = false;
    if (r.ok && this.running) { this.at = id; this.atSince = Date.now(); this.announce(); this.changed() }
    return r;
  }
  async act(a, txt) {
    if (!this.at) return { ok: false, why: 'fuera' };
    const r = await this.request(this.at, { t: 'act', a, txt }); if (r.why === 'fuera') this.endVisit('despedido'); return r;
  }
  endVisit(why) { if (!this.at) return; this.at = null; this.announce(); this.emit('visitEnd', why); this.changed() }
  dismiss(id) { if (this.guests.delete(id)) { this.announce(); this.changed() } }
  petGuest(id) { return this.guests.has(id) ? this.request(id, { t: 'pet' }) : Promise.resolve({ ok: false, why: 'fuera' }) }
}
module.exports = { Lan, COLORS, PORT, address, losesColor };
