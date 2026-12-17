// Sala online: una conexión saliente y cifrada a un servidor puente (carpeta «servidor»).
// La invitación es «servidor/CÓDIGO». Del código salen el nombre de la sala y la clave con que se cifra cada
// mensaje: el servidor reparte, pero no puede leer ni inventar mensajes.
const crypto = require('crypto'), { EventEmitter } = require('events');
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', GROUPS = 4, SIZE = 5; // 20 letras: 100 bits
const MAX = 8192, PING = 30000, SILENCE = 75000, WAIT = 5000;

const newCode = () => Array.from({ length: GROUPS }, () => Array.from({ length: SIZE }, () => ABC[crypto.randomInt(ABC.length)]).join('')).join('-');
// «clawdito.alguien.workers.dev», con o sin https://. Devuelve '' si no sirve.
function cleanServer(s) {
  const h = String(s || '').trim().replace(/^(https?|wss?):\/\//i, '').replace(/\/+$/, '').toLowerCase();
  return /^(127\.0\.0\.1|localhost):\d{1,5}$/.test(h) || /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(h) ? h : '';
}
function parseInvite(s) {
  const v = String(s || '').trim(), i = v.lastIndexOf('/'), server = i < 0 ? '' : cleanServer(v.slice(0, i)), raw = v.slice(i + 1).toUpperCase().replace(/-/g, '');
  if (!server || raw.length !== GROUPS * SIZE || [...raw].some(c => !ABC.includes(c))) return null;
  const code = raw.match(new RegExp('.{' + SIZE + '}', 'g')).join('-'); return { server, code, invite: server + '/' + code };
}
const derive = (code, use, n) => Buffer.from(crypto.hkdfSync('sha256', code, 'clawdito-sala-1', use, n));

// Eventos: up, down, msg(conexión, objeto), out(conexión)
class Room extends EventEmitter {
  constructor(p, o = {}) {
    super(); this.o = Object.assign({ retry: 1000, wait: WAIT }, o); this.invite = p.invite;
    this.room = derive(p.code, 'sala', 16).toString('hex'); this.key = derive(p.code, 'clave', 32);
    this.url = (/^(127|localhost)/.test(p.server) ? 'ws://' : 'wss://') + p.server + '/sala/' + this.room;
    this.up = false; this.closed = false; this.tries = 0; this.pending = new Map(); this.answer = () => ({ ok: false, why: 'formato' });
  }
  open() {
    if (this.closed) return; let ws;
    try { ws = new WebSocket(this.url) } catch (e) { return this.again() }
    this.ws = ws; this.heard = Date.now();
    this.timer = setInterval(() => { if (Date.now() - this.heard > SILENCE) return this.drop(ws); if (ws.readyState === 1) ws.send('ping') }, PING);
    ws.onmessage = e => { if (ws === this.ws) { this.heard = Date.now(); if (typeof e.data === 'string' && e.data.length <= MAX * 2) this.take(e.data) } };
    ws.onclose = ws.onerror = () => this.drop(ws);
  }
  // Conexión perdida: se avisa una vez y se reintenta cada vez más espaciado, hasta un minuto
  drop(ws) {
    if (ws !== this.ws) return; this.ws = null; clearInterval(this.timer); try { ws.close() } catch (e) { }
    for (const f of [...this.pending.values()]) f({ ok: false, why: 'red' });
    if (this.up) { this.up = false; this.emit('down') } this.again();
  }
  again() { if (this.closed) return; const ms = Math.min(60000, this.o.retry * 2 ** this.tries++) * (.7 + Math.random() * .6); this.later = setTimeout(() => this.open(), ms) }
  close() { this.closed = true; clearTimeout(this.later); clearInterval(this.timer); const ws = this.ws; this.ws = null; this.up = false; if (ws) try { ws.close() } catch (e) { } for (const f of [...this.pending.values()]) f({ ok: false, why: 'red' }) }

  seal(o) {
    const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', this.key, iv); c.setAAD(Buffer.from(this.room));
    const d = Buffer.concat([c.update(JSON.stringify(o), 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), d]).toString('base64');
  }
  unseal(s) {
    try {
      const b = Buffer.from(s, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', this.key, b.subarray(0, 12), { authTagLength: 16 }); d.setAAD(Buffer.from(this.room)); d.setAuthTag(b.subarray(12, 28));
      const o = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8')); return o && typeof o === 'object' ? o : null;
    } catch (e) { return null }
  }
  send(o, to) { // sin «to» va a toda la sala
    if (!this.up || !this.ws || this.ws.readyState !== 1) return false;
    const s = JSON.stringify({ to, d: this.seal(o) }); if (s.length > MAX) return false; this.ws.send(s); return true;
  }
  take(raw) {
    if (raw === 'pong') return; let m; try { m = JSON.parse(raw) } catch (e) { return } if (!m) return;
    if (m.k === 'hola') { this.up = true; this.tries = 0; return this.emit('up') }
    if (typeof m.from !== 'string') return;
    if (m.k === 'out') return this.emit('out', m.from);
    const o = m.k === 'in' && typeof m.d === 'string' ? this.unseal(m.d) : null; if (!o) return;
    if (o.k === 'r') { const f = this.pending.get(o.n); if (f && f.to === m.from) f(o.m || {}); return }
    if (o.k === 'q') return void this.send({ k: 'r', n: o.n, m: this.answer(o.m) }, m.from);
    if (o.k === 'p') this.emit('msg', m.from, o.m);
  }
  request(to, m) {
    return new Promise(res => {
      const n = crypto.randomUUID(), end = r => { clearTimeout(t); this.pending.delete(n); res({ ok: r.ok === true, why: typeof r.why === 'string' ? r.why.slice(0, 20) : '' }) };
      const t = setTimeout(() => end({ why: 'red' }), this.o.wait); end.to = to; this.pending.set(n, end);
      if (!this.send({ k: 'q', n, m }, to)) end({ why: 'red' });
    });
  }
}
module.exports = { Room, newCode, cleanServer, parseInvite };
