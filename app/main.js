// Clawdito de escritorio: una ventana para el monito (se mueve por todas las pantallas)
// y otra para su casa (franja sobre la barra de tareas de la pantalla principal).
const { app, BrowserWindow, screen, ipcMain, clipboard, globalShortcut, Tray, Menu, nativeImage } = require('electron');
const path = require('path'), fs = require('fs');
const { Lan } = require('./lan'), { Updater } = require('./actualizar');
// Para probar dos en el mismo computador: CLAWDITO_LAN_PRUEBA=47801 (y 47802 en el otro). Cada uno guarda aparte y no sale a la red.
// El instalado y el de la carpeta de desarrollo comparten el mismo Clawdito guardado
app.setPath('userData', path.join(app.getPath('appData'), 'clawdito'));
const TEST = Number(process.env.CLAWDITO_LAN_PRUEBA) || 0;
if (TEST) app.setPath('userData', app.getPath('userData') + '-prueba-' + TEST);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let SetCursorPos = null;
try {
  const koffi = require('koffi');
  SetCursorPos = koffi.load('user32.dll').func('int __stdcall SetCursorPos(int x, int y)');
} catch (e) { console.log('Sin control del cursor real:', e.message); }

// HW es el ancho inicial de la casa; después crece con el poblado
const HW = 600, HH = 108, TALL = 470, PW = 140, PH = 140;
let land = HW, compact = false, tall = false, visible = true, tray;
let pet, home, petPos = { x: 0, y: 0 }, steal = null, homeX = null, homeY = null, lastDisp = null;

function cfg() {
  const ds = screen.getAllDisplays().map(d => ({ x: d.bounds.x, y: d.bounds.y, w: d.bounds.width, h: d.bounds.height, floor: d.workArea.y + d.workArea.height }));
  let wa = screen.getPrimaryDisplay().workArea, w = Math.min(compact ? HW : land, wa.width), hx = Math.max(wa.x, wa.x + wa.width - w - 60);
  let hy = wa.y + wa.height - HH;
  if (homeX !== null) { wa = screen.getDisplayNearestPoint({ x: Math.round(homeX + HW / 2), y: Math.round((homeY ?? hy) + HH / 2) }).workArea; w = Math.min(compact ? HW : land, wa.width); hx = Math.max(wa.x, Math.min(wa.x + wa.width - w, homeX)); hy = Math.max(wa.y, Math.min(wa.y + wa.height - HH, homeY ?? wa.y + wa.height - HH)) }
  return { ds, home: { x: hx, y: hy, w, h: HH }, tall: TALL };
}
function win(o) {
  return new BrowserWindow(Object.assign({
    transparent: true, frame: false, skipTaskbar: true, hasShadow: false, resizable: false,
    alwaysOnTop: true, backgroundColor: '#00000000', webPreferences: { preload: path.join(__dirname, 'preload.js') }
  }, o));
}

// Si ya hay uno abierto, este se cierra y se muestra el otro
if (!app.requestSingleInstanceLock()) app.exit(0);
app.on('second-instance', () => { if (!pet) return; if (!visible) toggle(); else { home.showInactive(); pet.showInactive() } });

app.whenReady().then(() => {
  const c = cfg();
  home = win({ x: c.home.x, y: c.home.y, width: HW, height: HH });
  home.loadFile('home.html');
  home.setIgnoreMouseEvents(true, { forward: true });
  home.setAlwaysOnTop(true, 'floating');

  pet = win({ x: c.home.x + 200, y: c.home.y + HH - PH, width: PW, height: PH, focusable: false });
  pet.loadFile('pet.html');
  pet.setIgnoreMouseEvents(true, { forward: true });
  pet.setAlwaysOnTop(true, 'screen-saver');

  globalShortcut.register('Control+Alt+K', toggle);
  tray = new Tray(trayIcon()); tray.setToolTip('Clawdito');
  trayMenu();
  tray.on('click', toggle);
  screen.on('display-metrics-changed', send);
  screen.on('display-added', send);
  screen.on('display-removed', send);
  startLan();
  startUpdates();
});

/* ---------- actualizaciones ---------- */
let upd = null;
// Solo en la versión instalada: desde la carpeta de desarrollo no hay qué reemplazar
function startUpdates() {
  if (!app.isPackaged || TEST) return;
  upd = new Updater(require('electron-updater').autoUpdater, s => { say(home, 'update', s); if (s.s !== 'baja') trayMenu() });
  trayMenu(); upd.start();
}
function trayMenu() {
  const s = upd && upd.st, items = [{ label: 'Mostrar / ocultar  (Ctrl+Alt+K)', click: toggle }];
  if (s) items.push(s.s === 'hay' || s.s === 'fallo' ? { label: 'Actualizar a ' + s.v, click: () => upd.install() } : { label: 'Buscar actualizaciones', click: () => upd.check(true) });
  items.push({ label: 'Versión ' + app.getVersion(), enabled: false }, { label: 'Cerrar Clawdito', click: () => app.quit() });
  tray.setContextMenu(Menu.buildFromTemplate(items));
  tray.setToolTip(s && s.s === 'hay' ? 'Clawdito: hay una versión nueva (' + s.v + ')' : 'Clawdito');
}
ipcMain.on('update', (e, op) => { if (!upd) return; if (op === 'install') upd.install(); else say(home, 'update', { ...upd.st }) });

