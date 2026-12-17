// Actualizaciones desde GitHub Releases. Avisa cuando hay una versión nueva; solo descarga e instala si el jugador lo pide.
const EVERY = 4 * 3600e3;
class Updater {
  // up: el autoUpdater de electron-updater; tell: recibe cada cambio de estado { s, v, p }
  constructor(up, tell) {
    this.up = up; this.tell = tell; this.st = { s: 'nada', v: '', p: 0 }; this.manual = false;
    up.autoDownload = false; up.autoInstallOnAppQuit = false;
    up.on('update-available', i => this.set({ s: 'hay', v: String(i.version).replace(/[^\w.-]/g, '').slice(0, 20), p: 0 }));
    up.on('update-not-available', () => this.set({ s: this.manual ? 'aldia' : 'nada' }));
    up.on('download-progress', d => { const p = Math.floor(d.percent) || 0; if (this.st.s === 'baja' && p !== this.st.p) this.set({ p }) });
    up.on('update-downloaded', () => { this.set({ s: 'instala', p: 100 }); up.quitAndInstall(true, true) });
    up.on('error', () => this.fail());
  }
  set(d) { Object.assign(this.st, d); this.tell({ ...this.st }) }
  // sin internet no se molesta al jugador, salvo que él haya pedido buscar o descargar
  fail() { if (this.st.s === 'baja' || this.st.s === 'instala') this.set({ s: 'fallo' }); else if (this.st.s !== 'hay' && this.st.s !== 'fallo') this.set({ s: this.manual ? 'sinred' : 'nada' }) }
  async check(manual = false) {
    if (this.st.s === 'baja' || this.st.s === 'instala') return;
    this.manual = manual; try { await this.up.checkForUpdates() } catch (e) { this.fail() }
  }
  async install() {
    if (this.st.s !== 'hay' && this.st.s !== 'fallo') return;
    this.set({ s: 'baja', p: 0 }); try { await this.up.downloadUpdate() } catch (e) { this.fail() }
  }
  start() { this.check(); this.timer = setInterval(() => this.check(), EVERY) }
}
module.exports = { Updater };
