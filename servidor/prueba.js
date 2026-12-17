// Prueba el servidor con dos Clawditos de verdad, sin ventanas.
//   npm test                              levanta el servidor en este PC y lo prueba (no necesita cuenta)
//   npm test -- clawdito.x.workers.dev    prueba el que ya publicaste
const { spawn, spawnSync } = require('child_process'), assert = require('assert'), path = require('path');
const { Lan } = require('../app/lan'), { newCode, parseInvite, Room } = require('../app/online');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(f, what, ms = 10000) { const end = Date.now() + ms; while (!await f()) { if (Date.now() > end) throw new Error('No ocurrió: ' + what); await sleep(50) } }
const given = process.argv[2], server = given || '127.0.0.1:8799', http = (given ? 'https://' : 'http://') + server;
let child = null; const all = [];
const kill = () => { if (!child) return; if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F']); else child.kill(); child = null };

(async () => {
  if (!given) {
    child = spawn(process.execPath, [path.join(__dirname, 'node_modules/wrangler/bin/wrangler.js'), 'dev', '--port', '8799', '--ip', '127.0.0.1'], { cwd: __dirname, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' } });
    let log = ''; child.stdout.on('data', d => log += d); child.stderr.on('data', d => log += d);
    await until(() => fetch(http).then(r => r.ok, () => false), 'arrancar el servidor', 60000).catch(e => { throw new Error(e.message + '\n' + log) });
  }
  assert.match(await (await fetch(http)).text(), /funcionando/); assert.equal((await fetch(http + '/otra')).status, 404); assert.equal((await fetch(http + '/sala/' + 'a'.repeat(32))).status, 426);
  console.log('✔ responde');

  const invite = server + '/' + newCode();
  const mk = async (name, i, room = invite) => { const l = new Lan({ name, room, colorAt: i }, { port: 48900 + i, bind: '127.0.0.1', broadcast: false }); all.push(l); await l.start(); return l };
  const a = await mk('Ana', 1), b = await mk('Beto', 2), x = await mk('Otro', 3, server + '/' + newCode());
  await until(() => a.peers.has(b.me.id) && b.peers.has(a.me.id), 'encontrarse'); assert.equal(a.state().peers[0].via, 'online'); assert.equal(x.peers.size, 0); console.log('✔ se encuentran, y otra sala no los ve');
  let acts = 0; a.on('act', () => acts++); assert.ok((await b.visit(a.me.id)).ok); assert.ok((await b.act('hola')).ok); assert.equal(acts, 1); console.log('✔ visita y saludo');
  await sleep(12000); assert.equal(b.at, a.me.id); assert.ok((await a.petGuest(b.me.id)).ok); console.log('✔ la visita sigue después de que la sala duerme');
  b.stop(); await until(() => !a.peers.size && !a.guests.size, 'avisar la salida'); console.log('✔ avisa cuando alguien se va');

  const r = new Room(parseInvite(server + '/' + newCode())); r.on('error', () => { }); r.open(); await until(() => r.up, 'conectar'); let cut = false; r.on('down', () => { cut = true; r.close() });
  for (let i = 0; i < 100 && r.ws; i++) r.ws.send('{"d":"x"}'); await until(() => cut, 'cortar a quien inunda'); r.close(); console.log('✔ corta a quien manda demasiado');
  console.log('Todo bien');
})().catch(e => { console.error('✖', e.message); process.exitCode = 1 }).finally(() => { all.forEach(l => l.stop()); kill(); setTimeout(() => process.exit(), 300) });