/* ---------- red local ---------- */
let lan = null;
const say = (w, ch, d) => { if (w && !w.isDestroyed()) w.webContents.send(ch, d) };
const lanState = () => { const s = lan.state(); say(home, 'lan', s); say(pet, 'ev', { type: 'color', c: s.color }); say(pet, 'ev', { type: 'social', ...s.social }) };
function startLan() {
  const file = path.join(app.getPath('userData'), 'lan.json');
  let profile = {}; try { profile = JSON.parse(fs.readFileSync(file, 'utf8')) } catch (e) { }
  lan = new Lan(profile || {}, TEST ? { ver: app.getVersion(), port: TEST, bind: '127.0.0.1', broadcast: false, seeds: [1, 2, 3, 4].map(n => '127.0.0.1:' + (47800 + n)) } : { ver: app.getVersion() });
  lan.on('save', p => { try { fs.writeFileSync(file, JSON.stringify(p)) } catch (e) { console.log('No se guardó lan.json:', e.message) } });
  lan.on('state', lanState);
  lan.on('arrived', g => say(pet, 'ev', { type: 'guest', name: g.name }));
  lan.on('act', d => { say(home, 'guestAct', d); say(pet, 'ev', { type: 'guestAct', a: d.a, name: d.name }) });
  lan.on('sold', d => say(pet, 'ev', { type: 'sold', ...d }));
  lan.on('aid', d => say(pet, 'ev', { type: 'aid', ...d }));
  lan.on('petted', d => say(pet, 'ev', { type: 'petted', name: d.name }));
  lan.on('visitEnd', why => say(pet, 'ev', { type: 'visitEnd', why }));
  if (lan.me.on) lan.start();
}
ipcMain.on('lan', async (e, d) => {
  if (!lan) return;
  switch (d.op) {
    case 'state': lanState(); break;
    case 'start': lan.start(); break;
    case 'stop': lan.stop(); break;
    case 'profile': lan.setProfile(d); break;
    case 'seed': say(home, 'lanMsg', lan.addSeed(d.v) ? 'IP agregada: ' + d.v : 'Esa IP no es válida. Ejemplo: 192.168.1.20'); break;
    case 'roomJoin': if (!lan.setRoom(d.v)) { say(home, 'lanMsg', 'Esa invitación no sirve. Es «servidor/CÓDIGO», tal como te la pasaron.'); break } say(home, 'lanMsg', ''); lan.start(); break;
    case 'roomCreate': {
      const server = d.v || require('./package.json').servidor;
      if (!server) { say(home, 'lanMsg', 'Escribe la dirección del servidor, por ejemplo clawdito.nombre.workers.dev'); break }
      if (!lan.createRoom(server)) { say(home, 'lanMsg', 'Esa dirección de servidor no es válida.'); break }
      clipboard.writeText(lan.me.room); say(home, 'lanMsg', 'Sala creada. La invitación quedó copiada: pégasela a tus amigos.'); lan.start(); break;
    }
    case 'roomCopy': clipboard.writeText(lan.me.room); say(home, 'lanMsg', 'Invitación copiada.'); break;
    case 'roomLeave': lan.setRoom(''); say(home, 'lanMsg', 'Saliste de la sala.'); break;
    case 'visit': { const r = await lan.visit(d.id); say(pet, 'ev', r.ok ? { type: 'visitIn' } : { type: 'visitEnd', why: r.why }); break }
    case 'act': { const r = await lan.act(d.a, d.txt); say(pet, 'ev', { type: 'actDone', a: d.a, ok: r.ok }); break }
    case 'buy': { const r = await lan.buy(d.id, d.o.id); say(pet, 'ev', { type: 'bought', o: d.o, ok: r.ok, why: r.why }); break }
    case 'aid': { const r = await lan.aid(d.id, d.k, d.n); say(pet, 'ev', { type: 'aided', k: d.k, n: d.n, ok: r.ok, why: r.why }); break }
    case 'home': lan.endVisit('vuelve'); break;
    case 'dismiss': lan.dismiss(d.id); break;
    case 'pet': lan.petGuest(d.id); break;
  }
});

