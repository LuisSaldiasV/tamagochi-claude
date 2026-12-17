const test = require('node:test'), assert = require('node:assert'), { EventEmitter } = require('events'), { Updater } = require('./actualizar');
function fake(o = {}) {
  const up = Object.assign(new EventEmitter(), { n: 0, installed: 0, checkForUpdates: async () => { }, downloadUpdate: async () => { up.n++ }, quitAndInstall: () => { up.installed++ } }, o), seen = [];
  return { up, seen, u: new Updater(up, s => seen.push(s)) };
}
test('avisa, pero no descarga hasta que el jugador lo pide', async () => {
  const { up, seen, u } = fake(); assert.equal(up.autoDownload, false); await u.install(); assert.equal(up.n, 0);
  up.emit('update-available', { version: '1.4.0' }); assert.deepEqual(seen.pop(), { s: 'hay', v: '1.4.0', p: 0 }); assert.equal(up.n, 0);
  await u.install(); await u.install(); assert.equal(up.n, 1); up.emit('download-progress', { percent: 41.7 }); assert.equal(seen.pop().p, 41);
  up.emit('update-downloaded'); assert.equal(up.installed, 1);
});
test('sin internet calla en segundo plano y responde si se buscó a mano', async () => {
  const { u } = fake({ checkForUpdates: async () => { throw new Error('red') } }); await u.check(); assert.equal(u.st.s, 'nada'); await u.check(true); assert.equal(u.st.s, 'sinred');
});
test('si falla la descarga se puede reintentar', async () => {
  const { up, u } = fake({ downloadUpdate: async () => { throw new Error('corte') } }); up.emit('update-available', { version: '1.4.0' });
  await u.install(); assert.equal(u.st.s, 'fallo'); up.downloadUpdate = async () => { up.n++ }; await u.install(); assert.equal(up.n, 1);
});
