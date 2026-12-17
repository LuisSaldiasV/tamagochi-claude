// Puente de Clawdito en Cloudflare: reparte mensajes cifrados entre los conectados a una misma sala.
// No guarda partidas ni puede leer los mensajes. Cada sala es un Durable Object que duerme cuando nadie habla.
import { DurableObject } from 'cloudflare:workers';

const MAX_SOCKETS = 30, MAX_CHARS = 8192, BURST = 60, PER_SECOND = 5, STALE = 2 * 60000;

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname, m = path.match(/^\/sala\/([0-9a-f]{32})$/);
    if (path === '/') return new Response('Servidor de Clawdito funcionando\n');
    if (!m) return new Response('No existe\n', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Se esperaba WebSocket\n', { status: 426 });
    return env.SALAS.get(env.SALAS.idFromName(m[1])).fetch(req);
  }
};

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.rate = new Map();
    // responde los «ping» sin despertar la sala
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  async fetch() {
    if (this.ctx.getWebSockets().length >= MAX_SOCKETS) return new Response('Sala llena\n', { status: 503 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server); server.serializeAttachment({ id: crypto.randomUUID(), t: Date.now() });
    server.send('{"k":"hola"}');
    if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(Date.now() + STALE);
    return new Response(null, { status: 101, webSocket: client });
  }
  send(ws, s) { try { ws.send(s) } catch (e) { } }
  webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > MAX_CHARS) return ws.close(1009, 'mensaje muy grande');
    const { id } = ws.deserializeAttachment(), now = Date.now(), r = this.rate.get(id) || { n: BURST, t: now };
    r.n = Math.min(BURST, r.n + (now - r.t) / 1000 * PER_SECOND); r.t = now; this.rate.set(id, r);
    if (--r.n < 0) return ws.close(1008, 'demasiados mensajes');
    let m; try { m = JSON.parse(raw) } catch (e) { return } if (!m || typeof m.d !== 'string') return;
    const s = JSON.stringify({ k: 'in', from: id, d: m.d });
    for (const o of this.ctx.getWebSockets()) if (o !== ws && (m.to === undefined || o.deserializeAttachment().id === m.to)) this.send(o, s);
  }
  leave(ws) {
    const a = ws.deserializeAttachment(); if (!a || a.out) return; ws.serializeAttachment({ ...a, out: true }); this.rate.delete(a.id);
    const s = JSON.stringify({ k: 'out', from: a.id }); for (const o of this.ctx.getWebSockets()) if (o !== ws) this.send(o, s);
  }
  webSocketClose(ws) { this.leave(ws); try { ws.close() } catch (e) { } }
  webSocketError(ws) { this.leave(ws) }
  // Cada dos minutos saca a quienes dejaron de responder (PC suspendido, red cortada)
  async alarm() {
    const now = Date.now(); let left = 0;
    for (const ws of this.ctx.getWebSockets()) {
      const last = Math.max(ws.deserializeAttachment().t, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() || 0);
      if (now - last > STALE) { this.leave(ws); try { ws.close(1001, 'sin respuesta') } catch (e) { } } else left++;
    }
    if (left) await this.ctx.storage.setAlarm(now + STALE);
  }
}