function send() { const c = cfg(); setTall(tall); pet.webContents.send('cfg', c); home.webContents.send('cfg', c) }
// mover la casa: la casa sigue al cursor mientras se mantiene apretado «⠿»
let dragT = null;
ipcMain.on('homeDragStart', () => {
  const c = screen.getCursorScreenPoint(), h = cfg().home, off = { x: c.x - h.x, y: c.y - h.y }, t0 = Date.now();
  clearInterval(dragT);
  dragT = setInterval(() => { const p = screen.getCursorScreenPoint(); homeX = p.x - off.x; homeY = p.y - off.y; send(); if (Date.now() - t0 > 60000) clearInterval(dragT) }, 16);
});
ipcMain.on('homeDragEnd', () => { clearInterval(dragT); dragT = null });
function setTall(v) { tall = v; const c = cfg(), h = v ? TALL : HH; home.setBounds({ x: c.home.x, y: c.home.y + HH - h, width: c.home.w, height: h }) }
function toggle() { visible = !visible; if (visible) { home.showInactive(); pet.showInactive() } else { stopSteal(); home.hide(); pet.hide() } pet.webContents.send('ev', { type: 'visible', v: visible }) }
function trayIcon() {
  const m = ['................', '................', '...##########...', '...##########...', '...##.####.##...', '...##.####.##...', '.##############.', '.##############.', '...##########...', '...##########...', '...#.#....#.#...', '...#.#....#.#...', '................', '................', '................', '................'];
  const b = Buffer.alloc(16 * 16 * 4); m.forEach((r, y) => [...r].forEach((ch, x) => { const i = (y * 16 + x) * 4; if (ch === '#') { b[i] = 0x57; b[i + 1] = 0x77; b[i + 2] = 0xd9; b[i + 3] = 255 } }));
  return nativeImage.createFromBitmap(b, { width: 16, height: 16 });
}
ipcMain.on('tall', (e, v) => setTall(v));
ipcMain.on('hide', () => { if (visible) toggle() });
ipcMain.on('cfg', e => { e.returnValue = cfg(); });
ipcMain.on('cursor', e => { e.returnValue = screen.getCursorScreenPoint(); });
ipcMain.on('move', (e, p) => {
  if (!pet || (p.x === petPos.x && p.y === petPos.y)) return;
  petPos = p;
  if (!visible) return;
  pet.setBounds({ x: p.x, y: p.y, width: PW, height: PH });
  // al cruzar a una pantalla con otra escala, Windows a veces deja la ventana en blanco: se fuerza a redibujar
  const d = screen.getDisplayNearestPoint({ x: p.x + PW / 2, y: p.y + PH / 2 }).id;
  if (d !== lastDisp) { lastDisp = d; setTimeout(() => { pet.setBounds({ x: petPos.x, y: petPos.y, width: PW, height: PH }); pet.webContents.invalidate(); pet.showInactive() }, 60) }
});
ipcMain.on('hit', (e, v) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (w) w.setIgnoreMouseEvents(!v, { forward: true });
});
ipcMain.on('compact', (e, v) => { compact = !!v; send() });
ipcMain.on('toHome', (e, d) => {
  if (home) home.webContents.send('world', d);
  const l = d.town && Math.round(d.town.land); if (l >= HW && l !== land) { land = l; send() }
  if (lan && d.S) { lan.setLook(d.S.hat, d.S.era, d.town); lan.setSocial(d.S.town.offers, d.S.town.boss) }
});
ipcMain.on('toPet', (e, d) => pet && pet.webContents.send('ev', d));
ipcMain.on('pin', (e, v) => home && home.setAlwaysOnTop(v, 'floating'));
ipcMain.on('quit', () => app.quit());

// Robo del cursor: tira el mouse real hacia el monito. Esc tres veces lo suelta.
ipcMain.on('steal', (e, o) => {
  if (o.on && !steal && SetCursorPos) {
    let n = 0, t0 = 0;
    globalShortcut.register('Escape', () => {
      const now = Date.now(); n = now - t0 < 1500 ? n + 1 : 1; t0 = now;
      if (n >= 3) { stopSteal(); pet.webContents.send('ev', { type: 'esc' }); }
    });
    const strength = o.strength || 0.05;
    steal = setInterval(() => {
      const c = screen.getCursorScreenPoint();
      const tx = petPos.x + PW / 2, ty = petPos.y + PH - 30;
      const nx = c.x + (tx - c.x) * strength, ny = c.y + (ty - c.y) * strength;
      const p = screen.dipToScreenPoint({ x: Math.round(nx), y: Math.round(ny) });
      SetCursorPos(p.x, p.y);
    }, 16);
  } else if (!o.on) stopSteal();
});
function stopSteal() { if (steal) { clearInterval(steal); steal = null; } globalShortcut.unregister('Escape'); }
app.on('will-quit', () => { if (lan) lan.stop(true); stopSteal(); globalShortcut.unregisterAll(); });
