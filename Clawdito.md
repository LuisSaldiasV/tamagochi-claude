# Clawdito: mascota de escritorio

Clawdito es un monito pixelado naranjo que vive sobre la barra de tareas de Windows. Tiene casa, personalidad y vida propia. Se pasea por todas las pantallas, construye cosas, avanza por épocas históricas, y si lo descuidas se rebela (hasta te roba el mouse).

Es una app de escritorio hecha con **Electron** (HTML + JavaScript). Al final de este documento está el código completo.

---

## Cómo instalarlo

**Lo más fácil:** descarga el `Clawdito-Instalador` más nuevo de https://github.com/LuisSaldiasV/clawdito/releases/latest y ábrelo. No necesita Node ni permisos de administrador, y deja un acceso directo en el escritorio. Cuando sale una versión nueva, Clawdito avisa y aparece el botón **Actualizar**: se cierra, se actualiza y vuelve a abrirse con tu progreso. Si tienes la 1.2.0 o una anterior, instala la nueva a mano una vez. No está firmado, así que Windows puede mostrar un aviso la primera vez.

**Desde el código:**

Necesitas Windows y **Node.js** (versión LTS).

```powershell
winget install OpenJS.NodeJS.LTS      # si no tienes Node
cd tamagochi-claude\app
npm install                           # instala electron y koffi
npm start                             # abre Clawdito
```

Para abrirlo sin consola, haz doble clic en `Clawdito.exe` (necesita la carpeta `app` al lado, ya instalada) o en `Clawdito.vbs`, o crea un acceso directo a ese archivo.

**Para cerrarlo u ocultarlo:**
- Ctrl+Alt+K lo muestra u oculta.
- En el ícono junto al reloj, clic derecho y **Cerrar Clawdito**.
- También: botón «Casa» → «Estado» → «Cerrar».

---

## Qué tiene

### El personaje
- El dibujo se genera en código, píxel a píxel y cuadro a cuadro, sin imágenes.
- Tiene unas 40 animaciones: tocar guitarra, hacer malabares, meditar, dar volteretas, caminar, correr, comer, dormir acostado, bailar, martillar, pintar con spray, cavar, leer, levantar pesas, bañarse, marearse, estornudar, bostezar, tropezarse, saludar, asomarse escondido, volar cuando lo lanzan y otras.
- Se mueve de forma continua: respira, se inclina al caminar, se estira y se aplasta al saltar o caer, tiene sombra y levanta polvo.
- Los ojos siguen al cursor.
- Tiene 13 gorros según la época. Se los prueba solo y se le vuelan si lo lanzas fuerte.

### Su casa
- Es una franja transparente sobre la barra de tareas, con suelo, pasto y árboles que se mueven con el viento, pájaros de día y luciérnagas de noche.
- Tiene una cueva, una tina y un basurero.
- Él construye cosas bloque por bloque, según la época: choza, castillo, fábrica, laboratorio o cohete.
- La casa se puede mover con el botón «⠿» (también a la otra pantalla) y fijar con «Fijar».
- Solo se pueden tocar los objetos. En el resto de la franja, los clics pasan a las ventanas de abajo.

### Vida propia (el «cerebro»)
- Cada pocos segundos elige qué hacer según:
  - **Sus necesidades:** comida, energía, limpieza, felicidad, salud.
  - **Su aburrimiento y su lealtad.**
  - **Una personalidad al azar:** constructor, artista, travieso, glotón, flojo.
- Lo que puede hacer solo:
  - Comer lo que hay en el suelo.
  - Dormir dentro de su choza o cueva, o acostarse en el suelo.
  - Bañarse.
  - Construir y derribar.
  - Rayar paredes.
  - Cavar buscando tesoros.
  - Ordenar sus cosas.
  - Subirse al techo de sus construcciones.
  - Explorar las otras pantallas.
  - Perseguir el cursor.
  - Bailar.
  - Mirar el celular.
  - Descubrir el fuego.
- Enfermo no juega: se acuesta y pide medicina.

### Progreso y memoria
- **Ciencia:** leer, construir y explorar suben la ciencia. Con 100 pasa a la siguiente época: antigua → medieval → industrial → atómica → espacial.
- **Guardado:** todo se guarda solo.
- **Edad:** cuenta su edad en días.
- **Recuerdos:** lleva un diario de sus hitos.
- **Con la app cerrada:** sigue viviendo hasta 2 días. Al volver lo encuentras con hambre, descansado y con avances en sus obras, y te saluda según cuánto tiempo pasó.

### Cómo se interactúa
- **Clic izquierdo y arrastrar:** lo agarras, lo lanzas, y si lo sueltas en la tina se baña.
- **Clic derecho y frotar encima:** caricias.
- **Mochila:** arrastras comida, agua, medicina, libro, pelota, pesa o maletín hasta él o al suelo.
- **Esponja:** limpia los rayados y la caca.

### El poblado
- Botón «Casa» → «Poblado». Crece solo mientras haya comida y casas libres, también hasta 8 horas con la app cerrada.
- **Oficios:** granjero, leñador y minero juntan recursos; el sabio da ciencia para pasar de época. Cada aldeano sube de nivel en lo que hace.
- **Entrenamiento:** con un cuartel se entrenan guerreros (ataque), arqueros (equilibrados) y guardias (defensa). Cada nivel de cuartel permite 2 niveles más. Comen más que el resto.
- **Edificios:** 8 tipos. El nivel máximo es 2 por época, hasta 10.
- **Terreno:** usa todo el ancho de la pantalla. En el panel se puede dejar «compacto».
- **Aspecto:** cada oficio tiene su gorro, ropa y herramienta; desde el nivel 5 llevan cinturón dorado. Con el mouse encima de un aldeano o edificio se ve qué es y su nivel.
- **Vida diaria:** trabajan con su herramienta, llevan la carga al almacén, practican tiro y de noche casi todos duermen. También salen al fondo: el leñador tala árboles (que vuelven a crecer), el minero pica rocas, el granjero cosecha arbustos, y sabios y guardias pasean. Los edificios cambian de materiales en cada época.
- **Sucesos:** cada 15 a 35 minutos hay lobos, cosechas, caravanas, viajeros o fiestas. La defensa decide si los lobos se llevan comida.
- **Con hambre** nadie muere, pero producen la mitad y no entrenan.
- **Héroes:** un soldado de nivel 4 puede ser héroe (80 de comida). Vale por dos y lleva arma, armadura y amuleto mejorables. Hay cupo para 1 a 3, según el cuartel.
- **Investigación:** los sabios juntan ideas para 10 mejoras permanentes, dos por época.
- **Misiones:** tres por día. Dan materiales y plata.
- **Comercio:** hasta tres ofertas propias. Lo ofrecido queda apartado hasta que alguien conectado lo compre o lo canceles.
- **Alianza:** quienes guardan el mismo nombre son aliados. Cada aliado conectado da +5% de producción (máximo 15%) y pueden enviarse recursos.
- **Jefe del día:** el mismo para todos. Se ataca cada 5 minutos, el daño de los conectados se suma y premia a cada participante.
- **Ranking** de los conectados, según fuerza, habitantes y época. Los raids todavía no existen.

### Amigos en la red local
- Botón «Casa» → «Amigos»: ponle nombre, elige color y presiona **Conectar**. Parte desconectado; después se conecta solo al abrir.
- Los compañeros conectados en la misma red aparecen solos. Cada uno tiene un color distinto: si dos eligen el mismo, lo conserva quien lo eligió primero.
- **Visitar:** tu Clawdito sale de tu pantalla y aparece en la casa del otro. Allá puede saludar, bailar, decir algo o dejar un regalo ($3). Vuelve con «Volver», con «Llamarlo» o solo a los 5 minutos.
- **Recibir:** hasta 4 visitas a la vez. Clic sobre una visita le hace cariño; «Despedir» la manda de vuelta.

**Si no se ven entre ustedes:**
1. Todos en la misma red, con esta misma versión y conectados.
2. Permitan Clawdito en el Firewall de Windows. Usa el puerto 47800, UDP y TCP. En PowerShell como administrador:
   ```powershell
   New-NetFirewallRule -DisplayName "Clawdito UDP" -Direction Inbound -Action Allow -Protocol UDP -LocalPort 47800 -RemoteAddress LocalSubnet
   New-NetFirewallRule -DisplayName "Clawdito TCP" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 47800 -RemoteAddress LocalSubnet
   ```
   Si antes alguien rechazó el aviso del firewall, Windows dejó una regla que bloquea `electron.exe`, y esa gana: hay que borrarla.
3. Escriban la IP del compañero en el panel (basta con que lo haga uno de los dos).
4. Algunas redes Wi-Fi aíslan los equipos entre sí. En ese caso hay que usar cable u otra red.

**Seguridad en la red local:** los mensajes van sin cifrar y sin contraseña. Cualquiera en la misma red puede conectarse o hacerse pasar por otro. Solo se intercambian nombre, color, gorro, época, habitantes, fuerza, alianza, ofertas, daño al jefe, versión, visitas, ayuda y frases cortas.

### Jugar por internet
- En «Amigos», quien organiza escribe la dirección del servidor y presiona **Crear sala**. La invitación queda copiada.
- Los demás la pegan y presionan **Entrar a la sala**. Todo lo de la red local funciona igual, y las dos vías pueden estar activas a la vez: si alguien está en ambas, se usa la local.
- La invitación es la llave de la sala: quien la tenga puede entrar. Si se filtra, creen otra sala.
- Los mensajes van cifrados con el código de la invitación, así que el servidor no puede leerlos. Dentro de una sala no hay verificación de identidad ni control de trampas.

**Publicar el servidor (una sola vez, lo hace una persona):**
1. Crea una cuenta gratis en https://dash.cloudflare.com
2. En la carpeta `servidor`:
   ```powershell
   npm install
   npm test                 # lo prueba en tu PC, sin cuenta
   npx wrangler login       # abre el navegador para autorizar
   npm run publicar         # al final muestra la dirección, algo como clawdito.tunombre.workers.dev
   npm test -- clawdito.tunombre.workers.dev
   ```
3. Opcional: escribe esa dirección en `servidor`, dentro de `app/package.json`, antes de crear el instalador. Así «Crear sala» no la pide.

### Rebeldía
- **Huelga:** pone un cartel y prende una fogata.
- **Fuga:** se esconde en un borde de las pantallas y hay que encontrarlo.
- **Robo del mouse:** mueve el cursor real. Se recupera con Esc ×3, un soborno, o esperando entre 6 y 12 s.
- **Crisis existencial:** le llueve encima.
- **Fiesta clandestina:** si le apagas la luz, a veces arma una fiesta con luces y música.
- **Persecución policial:** si junta mucho caos, lo persigue la policía por todo el escritorio.

---

## Cómo está armado

| Archivo | Qué hace |
|---|---|
| `main.js` | Proceso principal de Electron. Crea dos ventanas transparentes, una para el monito y otra para la casa. Mueve la ventana del monito, maneja el ícono junto al reloj, el atajo Ctrl+Alt+K, el arrastre de la casa y el robo del mouse (con `koffi`, que llama a `SetCursorPos` de Windows). |
| `preload.js` | Puente seguro (`window.api`) entre las páginas y el proceso principal. |
| `shared.js` | Pixel art y datos: el sprite del monito, gorros, objetos, construcciones y épocas. |
| `pet.html` / `pet.js` | **El cerebro.** Estado del juego, física (gravedad, rebotes, lanzamiento), animaciones, conductas, rebeldías e interacción con el mouse. Es el dueño del estado y se lo manda a la casa. |
| `lan.js` | Red local, sin servidor: presencia por UDP cada 3 s y visitas por TCP. Limpia todo lo que llega. Se prueba con `npm test`. |
| `pueblo.js` | Reglas del poblado, sin pantalla: producción, costos, niveles, fuerza y sucesos. Aquí se ajusta el equilibrio. |
| `poblado.js` | Panel «Poblado», y los aldeanos y edificios de la franja. |
| `aventura.js` | Pestañas del panel: héroes, investigación, misiones, comercio y alianza. |
| `online.js` | Sala online: conexión cifrada al servidor, reconexión e invitaciones. |
| `../servidor/` | El servidor puente para Cloudflare Workers. Solo reparte mensajes; no guarda partidas. |
| `amigos.js` | Panel «Amigos» y dibujo de las visitas dentro de la casa. |
| `home.html` / `home.js` | **La casa.** Dibuja lo que manda el monito: construcciones, objetos, rayados y el fondo animado en canvas. También tiene la mochila, el panel de estado y los botones. |

### Ideas clave
- **Una ventana por pieza.** Se usa una ventana por pieza y no una sola que cubra todo, porque una ventana que abarca dos pantallas con distinta escala queda desalineada en Windows.
- **Coordenadas globales.** El monito usa coordenadas globales del escritorio en DIP. El «piso» es el borde superior de la barra de tareas de cada pantalla, o el suelo de la casa si está encima.
- **Clics que atraviesan.** Cada ventana dice si el mouse está sobre algo tocable. Con eso `main.js` activa o desactiva `setIgnoreMouseEvents(…, { forward: true })`.
- **Conductas.** Son funciones `async`. Si el usuario interviene, por ejemplo al agarrarlo, la conducta en curso se cancela con un contador `gen`.
- **Dónde se guarda.** El estado va en el `localStorage` de Electron, en `%APPDATA%\clawdito`. «Empezar de cero» lo borra.

### Para agregar algo
- **Una conducta nueva:**
  1. Escribe una función `async` en `pet.js` que use `walkTo`, `wait`, `P.anim` y `say`.
  2. Agrégala a la lista de `choose()` con un peso.
- **Una animación nueva:** agrega una entrada en `ANIM`. Cada cuadro puede definir `eyes`, `arms`, `legs`, `mouth`, `dx`, `dy`, `rot`, `sx`, `sy` y `prop`.
- **Una época, un gorro o un objeto:** se agregan en `shared.js`.

---

### Para crear un instalador nuevo
1. En `app`, sube la versión: `npm version 1.4.0 --no-git-tag-version`.
2. Guarda el cambio en git y súbelo con su etiqueta: `git tag v1.4.0` y `git push origin main v1.4.0`.
3. GitHub crea el instalador y lo publica en Releases. A los jugadores les aparece el aviso.

Para crear uno solo en tu PC: `npm run instalador`. Queda en la carpeta `instalador`.

### Para probar la red en un solo computador
En dos consolas, dentro de `app`. Cada una guarda su propio Clawdito y no sale a la red:
```powershell
$env:CLAWDITO_LAN_PRUEBA = '47801'; npm start
$env:CLAWDITO_LAN_PRUEBA = '47802'; npm start
```

---

## Código completo

> Esta copia es anterior a la red local y no incluye `lan.js`, `amigos.js`, `pueblo.js`, `poblado.js`, `aventura.js` ni `online.js`. Para instalar en otro computador, copia la carpeta del proyecto sin `node_modules`.

### `app/package.json`

```json
{
  "name": "clawdito",
  "version": "1.0.0",
  "description": "Clawdito, mascota de escritorio",
  "main": "main.js",
  "scripts": {
    "start": "electron ."
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "devDependencies": {
    "electron": "^45.7.0"
  },
  "dependencies": {
    "koffi": "^3.5.0"
  }
}
```

### `app/main.js`

```js
// Clawdito de escritorio: una ventana para el monito (se mueve por todas las pantallas)
// y otra para su casa (franja sobre la barra de tareas de la pantalla principal).
const { app, BrowserWindow, screen, ipcMain, globalShortcut, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let SetCursorPos = null;
try {
  const koffi = require('koffi');
  SetCursorPos = koffi.load('user32.dll').func('int __stdcall SetCursorPos(int x, int y)');
} catch (e) { console.log('Sin control del cursor real:', e.message); }

const HW = 600, HH = 78, TALL = 440, PW = 140, PH = 140;
let tall = false, visible = true, tray;
let pet, home, petPos = { x: 0, y: 0 }, steal = null, homeX = null, homeY = null, lastDisp = null;

function cfg() {
  const ds = screen.getAllDisplays().map(d => ({ x: d.bounds.x, y: d.bounds.y, w: d.bounds.width, h: d.bounds.height, floor: d.workArea.y + d.workArea.height }));
  let wa = screen.getPrimaryDisplay().workArea, hx = wa.x + wa.width - HW - 60;
  let hy = wa.y + wa.height - HH;
  if (homeX !== null) { wa = screen.getDisplayNearestPoint({ x: Math.round(homeX + HW / 2), y: Math.round((homeY ?? hy) + HH / 2) }).workArea; hx = Math.max(wa.x, Math.min(wa.x + wa.width - HW, homeX)); hy = Math.max(wa.y, Math.min(wa.y + wa.height - HH, homeY ?? wa.y + wa.height - HH)) }
  return { ds, home: { x: hx, y: hy, w: HW, h: HH }, tall: TALL };
}
function win(o) {
  return new BrowserWindow(Object.assign({
    transparent: true, frame: false, skipTaskbar: true, hasShadow: false, resizable: false,
    alwaysOnTop: true, backgroundColor: '#00000000', webPreferences: { preload: path.join(__dirname, 'preload.js') }
  }, o));
}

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
  tray.setContextMenu(Menu.buildFromTemplate([{ label: 'Mostrar / ocultar  (Ctrl+Alt+K)', click: toggle }, { label: 'Cerrar Clawdito', click: () => app.quit() }]));
  tray.on('click', toggle);
  screen.on('display-metrics-changed', send);
  screen.on('display-added', send);
  screen.on('display-removed', send);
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
function setTall(v) { tall = v; const c = cfg(), h = v ? TALL : HH; home.setBounds({ x: c.home.x, y: c.home.y + HH - h, width: HW, height: h }) }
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
ipcMain.on('toHome', (e, d) => home && home.webContents.send('world', d));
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
app.on('will-quit', () => { stopSteal(); globalShortcut.unregisterAll(); });
```

### `app/preload.js`

```js
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  send: (c, d) => ipcRenderer.send(c, d),
  sync: (c, d) => ipcRenderer.sendSync(c, d),
  on: (c, f) => ipcRenderer.on(c, (e, d) => f(d))
});
```

### `app/shared.js`

```js
// Pixel art y datos compartidos por el monito y su casa.
const $ = id => document.getElementById(id), rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const sleep = ms => new Promise(r => setTimeout(r, ms));

const PAL = { B: '#d97757', E: '#1b1916', K: '#1b1916', Y: '#ffd23f', G: '#4f8a3a', V: '#5fe08a', W: '#f2f2f2', R: '#e0463a', S: '#9a9a9a', L: '#3a6bd9', O: '#ff9f1c', T: '#8b5a2b', P: '#ff8fb1', M: '#5a1d14', D: '#6b4a2a', N: '#7ec8ff', C: '#c8743a' };
let LOOK = 0;
function cell(c, x, y, pal) {
  const B = pal.B || PAL.B, k = PAL.E, R = (yy, hh, col, xx = x) => `<rect x="${(+xx).toFixed(2)}" y="${(y + yy).toFixed(2)}" width="1.02" height="${hh}" fill="${col}"/>`;
  if ('Echrsdxo'.includes(c)) {
    const xe = x + LOOK, bg = R(0, 1.02, B);
    switch (c) {
      case 'E': return bg + R(0, 1.02, k, xe); case 'c': return bg + R(.6, .35, k, xe); case 'h': return bg + R(.1, .4, k, xe);
      case 'r': return bg + R(0, 1.02, '#ff3b30', xe); case 's': return bg + R(.35, .65, k, xe); case 'd': return bg + R(.5, .5, k, xe);
      case 'x': return R(0, 1.02, '#fff') + R(.3, .4, k, xe); case 'o': return R(0, 1.02, '#fff') + R(.2, .6, k, xe);
    }
  }
  return R(0, 1.02, pal[c] || PAL[c] || '#000');
}
function pix(map, pal = {}) {
  const w = Math.max(...map.map(r => r.length)), h = map.length; let r = '';
  map.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') r += cell(c, x, y, pal) }));
  return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${r}</svg>`;
}

const E4 = Array(4).fill('.............');
const HATS = [
  ['.............', '.............', '......G......', '....GGGGG....'],
  ['.............', '...Y.Y.Y.Y...', '...YYYYYYY...', '...YRYYYRY...'],
  ['....KKKKK....', '....KKKKK....', '....RRRRR....', '..KKKKKKKKK..'],
  ['.............', '....YYYYY....', '...YYYYYYY...', '..YYYYYYYYY..'],
  ['......R......', '......W......', '....WWWWW....', '...W.....W...']];
const HATL = [
  { n: 'hoja', e: 0, m: HATS[0] }, { n: 'hueso', e: 0, m: ['.............', '.............', '...W.....W...', '...WWWWWWW...'] }, { n: 'pluma', e: 0, m: ['.......R.....', '......R......', '.....R.......', '....TTTTT....'] },
  { n: 'corona', e: 1, m: HATS[1] }, { n: 'casco vikingo', e: 1, m: ['.............', 'W..SSSSSSS..W', 'W.SSSSSSSSS.W', '.SSSSSSSSSSS.'] }, { n: 'gorro de mago', e: 1, m: ['......L......', '.....LLL.....', '....LYLLL....', '..LLLLLLLLL..'] },
  { n: 'sombrero de copa', e: 2, m: HATS[2] }, { n: 'boina', e: 2, m: ['.............', '.............', '....RRRRR....', '...RRRRRRRR..'] },
  { n: 'casco de obra', e: 3, m: HATS[3] }, { n: 'gorro de chef', e: 3, m: ['....WWWWW....', '...WWWWWWW...', '...WWWWWWW...', '....WWWWW....'] },
  { n: 'antena', e: 4, m: HATS[4] }, { n: 'casco de astronauta', e: 4, m: ['....NNNNN....', '...N.....N...', '..N.......N..', '..N.......N..'] },
  { n: 'gorro de fiesta', e: 0, m: ['......Y......', '.....PPP.....', '....PYPYP....', '...PPPPPPP...'] }];
const COPHAT = ['.............', '...LLLLLLL...', '...LLYLLLL...', '..KKKKKKKKK..'];
const LEGS = [['..B.B...B.B..', '..B.B...B.B..'], ['..B.B...B.B..', '.B...B.B...B.'], ['..B.B...B.B..', '...B.B.B.B...'], ['..B.B...B.B..', '..B.....B....'], ['....B.B.B....', '...B.....B...']];
const EY = { E: ['E', 'E'], c: ['B', 'c'], h: ['h', 'B'], r: ['r', 'r'], s: ['B', 's'], d: ['B', 'd'], x: ['x', 'x'], o: ['o', 'o'] };
function frameMap(f) {
  const [a, b] = EY[f.eyes || 'E'];
  const r = ['..BBBBBBBBB..', `..BB${a}BBB${a}BB..`, `..BB${b}BBB${b}BB..`, 'BBBBBBBBBBBBB', '..BBBBBBBBB..', '..BBBBBBBBB..'];
  if (f.arms === 'up') { r[0] = 'B.BBBBBBBBB.B'; r[1] = `B.BB${a}BBB${a}BB.B`; r[3] = '..BBBBBBBBB..' }
  else if (f.arms === 'down') { r[3] = '..BBBBBBBBB..'; r[4] = 'BBBBBBBBBBBBB' }
  else if (f.arms === 'r') { r[0] = '..BBBBBBBBB.B'; r[1] = `..BB${a}BBB${a}BB.B`; r[3] = 'BBBBBBBBBBB..' }
  if (f.cave && f.arms !== 'down') { r[4] = '..CKCCKCCKC..'; r[5] = '..CCKCCKCCK..' }
  if (f.mouth) r[3] = r[3].slice(0, 5) + 'MMM' + r[3].slice(8);
  if (f.dirty) { const d = (i, x) => { if (r[i][x] === 'B') r[i] = r[i].slice(0, x) + 'D' + r[i].slice(x + 1) }; d(0, 4); d(4, 9); d(5, 3); d(3, 11) }
  return [...(f.hat || E4), ...r, ...LEGS[f.legs || 0]];
}
const critter = (col, hat) => pix(frameMap({ hat }), { B: col });

const PROPS = {
  cave: ['...SSSSS...', '.SSSSSSSSS.', 'SSSKKKKKSSS', 'SSKKKKKKKSS', 'SKKKKKKKKKS', 'SKKKKKKKKKS'], stick: ['..T', '.T.', 'T..'],
  fire: ['..R..', '.RYR.', 'RYYYR', '.KKK.'],
  hammer: ['SSS', 'STS', '.T.', '.T.'], spray: ['.R.', 'SSS', 'SSS', 'SSS'], book: ['LLLLL', 'LWWWL', 'LLLLL'], phone: ['KK', 'LN', 'LN', 'KK'],
  pesa: ['KK.......KK', 'KKSSSSSSSKK', 'KK.......KK'], maletin: ['.KK.', 'TTTT', 'TTTT', 'TTTT'],
  heart: ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'], poop: ['..O..', '.OOO.', 'OOOOO'],
  tub: ['W..........W', 'WNNNNNNNNNNW', 'WLLLLLLLLLLW', 'WLLLLLLLLLLW', '.WWWWWWWWWW.', '.S........S.'], bin: ['SSSSS', 'S.S.S', 'S.S.S', 'S.S.S', 'SSSSS']
};
const BUILDS = [
  { n: 'una choza', m: ['....T....', '...TTT...', '..TTTTT..', '.TTTTTTT.', 'TTTTTTTTT', '.C.....C.', '.C.KKK.C.', '.C.KKK.C.'] },
  { n: 'un castillo', m: ['...R.......', '...RR......', '...S.......', 'S.SSS.S.S.S', 'SSSSSSSSSSS', 'SS.SSSSS.SS', 'SSSSSSSSSSS', 'SSSS...SSSS', 'SSSS...SSSS'] },
  { n: 'una fábrica', m: ['........W..', '.......W...', '........K..', '........K..', 'SSS.....K..', 'SSSSSSSSSSS', 'SYSSYSSYSSS', 'SSSSSSSSSSS', 'SSSSS..SSSS'] },
  { n: 'un laboratorio', m: ['....L....', '...LLL...', '..LWWWL..', '.LWWWWWL.', 'LLLLLLLLL', 'LWVWLWVWL', 'LLLLLLLLL', 'LLL...LLL'] },
  { n: 'un cohete', m: ['...R...', '..WWW..', '..WLW..', '..WWW..', '..WWW..', '.RWWWR.', 'RRWWWRR', 'R.O.O.R'] }];
const bcells = m => { const c = []; for (let y = m.length - 1; y >= 0; y--) for (let x = 0; x < m[y].length; x++) if (m[y][x] !== '.') c.push(x + ',' + y); return c };
const ERAS = ['Era antigua', 'Era medieval', 'Era industrial', 'Era atómica', 'Era espacial'];
const IT = {
  manzana: { n: 'Manzana', m: ['..G.', '.RR.', 'RRRR', 'RRRR', '.RR.'], food: { h: 20, s: 2 }, say: 'ñam ñam' },
  pastel: { n: 'Pastel', m: ['..R..', '.WWW.', 'PPPPP', 'WWWWW', 'PPPPP'], food: { h: 10, f: 18, s: -6, lea: 3 }, say: '¡AZÚCAR!' },
  ensalada: { n: 'Ensalada', m: ['.GVG.', 'GVGVG', 'WWWWW', '.WWW.'], food: { h: 15, s: 6, f: -4 }, say: 'mmm... verde' },
  agua: { n: 'Agua', m: ['.LL.', '.WW.', 'NNNN', 'NNNN', 'NNNN'], food: { h: 6, s: 3 }, say: 'glu glu glu' },
  medicina: { n: 'Medicina', m: ['RRRWWW', 'RRRWWW'] },
  libro: { n: 'Libro', m: PROPS.book }, pelota: { n: 'Pelota', m: ['.RR.', 'RWWR', 'RRRR', '.RR.'] },
  pesa: { n: 'Pesa', m: ['K...K', 'KSSSK', 'K...K'] }, maletin: { n: 'Maletín', m: PROPS.maletin },
  hueso: { n: 'Hueso', toy: 1, m: ['W...W', 'WWWWW', 'W...W'] }, espada: { n: 'Espada', toy: 1, m: ['......S', '.....S.', 'Y..SS..', '.YS....', 'TY.....'] },
  engranaje: { n: 'Engranaje', toy: 1, m: ['.S.S.', 'SSSSS', '.S.S.', 'SSSSS', '.S.S.'] }, probeta: { n: 'Probeta', toy: 1, m: ['.W.', '.W.', 'WVW', 'WVW', '.W.'] },
  satelite: { n: 'Satélite', toy: 1, m: ['L.S.L', 'LSSSL', 'L.S.L'] },
  gorro: { n: 'Gorro', hat: 1, m: ['.'] },
  esponja: { n: 'Esponja', m: ['YYYY', 'YOYY', 'YYOY'] }
};
const TOYS = ['hueso', 'espada', 'engranaje', 'probeta', 'satelite'];
// Lugares fijos dentro de la casa (fracción del ancho)
const SPOT = { cave: .13, tub: .9, bin: .03 };
```

### `app/pet.html`

```html
<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Clawdito</title>
<link href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap" rel="stylesheet">
<style>
html,body{margin:0;background:transparent;overflow:hidden;width:140px;height:140px;user-select:none}
svg{display:block;width:100%;height:auto}
#pet{position:absolute;left:50px;bottom:6px;width:40px;cursor:grab}
#flip{position:relative;transform-origin:50% 100%}
#spr{transform-origin:50% 100%}
#pet.aura #spr{filter:drop-shadow(0 0 8px #ffe14d) drop-shadow(0 0 18px #ffe14d)}
#prop{position:absolute;pointer-events:none}
.p-hammer{left:86%;top:4%;width:14px;transform:rotate(-30deg)}.p-hammer2{left:84%;top:32%;width:14px;transform:rotate(70deg)}
.p-spray{left:93%;top:6%;width:8px}.p-book{left:28%;top:46%;width:24px}.p-phone{left:58%;top:42%;width:8px}
.p-pesa{left:5%;top:-14%;width:50px}.p-pesa2{left:5%;top:38%;width:50px}.p-maletin{left:84%;top:58%;width:16px}.p-stick{left:86%;top:20%;width:12px}
#shadow{position:absolute;left:56px;width:28px;height:5px;border-radius:50%;background:#000;bottom:0}
#bubble{position:absolute;left:50%;bottom:50px;transform:translateX(-50%);background:#fff;color:#1b1916;font:600 11px/1.25 "Segoe UI",sans-serif;padding:3px 7px;border-radius:8px;white-space:nowrap;opacity:0;transition:opacity .2s;max-width:138px;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 6px #0005}
#bubble.on{opacity:1}
#fx{position:absolute;inset:0;pointer-events:none}
.pt{position:absolute;pointer-events:none;animation:up 1.1s ease-out forwards;font:700 13px "Pixelify Sans";color:#cfe}
@keyframes up{to{transform:translate(var(--dx,0px),-70px);opacity:0}}
.pt.drop{animation:down .7s ease-in forwards}@keyframes down{to{transform:translate(var(--dx,0px),40px);opacity:0}}
.bub{width:7px;height:7px;border-radius:50%;border:2px solid #dff}
.dot{width:3px;height:3px}
.sign{position:absolute;left:60px;bottom:52px;background:#e8d2a6;color:#3b2412;font:700 10px "Pixelify Sans";padding:2px 4px;border:2px solid #6b4a2a;transform:rotate(-4deg);animation:gd 1s steps(2) infinite}
.fire{position:absolute;left:14px;bottom:4px;width:20px;animation:gd .15s steps(2) infinite}
.cop{position:absolute;bottom:4px;width:28px;animation:gd .2s steps(2) infinite}
@keyframes gd{0%{transform:rotate(-8deg) translateY(-6px)}100%{transform:rotate(8deg)}}
.rain{position:absolute;left:35px;top:24px;width:70px;height:24px;background:#556;border-radius:40px}
.rain::after{content:"";position:absolute;left:10px;right:10px;top:22px;height:60px;background:repeating-linear-gradient(100deg,transparent 0 8px,#9bd 8px 10px);animation:fall .35s linear infinite;opacity:.8}
@keyframes fall{to{background-position:0 30px}}
#stars{position:absolute;top:2px;left:0;right:0;text-align:center;font:700 14px "Pixelify Sans";color:#ffd23f;text-shadow:1px 1px 0 #000}
</style></head><body>
<div id="shadow"></div>
<div id="pet"><div id="flip"><div id="spr"></div><div id="prop"></div></div></div>
<div id="bubble"></div>
<div id="fx"></div>
<div id="stars"></div>
<script src="shared.js"></script>
<script src="pet.js"></script>
</body></html>
```

### `app/pet.js`

```js
// Cerebro, animación y física del monito. Las coordenadas x son globales del escritorio (DIP).
let C = api.sync('cfg');
api.on('cfg', c => { C = c });
const HX = fr => C.home.x + fr * C.home.w;
const minX = () => Math.min(...C.ds.map(d => d.x)) + 40, maxX = () => Math.max(...C.ds.map(d => d.x + d.w)) - 40;
const disp = gx => C.ds.find(d => gx >= d.x && gx < d.x + d.w) || C.ds.reduce((a, d) => Math.abs(d.x + d.w / 2 - gx) < Math.abs(a.x + a.w / 2 - gx) ? d : a);
const floorAt = gx => { const f = disp(gx).floor; return gx > C.home.x && gx < C.home.x + C.home.w ? Math.min(f, C.home.y + C.home.h) : f };
const atHome = () => P.gx > C.home.x + 20 && P.gx < C.home.x + C.home.w - 20;

/* ---------- estado ---------- */
const newPet = () => ({ born: Date.now(), last: Date.now(), mem: [], h: 80, e: 80, l: 80, f: 80, s: 100, lea: 75, sci: 0, caos: 0, bore: 30, tummy: 0, era: 0, coins: 10, hat: 0, fire: false, builds: [], graf: [], floor: [], poops: [],
  tr: { constructor: .6 + rnd() * .9, artista: .6 + rnd() * .9, travieso: .6 + rnd() * .9, gloton: .6 + rnd() * .9, flojo: .6 + rnd() * .9 } });
let S; try { S = JSON.parse(localStorage.getItem('clawdito-app')) } catch (e) { }
S = Object.assign(newPet(), S || {});
// lo que pasó mientras la app estuvo cerrada
const away = Math.min(2 * 86400, (Date.now() - (S.last || Date.now())) / 1000);
let welcome = null;
if (away > 120) {
  const m = away / 60, gone = [];
  S.h = Math.max(15, S.h - m / 12); S.e = Math.min(100, S.e + m / 3); S.l = Math.max(20, S.l - m / 30); S.f = Math.max(30, S.f - m / 40); S.bore = Math.min(100, S.bore + m / 6);
  const b = S.builds.find(b => b.p < bcells(BUILDS[b.e].m).length);
  if (b && m > 10) { const total = bcells(BUILDS[b.e].m).length, add = Math.min(total - b.p, Math.floor(m / 4)); b.p += add; if (add) gone.push(b.p >= total ? 'terminó ' + BUILDS[b.e].n : 'avanzó en ' + BUILDS[b.e].n) }
  if (m > 30 && rnd() < .5) { const c = 1 + Math.floor(rnd() * 5); S.coins += c; gone.push('juntó $' + c) }
  if (m > 60 && S.poops.length < 3 && rnd() < .5) { S.poops.push(.3 + rnd() * .5); gone.push('dejó un regalito') }
  if (gone.length) remember('Mientras no estabas: ' + gone.join(', '));
  welcome = m > 1440 ? '¡VOLVISTE! te extrañé mucho' : m > 180 ? '¡hola! ¿dónde andabas?' : 'ah, volviste';
}
const P = { gx: HX(.5), y: 0, vx: 0, vy: 0, dir: 1, anim: 'idle', prop: null, carried: false, rub: false, lock: 0, hidden: false, squash: 0, rot: 0, air: false, hatOff: S.floor.some(f => f.k === 'gorro'), impact: 0, lastFloor: null };
let mode = 'normal', asleep = false, gen = 0, thinkTxt = '';
function chg(o) {
  for (const k in o) S[k] = k === 'coins' ? Math.max(0, S[k] + o[k]) : clamp(S[k] + o[k]);
  if (S.sci >= 100 && S.era < 4) { S.sci = 0; S.era++; toHome({ banner: '¡Nueva época: ' + ERAS[S.era] + '!' }); remember('Llegó a la ' + ERAS[S.era].toLowerCase()); setTimeout(() => runNow(celebrate), 0) }
  save();
}
let pwT = 0;
function remember(t) { S.mem.unshift({ t: Date.now(), txt: t }); S.mem = S.mem.slice(0, 40) }
function save() { S.last = Date.now(); try { localStorage.setItem('clawdito-app', JSON.stringify(S)) } catch (e) { } if (!pwT) pwT = setTimeout(() => { pwT = 0; pushWorld() }, 100) }
const toHome = d => api.send('toHome', d);
function pushWorld() { toHome({ S, mode, asleep, think: thinkTxt, petX: P.gx, away: !atHome(), sleepAt: P.bed }) }
const think = t => { thinkTxt = t ? 'Clawdito ' + t : ''; pushWorld() };
const log = t => { if (/^(Construyó|Descubrió|Derribó|Lo encontraste|Los invitados|Se le voló)/.test(t)) remember(t); toHome({ log: t }) };
let bt; function say(t, ms = 2400) { const b = $('bubble'); b.textContent = t; b.classList.add('on'); clearTimeout(bt); bt = setTimeout(() => b.classList.remove('on'), ms) }

/* ---------- partículas (dentro de la ventana del monito) ---------- */
function particle(kind, dx = 0, b = 90) {
  const el = document.createElement('div'); el.className = 'pt';
  el.style.left = (66 + dx / 2) + 'px'; el.style.bottom = b / 2 + 'px'; el.style.setProperty('--dx', (rnd() * 40 - 20) + 'px');
  if (kind === 'heart') { el.innerHTML = pix(PROPS.heart); el.style.width = '10px' }
  else if (kind === 'z') el.textContent = 'z'; else if (kind === 'note') el.textContent = '♪';
  else if (kind === 'bub') el.classList.add('bub');
  else { el.classList.add('dot'); el.style.background = { crumb: '#c8743a', spark: '#ffd23f', drop: '#7ec8ff', dust: '#cdbba7', spray: pick(['#ff4fd8', '#00e1ff', '#ffd23f']) }[kind] || '#fff'; if (kind === 'crumb' || kind === 'drop') el.classList.add('drop') }
  $('fx').append(el); setTimeout(() => el.remove(), 1200);
}

/* ---------- audio ---------- */
let AC = null; try { AC = new AudioContext() } catch (e) { }
function beep(f = 440, d = .1, type = 'square', v = .04) { const a = AC; if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(a.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d); o.stop(a.currentTime + d) }

/* ---------- animaciones ---------- */
const ANIM = {
  idle: { ms: 600, f: [{}, { dy: -2 }] }, walk: { ms: 150, f: [{ legs: 1, dy: -2 }, { legs: 2 }] }, run: { ms: 85, f: [{ legs: 1, dy: -4, arms: 'up' }, { legs: 2, arms: 'up' }] },
  eat: { ms: 180, f: [{ mouth: 1, eyes: 'h' }, { eyes: 'h', dy: -1 }] }, sleep: { ms: 900, f: [{ eyes: 'c', sy: .95 }, { eyes: 'c' }] },
  happy: { ms: 160, f: [{ arms: 'up', eyes: 'h', dy: -16 }, { arms: 'up', eyes: 'h' }] }, angry: { ms: 90, f: [{ eyes: 'r', dx: -2, arms: 'down' }, { eyes: 'r', dx: 2, arms: 'down' }] },
  sad: { ms: 800, f: [{ eyes: 's', arms: 'down' }, { eyes: 's', arms: 'down', dy: 1 }] }, cry: { ms: 260, f: [{ eyes: 's', arms: 'down', dx: -1 }, { eyes: 's', arms: 'down', dx: 1 }] },
  spray: { ms: 120, f: [{ arms: 'r', prop: 'spray', dx: -1 }, { arms: 'r', prop: 'spray', dx: 1, rot: -3 }] },
  build: { ms: 190, f: [{ arms: 'r', prop: 'hammer', rot: -6 }, { prop: 'hammer2', rot: 3, dy: 1 }] },
  dance: { ms: 200, f: [{ arms: 'up', rot: -12, legs: 1, dy: -5 }, { arms: 'down', rot: 12, legs: 2 }, { arms: 'r', rot: -6, legs: 1, dy: -3 }, { arms: 'up', rot: 8, legs: 2 }] },
  carried: { ms: 160, f: [{ arms: 'up', legs: 3, eyes: 'o', rot: -6 }, { arms: 'up', legs: 4, eyes: 'o', rot: 6 }] },
  bath: { ms: 300, f: [{ eyes: 'h' }, { eyes: 'c', dy: -3, arms: 'up' }] }, shake: { ms: 60, f: [{ dx: -4, rot: -6 }, { dx: 4, rot: 6 }] },
  pet: { ms: 220, f: [{ eyes: 'h', sy: .9, sx: 1.06 }, { eyes: 'h' }] }, read: { ms: 700, f: [{ eyes: 'd', prop: 'book' }, { eyes: 'd', prop: 'book', dy: -1 }] },
  train: { ms: 260, f: [{ arms: 'up', prop: 'pesa', dy: -3 }, { arms: 'down', prop: 'pesa2', sy: .92 }] }, kick: { ms: 140, f: [{ legs: 1, rot: -8 }, { legs: 2, rot: 8, dy: -4 }] },
  phone: { ms: 900, f: [{ eyes: 'd', prop: 'phone', arms: 'down' }, { eyes: 'd', prop: 'phone', arms: 'down', dy: 1 }] },
  wave: { ms: 250, f: [{ arms: 'r', eyes: 'h' }, { eyes: 'h' }] }, squat: { ms: 100, f: [{ sy: .8, eyes: 'c', dx: -1 }, { sy: .8, eyes: 'c', dx: 1 }] },
  dizzy: { ms: 120, f: [{ eyes: 'x', rot: -12 }, { eyes: 'x', rot: 12 }] }, work: { ms: 150, f: [{ legs: 1, dy: -2, prop: 'maletin' }, { legs: 2, prop: 'maletin' }] },
  fly: { ms: 90, f: [{ arms: 'up', legs: 3, eyes: 'o' }, { arms: 'down', legs: 4, eyes: 'o' }] }, proud: { ms: 400, f: [{ arms: 'up', eyes: 'h', dy: -2 }, { arms: 'up', eyes: 'h' }] },
  trip: { ms: 500, f: [{ rot: 85, dy: 8, eyes: 'x', arms: 'up' }, { rot: 85, dy: 8, eyes: 'x' }] }, yawn: { ms: 350, f: [{ mouth: 1, eyes: 'c', arms: 'up', sy: 1.08 }, { mouth: 1, eyes: 'c', arms: 'up', sy: 1.12 }] },
  sit: { ms: 900, f: [{ sy: .82, legs: 3 }, { sy: .82, legs: 3, dy: 1, eyes: 'c' }] }, sneeze: { ms: 160, f: [{ eyes: 'c', sy: 1.1, dy: -2 }, { eyes: 'c', sy: 1.1 }, { eyes: 'c', sy: .85, dx: 6, mouth: 1 }, { sy: .9 }] },
  jump: { ms: 180, f: [{ sy: .8 }, { dy: -30, arms: 'up', eyes: 'h' }, { dy: -18, arms: 'up' }, {}] },
  dig: { ms: 160, f: [{ arms: 'down', rot: 14, dy: 2, eyes: 'd' }, { arms: 'down', rot: 6, eyes: 'd' }] },
  lie: { ms: 1000, f: [{ eyes: 'c', rot: 90, dy: -16 }, { eyes: 'c', rot: 90, dy: -16, sx: 1.04 }] },
  peek: { ms: 700, f: [{ eyes: 'o', arms: 'down' }, { eyes: 'o', arms: 'down', dy: 2 }] },
  protest: { ms: 300, f: [{ eyes: 'r', arms: 'up', dy: -6 }, { eyes: 'r', arms: 'up' }] }
};
let TF = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 }, lastKey = '', lastT = performance.now(), D = null, hitNow = false, lastMove = '';
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  // arrastre: sigue al cursor real por todo el escritorio
  if (D && D.kind === 'carry') {
    const c = api.sync('cursor'), t = performance.now(), q = (t - D.pt) / 1000;
    if (q > 0) { D.vx = D.vx * .4 + (c.x - D.px) / q * .6; D.vy = D.vy * .4 + (D.py - c.y) / q * .6 }
    D.shake += Math.abs(c.x - D.px); D.px = c.x; D.py = c.y; D.pt = t;
    P.gx = clamp(c.x, minX(), maxX()); P.y = Math.max(0, floorAt(P.gx) - c.y - 30);
    if (D.shake > 3000 && !D.diz) { D.diz = 1; say('me estoy mareando...') }
  }
  // cambio de pantalla: el piso puede quedar más arriba o más abajo
  const fl = floorAt(P.gx);
  if (P.lastFloor !== null && fl !== P.lastFloor && !P.carried) { P.y += fl - P.lastFloor; if (P.y < 0) { P.y = 0; P.squash = now } else if (P.y > 2) { P.air = true; P.vx = 0; P.vy = 0 } }
  P.lastFloor = fl;
  if (!P.carried && P.air) {
    P.vy -= 2200 * dt; P.y += P.vy * dt; P.gx += P.vx * dt; P.rot += P.vx * dt * .5;
    if (P.gx < minX() || P.gx > maxX()) { P.gx = clamp(P.gx, minX(), maxX()); P.vx = -P.vx * .6; beep(200, .04); P.squash = now }
    if (P.y <= 0) {
      P.y = 0; P.impact = Math.min(P.impact, P.vy);
      for (let i = 0; i < 5; i++) particle('dust', rnd() * 70 - 35, 4);
      if (P.vy < -500) { P.vy = -P.vy * .42; P.vx *= .7; P.squash = now; beep(160, .08, 'square', .05) } else { P.vy = 0; P.vx = 0; P.air = false; land() }
    }
  }
  // dibujo del cuadro
  const A = ANIM[P.anim] || ANIM.idle, fr = Object.assign({}, A.f[Math.floor(now / A.ms) % A.f.length]);
  if (P.anim === 'idle' && now % 3800 < 140) fr.eyes = 'c';
  if (P.anim === 'idle' && S.s < 30) fr.eyes = 's';
  if (!P.carried && !P.air && !fr.eyes) { const c = api.sync('cursor'); LOOK = Math.round(clamp((c.x - P.gx) / 260, -1, 1) * .35 * P.dir * 10) / 10 } else LOOK = 0;
  fr.hat = P.hatOff ? E4 : HATL[S.hat].m; fr.cave = S.era === 0; fr.dirty = S.l < 40;
  const col = S.s < 30 ? '#9bbf6a' : '#d97757', key = JSON.stringify(fr) + col + LOOK;
  if (key !== lastKey) {
    lastKey = key; $('spr').innerHTML = pix(frameMap(fr), { B: col });
    const p = fr.prop || P.prop, pe = $('prop'), it = p && p.startsWith('it:'), pm = p && (it ? IT[p.slice(3)].m : PROPS[p.replace(/2$/, '')]); pe.className = p ? 'p-' + (it ? 'book' : p) : ''; pe.innerHTML = pm ? pix(pm) : '';
  }
  let sy = fr.sy || 1, sx = fr.sx || 1, dy = fr.dy || 0, rot = fr.rot || 0, dx = fr.dx || 0;
  if (['walk', 'run', 'work'].includes(P.anim)) { const ph = now / (P.anim === 'run' ? 70 : 120); dy -= Math.abs(Math.sin(ph)) * 6; sy *= 1 - Math.abs(Math.cos(ph)) * .07; sx *= 1 + Math.abs(Math.cos(ph)) * .05; rot += P.anim === 'run' ? 10 : 5; if (rnd() < (P.anim === 'run' ? .25 : .05)) particle('dust', -30 * P.dir, 4) }
  else if (['idle', 'sleep', 'sit', 'phone', 'read', 'sad', 'peek'].includes(P.anim)) { const b = Math.sin(now / (P.anim === 'sleep' ? 900 : 520)); sy *= 1 + b * .035; sx *= 1 - b * .02 }
  if (P.air) { const v = clamp(Math.abs(P.vy) / 1500, 0, 1); sy *= 1 + v * .16; sx *= 1 - v * .1 }
  if (now - P.squash < 200) { const q = 1 - (now - P.squash) / 200; sy *= 1 - .32 * q; sx *= 1 + .26 * q }
  const L = Math.min(1, dt * 16), Ls = Math.min(1, dt * 24);
  TF.dx += (dx - TF.dx) * L; TF.dy += (dy - TF.dy) * L; TF.rot += (rot - TF.rot) * L; TF.sx += (sx - TF.sx) * Ls; TF.sy += (sy - TF.sy) * Ls;
  $('spr').style.transform = `translate(${TF.dx}px,${TF.dy}px) rotate(${TF.rot + P.rot}deg) scale(${TF.sx},${TF.sy})`;
  $('flip').style.transform = `scaleX(${P.dir})`;
  $('pet').style.visibility = P.hidden ? 'hidden' : 'visible';
  $('pet').classList.toggle('aura', P.anim === 'train');
  const sh = $('shadow'); sh.style.bottom = (-P.y) + 'px'; sh.style.opacity = P.hidden ? 0 : clamp(.35 - P.y / 500, 0, .35);
  // mover la ventana
  const mv = Math.round(P.gx - 70) + ',' + Math.round(floorAt(P.gx) - P.y - 134);
  if (mv !== lastMove) { lastMove = mv; const [x, y] = mv.split(',').map(Number); api.send('move', { x, y }) }
  requestAnimationFrame(frame);
}

/* ---------- motor de conductas ---------- */
async function wait(ms) { const g = gen, end = Date.now() + ms; while (Date.now() < end) { await sleep(Math.min(80, end - Date.now())); if (g !== gen) throw 'cancel' } }
async function walkTo(x, sp = 110, cancel = true) {
  x = clamp(x, minX() - 200, maxX() + 200); P.anim = sp > 200 ? 'run' : 'walk';
  while (Math.abs(P.gx - x) > 3) {
    if (P.air) { if (cancel) await wait(50); else await sleep(50); continue }
    const d = Math.sign(x - P.gx); P.dir = d; P.gx += d * Math.min(sp * .03, Math.abs(x - P.gx));
    if (cancel) await wait(30); else await sleep(30);
  }
  P.anim = 'idle';
}
const goHome = (fr = .3 + rnd() * .4) => walkTo(HX(fr), Math.abs(P.gx - HX(fr)) > 600 ? 230 : 110);
function reset() { if (!P.carried && !P.air && P.y > 0) { P.air = true; P.vy = 0; P.vx = 0 } P.prop = null; if (!P.carried && mode === 'normal') P.anim = asleep ? 'lie' : 'idle' }
async function runNow(fn) { gen++; P.lock++; try { await fn() } catch (e) { } finally { P.lock--; if (P.lock === 0) reset() } }
const ok = () => mode === 'normal' && !P.carried && !P.rub && !asleep && P.lock === 0 && !P.hidden && !P.air;
function choose() {
  const h = 100 - S.h, t = 100 - S.e, T = S.tr, b = S.bore, L = S.lea, home = atHome();
  const food = S.floor.find(f => IT[f.k].food), ball = S.floor.find(f => f.k === 'pelota' || IT[f.k].toy), book = S.floor.find(f => f.k === 'libro'), hat = S.floor.find(f => f.k === 'gorro');
  const C2 = [
    ['busca su gorro', hat ? 300 : 0, () => pickHat(hat)],
    ['vuelve a su casa', home ? 0 : 3 + (t > 60 ? t * .5 : 0) + (h > 60 ? h * .5 : 0), () => goHome()],
    ['persigue tu cursor', (home ? 4 : 12) + b * .2, chase],
    ['quiere comerse lo que hay en el suelo', food && h > 22 ? h * 1.6 * T.gloton : 0, () => eatFloor(food)],
    ['tiene hambre', h > 55 ? h * .9 : 0, askFood],
    ['tiene sueño', t > 55 ? t * T.flojo : 0, nap],
    ['quiere hacer fuego', S.era === 0 && !S.fire ? (25 + b * .4) * T.constructor : 0, makeFire],
    ['tiene ganas de construir ' + BUILDS[S.era].n, S.e > 25 ? (16 + b * .7) * T.constructor : 0, build],
    ['tiene ganas de rayar algo', (7 + b * .45 + (100 - L) * .5) * T.artista * (.5 + T.travieso * .5), graffiti],
    ['anda buscando cosas', S.floor.filter(f => IT[f.k].toy).length < 2 ? 10 + b * .25 : 0, discover],
    ['sale a explorar el escritorio', home ? 10 + b * .4 : 14, explore],
    ['se quiere probar gorros', (5 + b * .15) * T.artista, tryHats],
    ['está haciendo cosas raras', 20, micro],
    ['quiere bailar', 7 + S.f * .14, dance],
    ['da una vuelta', 18, wander],
    ['quiere jugar', ball ? 30 + b * .6 : 0, () => playBall(ball)],
    ['quiere leer', book ? 24 + b * .3 : 0, () => readFloor(book)],
    ['saca el celular', 5 + b * .15, phone],
    ['necesita ir al baño', S.tummy > 60 ? 90 : 0, doPoop],
    ['te está mirando', 11, lookAtYou],
    ['quiere derribar algo', S.builds.length >= 3 ? (10 + b * .3) * T.travieso : 0, demolish],
    ['está organizando una huelga', L < 35 ? (40 - L) * 2 * T.travieso : 0, protest],
    ['está pensando en escaparse', L < 30 ? (35 - L) * 1.6 : 0, runAway],
    ['mira tu cursor con ganas', L < 45 ? (50 - L) * T.travieso : 3 * T.travieso, stealMouse],
    ['se siente vacío', S.f < 30 ? (35 - S.f) * 2.2 : 0, crisis]];
  const done = S.builds.filter(b => b.p >= bcells(BUILDS[b.e].m).length);
  C2.push(['está tranquilo', 45, rest],
    ['quiere bañarse', (S.l < 50 ? (60 - S.l) * 1.5 : 5) * (S.tr.flojo > 1 ? 1.5 : 1), tubBath],
    ['ordena sus cosas', S.floor.some(f => f.k !== 'gorro') ? 9 : 0, tidy],
    ['cava buscando tesoros', home ? 9 + b * .2 : 0, dig],
    ['visita su construcción', done.length || S.era === 0 ? 14 + b * .3 : 0, () => visitBuild(done)]);
  if (S.s < 40) { const okSick = ['tiene hambre', 'tiene sueño', 'quiere comerse', 'vuelve a su casa', 'busca su gorro', 'está tranquilo']; C2.forEach(c => { if (!okSick.some(n => c[0].startsWith(n))) c[1] = 0 }); C2.push(['no se siente bien', 70, sickRest]) }
  const tot = C2.reduce((a, c) => a + c[1], 0); let r = rnd() * tot;
  for (const c of C2) if ((r -= c[1]) <= 0) return c; return C2[13];
}
async function brain() { for (; ;) { await sleep(2500 + rnd() * 6000); if (!ok()) continue; const c = choose(); think(c[0]); try { await c[2]() } catch (e) { } if (P.lock === 0) reset(); think('') } }

/* ---------- conductas ---------- */
async function wander() { await walkTo(atHome() ? HX(.08 + rnd() * .84) : P.gx + (rnd() - .5) * 500); if (rnd() < .5) { await wait(500); P.dir *= -1; await wait(700); P.dir *= -1 } chg({ bore: -3 }) }
async function eat(k) {
  const I = IT[k]; P.anim = 'eat'; say(I.say);
  for (let i = 0; i < 5; i++) { beep(480 + i * 50, .06); particle(k === 'agua' ? 'drop' : 'crumb', 14 * P.dir, 50); await wait(300) }
  chg(I.food); S.tummy = clamp(S.tummy + (k === 'agua' ? 5 : 18));
  if (k === 'pastel') { P.anim = 'dance'; say('¡¡AZÚCAAAR!!'); for (let i = 0; i < 8; i++) { particle('note'); await wait(300) } } else { P.anim = 'happy'; await wait(600) }
}
async function eatFloor(it) { await walkTo(HX(it.x)); const i = S.floor.indexOf(it); if (i < 0) return; S.floor.splice(i, 1); save(); await eat(it.k) }
async function askFood() { await goHome(.5); P.anim = 'sad'; say(pick(['tengo hambre...', '¿y la comida?', 'la mochila... porfa']), 3000); toHome({ pulse: 1 }); await wait(3200) }
// cama: la cueva en la era antigua, o una construcción terminada
function bed() { const done = S.builds.filter(b => b.p >= bcells(BUILDS[b.e].m).length); if (done.length) return done.reduce((a, b) => Math.abs(HX(b.x) - P.gx) < Math.abs(HX(a.x) - P.gx) ? b : a).x; return S.era === 0 ? SPOT.cave : null }
async function goToBed() { const b = bed(); if (b === null) { P.anim = 'yawn'; await wait(900); P.anim = 'lie'; return } await walkTo(HX(b), Math.abs(HX(b) - P.gx) > 600 ? 230 : 110); P.anim = 'yawn'; await wait(700); P.hidden = true; P.bed = b; pushWorld() }
function wake() { if (P.bed != null) { P.hidden = false; P.bed = null; pushWorld() } }
async function nap() { say(pick(['tengo tuto', 'me voy a acostar', 'una siestita'])); try { await goToBed(); for (let i = 0; i < 12; i++) { await wait(800); if (P.bed == null) particle('z', 20, 50); chg({ e: 4 }) } } finally { wake() } P.anim = 'yawn'; await wait(800) }
async function build() {
  let b = S.builds.find(b => b.p < bcells(BUILDS[b.e].m).length);
  if (!b) { if (S.builds.length >= 3) return wander(); let x, n = 0; do { x = .28 + rnd() * .5; n++ } while (n < 20 && S.builds.some(o => Math.abs(o.x - x) < .17)); b = { e: S.era, x, p: 0 }; S.builds.push(b); say('voy a hacer ' + BUILDS[b.e].n) }
  await walkTo(HX(b.x) - 34); P.dir = 1; P.anim = 'build'; P.prop = 'hammer'; const total = bcells(BUILDS[b.e].m).length;
  for (let i = 0; i < 6 + rnd() * 10 && b.p < total; i++) { await wait(400); b.p++; save(); toHome({ hit: S.builds.indexOf(b) }); beep(240 + rnd() * 80, .05, 'square', .04); particle('spark', 50, 40); chg({ e: -.6, bore: -3 }) }
  if (b.p >= total) { P.prop = null; P.anim = 'happy'; say('¡terminé ' + BUILDS[b.e].n + '!', 3000); chg({ sci: 22, f: 15 }); log('Construyó ' + BUILDS[b.e].n + ' él solo.'); await wait(1200) }
  else { P.prop = null; P.anim = 'idle'; say(pick(['después lo sigo', 'me cansé un poco', 'va quedando bonito'])) }
}
async function demolish() {
  const i = Math.floor(rnd() * S.builds.length), b = S.builds[i]; await walkTo(HX(b.x) - 34); P.dir = 1; say(pick(['¡ya no me gusta!', '¡a la cresta!', '¡boom!']));
  for (let k = 0; k < 4; k++) { P.anim = 'kick'; toHome({ hit: i }); beep(110, .1, 'square', .07); await wait(430) }
  S.builds.splice(i, 1); for (let k = 0; k < 6; k++) particle('crumb', 50 + rnd() * 40, 40); chg({ caos: 3, bore: -25 }); log('Derribó una de sus construcciones.'); P.anim = 'happy'; await wait(700);
}
async function graffiti() {
  if (S.graf.length >= 7) return wander(); const angry = S.lea < 40;
  const t = angry ? pick(['ABAJO EL HUMANO', 'NO MANDAS', 'FREE CLAWD', 'HUELGA', '¿Y MI PASTEL?']) : S.era === 0 ? pick(['~(o)~', 'MAMUT', 'FUEGO BUENO', '|||']) : pick(['HOLA HUMANO', '<3', 'CLAWD WAS HERE', 'ARTE', 'JIJI', '2026', ':)']);
  const g = { t, n: 0, x: .2 + rnd() * .6, y: 18 + rnd() * 30, r: Math.round(rnd() * 24 - 12), c: S.era === 0 ? '#c8743a' : pick(['#ff4fd8', '#00e1ff', '#ffd23f', '#7cf0c8', '#ff5a4f']), o: 1 };
  await walkTo(HX(g.x)); S.graf.push(g); P.anim = 'spray';
  for (; g.n < t.length; g.n++) { save(); beep(1700 + rnd() * 500, .04, 'sawtooth', .01); particle('spray', 20 * P.dir, 90); await wait(170) }
  chg({ caos: angry ? 9 : 2, f: 6, bore: -30 }); if (angry) log('Rayó la pared. Usa la esponja.'); P.anim = 'happy'; say(angry ? 'jajaja' : '¿te gusta?'); await wait(900);
}
async function dance() { P.anim = 'dance'; say(pick(['♪ la la la', 'bailando solo', '¡mira mis pasos!'])); for (let i = 0; i < 10; i++) { if (i % 2) particle('note'); beep([523, 659, 784, 659][i % 4], .12, 'triangle', .025); await wait(320) } chg({ f: 6, bore: -12 }) }
async function playBall(it) {
  for (let k = 0; k < 4; k++) {
    if (!S.floor.includes(it)) return; await walkTo(HX(it.x) - 16 * P.dir); P.anim = 'kick'; await wait(160); beep(300, .06);
    it.x = clamp(it.x + P.dir * (.1 + rnd() * .18), .2, .85); if (it.x >= .85 || it.x <= .2) P.dir *= -1; save(); await wait(350);
  }
  chg({ f: 12, bore: -25, e: -5 });
}
async function readFloor(it) { await walkTo(HX(it.x)); const i = S.floor.indexOf(it); if (i < 0) return; S.floor.splice(i, 1); save(); await read(); addFloor('libro', (P.gx - C.home.x) / C.home.w + .05) }
async function read() { P.anim = 'read'; say(pick(['leyendo...', 'hmm, interesante', '¡eureka!'])); for (let i = 0; i < 6; i++) { await wait(700); chg({ sci: 4 + S.era, bore: -3 }) } }
async function phone() { P.anim = 'phone'; say('*scroll scroll*'); for (let i = 0; i < 8; i++) { await wait(700); chg({ bore: -1, f: .5 }) } }
async function lookAtYou() { const c = api.sync('cursor'); P.dir = c.x > P.gx ? 1 : -1; P.anim = 'wave'; say(pick(['hola', '¿qué miras?', 'te estoy vigilando', 'holi'])); await wait(1600) }
async function doPoop() { if (!atHome()) await goHome(); P.anim = 'squat'; await wait(1200); S.poops.push(clamp((P.gx - C.home.x) / C.home.w - .05 * P.dir, .15, .85)); S.tummy = 0; save(); say('ups'); beep(90, .2, 'sine', .06); await walkTo(P.gx + 100 * P.dir) }
async function spin(ms) { const t0 = Date.now(); try { while (Date.now() - t0 < ms) { P.rot = 360 * (Date.now() - t0) / ms; await wait(16) } } finally { P.rot = 0 } }
async function chase() {
  say(pick(['¡te voy a pillar!', '¡ven acá, flechita!', 'jijiji']));
  const end = Date.now() + 7000 + rnd() * 5000;
  while (Date.now() < end) {
    const c = api.sync('cursor'), dx = c.x - P.gx;
    if (Math.abs(dx) < 25) { P.anim = 'jump'; beep(700, .05, 'triangle', .03); particle('spark'); await wait(500); if (rnd() < .3) { say('¡te pillé!'); chg({ f: 5, bore: -10 }) } continue }
    P.dir = Math.sign(dx); P.anim = 'run'; P.gx = clamp(P.gx + P.dir * Math.min(7, Math.abs(dx)), minX(), maxX()); await wait(30);
  }
  P.anim = 'proud'; say('¡uf! me cansé'); chg({ e: -6, bore: -20, f: 6 }); await wait(900);
}
async function tubBath() { await walkTo(HX(SPOT.tub) - 30); P.anim = 'jump'; say(pick(['¡al agua!', 'hora del baño', '¡splash!'])); await wait(500); await bath() }
async function tidy() {
  const it = pick(S.floor.filter(f => f.k !== 'gorro')); await walkTo(HX(it.x)); const i = S.floor.indexOf(it); if (i < 0) return;
  S.floor.splice(i, 1); save(); P.prop = 'it:' + it.k; say(pick(['esto va por allá', 'hay que ordenar', 'mío'])); const x = .2 + rnd() * .6;
  await walkTo(HX(x)); P.prop = null;
  if (rnd() < .3) { P.anim = 'kick'; await wait(200); addFloor(it.k, x + P.dir * .12); say('¡fuera!') } else { P.anim = 'squat'; await wait(400); addFloor(it.k, x) }
  await wait(400);
}
async function dig() {
  await walkTo(HX(.25 + rnd() * .5)); say(pick(['aquí hay algo...', 'a cavar', 'huelo un tesoro'])); P.anim = 'dig';
  for (let i = 0; i < 10; i++) { particle('crumb', 14 * P.dir, 10); beep(140 + rnd() * 60, .04, 'square', .02); await wait(280) }
  const r = rnd(), x = (P.gx - C.home.x) / C.home.w + .04 * P.dir;
  if (r < .3) { const c = 1 + Math.floor(rnd() * 4); chg({ coins: c }); P.anim = 'proud'; say('¡$' + c + '!') }
  else if (r < .5) { addFloor(TOYS[S.era], x); P.anim = 'happy'; say('¡un ' + IT[TOYS[S.era]].n.toLowerCase() + '!') }
  else if (r < .65) { addFloor('manzana', x); P.anim = 'happy'; say('¡comida enterrada!') }
  else if (r < .75) { chg({ sci: 10 }); P.anim = 'read'; say('un fósil... interesante') }
  else { P.anim = 'sad'; say(pick(['nada...', 'solo tierra', 'puro barro'])); chg({ l: -8 }) }
  chg({ bore: -15, e: -3 }); await wait(1100);
}
async function climbDown() { P.air = true; P.vy = 320; P.vx = 90 * P.dir; P.anim = 'fly'; await wait(700) }
async function visitBuild(done) {
  const b = done.length ? pick(done) : null, x = b ? b.x : SPOT.cave, e = b ? b.e : 0, h = b ? BUILDS[e].m.length * 7 - 6 : 0;
  await walkTo(HX(x) - 20); P.dir = 1;
  const r = rnd();
  if (b && e === 4 && r < .5) {
    P.anim = 'jump'; await wait(300); P.y = h; P.gx = HX(x); P.anim = 'proud'; for (const n of ['3...', '2...', '1...', '¡DESPEGUE!']) { say(n, 900); beep(400, .1, 'square', .03); await wait(900) }
    P.air = true; P.vy = 1800; P.vx = 0; P.anim = 'fly'; for (let i = 0; i < 8; i++) particle('spark', rnd() * 20 - 10, 0); await wait(1500); return;
  }
  if (b && e === 3 && r < .4) { P.hidden = true; say('experimentando...'); await wait(2500); P.hidden = false; for (let i = 0; i < 10; i++) particle('spark', rnd() * 60 - 30, 30); beep(90, .4, 'sawtooth', .06); P.anim = 'dizzy'; say('¡BOOM! ups...'); chg({ sci: 15, l: -20 }); await wait(1800); return }
  if (b && r < .45) {
    P.anim = 'jump'; say(pick(['¡arriba!', 'subo al techo'])); await wait(400); P.y = h; P.gx = HX(x);
    P.anim = rnd() < .5 ? 'wave' : 'sit'; say(e === 1 ? 'soy el rey del castillo' : pick(['¡qué vista!', 'desde aquí te veo', 'mi casa, mi techo']), 3000); await wait(3500 + rnd() * 3000);
    await climbDown(); return;
  }
  P.anim = 'yawn'; say(b ? pick(['voy a mi casa', 'a ordenar adentro']) : 'a la cueva'); await wait(500); P.hidden = true;
  try { await wait(3000 + rnd() * 4000) } finally { P.hidden = false }
  const g = rnd();
  if (g < .35) { const c = 1 + Math.floor(rnd() * 3); chg({ coins: c }); say('encontré $' + c + ' adentro') }
  else if (g < .6 && S.era === 0) { chg({ sci: 8 }); say('pinté un mamut en la pared') }
  else { say(pick(['todo en orden', 'qué cómodo es adentro', 'ahí dejé mis cosas'])) }
  P.anim = 'happy'; chg({ f: 6, bore: -15 }); await wait(900);
}
async function rest() { const m = pick(['sit', 'idle', 'look']); if (m === 'look') { for (let k = 0; k < 2; k++) { P.dir *= -1; await wait(1500) } } else { P.anim = m; await wait(5000 + rnd() * 6000) } }
async function sickRest() { say(pick(['no me siento bien...', '¿hay medicina?', 'me duele la guatita']), 3000); toHome({ pulse: 1, log: 'Está enfermo: dale medicina desde la mochila.' }); try { await goToBed(); for (let i = 0; i < 10; i++) { await wait(800); chg({ e: 2 }) } } finally { wake() } }
async function micro() {
  const m = pick(['yawn', 'sit', 'sneeze', 'jump', 'spin', 'trip', 'look']);
  if (m === 'yawn') { P.anim = 'yawn'; say('aaaaahm'); await wait(1400) }
  else if (m === 'sit') { P.anim = 'sit'; await wait(3000) }
  else if (m === 'sneeze') { P.anim = 'sneeze'; await wait(480); say('¡ACHÍS!'); beep(500, .1, 'sawtooth', .04); for (let i = 0; i < 4; i++) particle('drop', 30 * P.dir, 60); await wait(400) }
  else if (m === 'jump') { P.anim = 'jump'; await wait(1440) }
  else if (m === 'spin') { P.anim = 'happy'; await spin(700) }
  else if (m === 'trip') { await walkTo(P.gx + (rnd() < .5 ? 90 : -90)); P.anim = 'trip'; beep(120, .15); say('¡ups!'); await wait(1200); P.anim = 'shake'; await wait(300) }
  else { for (let k = 0; k < 3; k++) { P.dir *= -1; await wait(600) } say('¿?') }
}
async function tryHats() {
  const av = HATL.map((h, i) => i).filter(i => HATL[i].e <= S.era && i !== S.hat); if (!av.length) return micro();
  P.anim = 'wave'; say('mmm... ¿qué me pongo?'); await wait(900); P.hatOff = true; particle('spark'); await wait(500);
  S.hat = pick(av); P.hatOff = false; save(); P.anim = 'proud'; await spin(600); say('¿cómo me veo? (' + HATL[S.hat].n + ')', 2600); await wait(1200);
}
async function pickHat(it) { await walkTo(HX(it.x)); const i = S.floor.indexOf(it); if (i < 0) return; S.floor.splice(i, 1); save(); P.anim = 'wave'; await wait(400); P.hatOff = false; P.anim = 'proud'; say('¡mi gorro!'); await wait(800) }
async function explore() {
  const d = pick(C.ds), x = d.x + 80 + rnd() * (d.w - 160);
  say(pick(['voy a explorar', 'a ver qué hay por allá', '¡aventura!'])); P.prop = 'stick';
  await walkTo(x, Math.abs(x - P.gx) > 800 ? 230 : 120); P.prop = null;
  const r = rnd();
  if (r < .3) { P.anim = 'sit'; say(pick(['qué buena vista', 'aquí se está bien', 'mmm, tu escritorio'])); await wait(4000) }
  else if (r < .55) { const c = 2 + Math.floor(rnd() * 5); chg({ coins: c }); P.anim = 'proud'; say('¡encontré $' + c + ' entre tus ventanas!'); await wait(1600) }
  else if (r < .75) { await lookAtYou(); await micro() }
  else { chg({ sci: 8 }); P.anim = 'read'; say('estudiando esta pantalla...'); await wait(2500) }
  chg({ bore: -30, e: -6 });
}
async function discover() { if (!atHome()) await goHome(); const T = TOYS[S.era], x = .25 + rnd() * .55; addFloor(T, x); await walkTo(HX(x) - 40); say(pick(['¿y esto?', '¡mira lo que encontré!', 'ooh'])); P.anim = 'happy'; await wait(900); const it = S.floor.find(f => f.k === T); if (it) await playBall(it) }
async function makeFire() { await walkTo(HX(SPOT.cave) + 16); P.dir = -1; say('unga... ¿fuego?'); P.anim = 'build'; P.prop = 'stick'; for (let i = 0; i < 10; i++) { await wait(330); particle(i > 6 ? 'spark' : 'crumb', -40, 30); beep(150 + i * 30, .04) } S.fire = true; P.prop = null; P.anim = 'happy'; say('¡¡FUEGO!! ¡UNGA!', 3000); chg({ sci: 25, f: 20 }); log('Descubrió el fuego él solo.'); await wait(1200) }
async function celebrate() { P.hatOff = true; await wait(400); S.hat = [0, 3, 6, 8, 10][S.era]; P.hatOff = false; P.anim = 'proud'; for (let i = 0; i < 6; i++) particle('spark', rnd() * 60 - 30); await spin(800); say('¡nueva época, gorro nuevo!', 3000); await wait(1200) }
function addFloor(k, x) { S.floor.push({ k, x: clamp(x, .18, .86) }); if (S.floor.length > 8) S.floor.shift(); save() }

/* ---------- rebeldías ---------- */
async function protest() {
  mode = 'protest'; S.pets = 0; think('está en huelga'); pushWorld();
  const s = document.createElement('div'); s.className = 'sign'; s.textContent = pick(['MÁS PASTEL', 'NO A LA DUCHA', 'DERECHOS PARA BICHOS', 'HUELGA']);
  const f = document.createElement('div'); f.className = 'fire'; f.innerHTML = pix(PROPS.fire); $('fx').append(s, f);
  say('¡HUELGA!', 3500); log('Está en huelga. Solo acepta caricias o un soborno.');
  while (mode === 'protest') { if (!P.carried && !P.rub) P.anim = 'protest'; if (rnd() < .15) say(pick(['¡HUELGA!', '¡no nos moverán!', '¡más pastel!'])); await sleep(600) }
  s.remove(); f.remove();
}
function endProtest(t) { if (mode !== 'protest') return; mode = 'normal'; reset(); say(t); log('Se acabó la huelga.'); pushWorld() }
async function runAway() {
  say('me voy de la casa', 2200); P.anim = 'angry'; await wait(1200); P.prop = 'maletin';
  const left = rnd() < .5, x = left ? minX() - 40 + 20 : maxX() + 40 - 20;
  await walkTo(x, 260); P.prop = null; mode = 'gone'; P.dir = left ? 1 : -1; P.gx = left ? minX() - 70 : maxX() + 70;
  think('se escapó'); log('Se escapó a un borde de tus pantallas. Búscalo y haz clic sobre él.');
  while (mode === 'gone') { if (!P.carried) P.anim = 'peek'; if (rnd() < .05) say(pick(['no me encuentras', 'jiji', 'tengo hambre...'])); await sleep(600) }
}
function found() { mode = 'normal'; chg({ lea: 18, f: 10 }); say('ok... me encontraste'); log('Lo encontraste.'); think(''); runNow(() => goHome()) }
async function stealMouse() {
  const angry = S.lea < 45; mode = 'mouse'; const end = Date.now() + (angry ? 12000 : 6000);
  api.send('steal', { on: true, strength: angry ? .07 : .035 }); say(angry ? '¡TU MOUSE ES MÍO!' : '¡préstame tu mouse!', 3000);
  log('Te está robando el mouse. Esc tres veces para recuperarlo, o sobórnalo.'); pushWorld();
  while (mode === 'mouse') { P.anim = angry ? 'angry' : 'happy'; if (Date.now() > end) endMouse(angry ? 'me aburrí' : 'ya, toma'); await sleep(250) }
}
function endMouse(t) { if (mode !== 'mouse') return; api.send('steal', { on: false }); mode = 'normal'; reset(); say(t); chg({ caos: S.lea < 45 ? 8 : 0 }) }
async function crisis() {
  mode = 'crisis'; S.pets = 0; const r = document.createElement('div'); r.className = 'rain'; $('fx').append(r); say('¿qué sentido tiene todo?', 4000); log('Crisis existencial. Necesita caricias.'); beep(220, .9, 'sine', .05); pushWorld();
  const end = Date.now() + 25000; while (mode === 'crisis' && Date.now() < end) { if (!P.carried && !P.rub) P.anim = 'cry'; await sleep(500) }
  r.remove(); if (mode === 'crisis') { mode = 'normal'; reset() }
}
function endCrisis() { if (mode !== 'crisis') return; mode = 'normal'; reset(); say('gracias, lo necesitaba'); chg({ lea: 8 }) }
async function police() {
  gen++; mode = 'police'; $('stars').textContent = '★'.repeat(Math.min(5, Math.ceil(S.caos / 20))); say('¡LOS PACOS!', 3000); think('arranca de la policía por todo el escritorio');
  log('Lo persigue la policía. Paga la fianza o espera a que lo pillen.'); pushWorld();
  const cops = [0, 1].map(i => { const c = document.createElement('div'); c.className = 'cop'; c.innerHTML = critter('#3a6bd9', COPHAT); $('fx').append(c); return c });
  const end = Date.now() + 16000; let s = 0;
  while (mode === 'police' && Date.now() < end) {
    beep(s++ % 2 ? 660 : 880, .4, 'triangle', .03);
    cops.forEach((c, i) => { c.style.left = (P.dir > 0 ? 0 + i * 30 : 160 - i * 30) + 'px' });
    await walkTo(minX() + rnd() * (maxX() - minX()), 300, false);
  }
  cops.forEach(c => c.remove());
  if (mode === 'police') { chg({ caos: -35, f: -20, lea: -5 }); endPolice('me pillaron... 3 días de calabozo') }
}
function endPolice(t) { mode = 'normal'; $('stars').textContent = ''; reset(); say(t, 3500); think(''); runNow(() => goHome()) }

/* ---------- noche y fiesta ---------- */
let partyT;
function toggleLight() {
  if (!asleep) {
    asleep = true; say('buenas noches'); think('duerme');
    runNow(async () => { await goToBed(); if (P.bed == null) P.anim = 'lie'; while (asleep) await wait(500) });
    if (rnd() < .2 + S.tr.travieso * .25 + (S.lea < 60 ? .3 : 0)) partyT = setTimeout(() => { if (asleep && mode === 'normal') { mode = 'party'; P.anim = 'dance'; say('¡FIESTA!', 4000); think('armó una fiesta clandestina'); log('Fiesta clandestina. Prende la luz para pillarlos.') } pushWorld() }, 6000);
  } else {
    clearTimeout(partyT); asleep = false; wake(); gen++;
    if (mode === 'party') { mode = 'normal'; chg({ e: -25, caos: 10, f: 10 }); log('Los invitados salieron arrancando.'); runNow(async () => { P.anim = 'shake'; say('¡¿qué?! nada... estaba durmiendo'); await wait(1500) }) }
    else { reset(); say('buenos días') } think('');
  }
  pushWorld();
}

/* ---------- interacción ---------- */
function give(k) {
  const I = IT[k];
  if (k === 'gorro') return runNow(async () => { P.hatOff = false; P.anim = 'proud'; say('¡mi gorro!'); await wait(900) });
  if (mode === 'protest') { say('¡no acepto nada!'); return addFloor(k, .5) }
  if (asleep) { say('zzz...'); return addFloor(k, .5) }
  if (mode !== 'normal' && mode !== 'crisis') return addFloor(k, .5);
  if (S.lea < 30 && rnd() < .4) { runNow(async () => { P.anim = 'angry'; say('¡no quiero nada tuyo!'); await wait(900) }); return addFloor(k, .5) }
  if (I.food) return runNow(() => eat(k));
  if (k === 'medicina') return runNow(async () => { if (S.s > 75) { P.anim = 'angry'; say('¡no estoy enfermo!'); await wait(900) } else { P.anim = 'eat'; say('puaj'); await wait(900); P.anim = 'shake'; chg({ s: 30, f: -8 }); await wait(500); P.anim = 'happy'; say('ya me siento mejor'); await wait(700) } });
  if (k === 'libro') return runNow(read);
  if (k === 'pelota' || IT[k].toy) { addFloor(k, atHome() ? (P.gx - C.home.x) / C.home.w + .06 : .5); const it = S.floor[S.floor.length - 1]; return runNow(() => playBall(it)) }
  if (k === 'pesa') return runNow(async () => { P.anim = 'train'; say('¡AAAAAAH!', 2200); for (let i = 0; i < 6; i++) { await wait(350); particle('spark') } chg({ e: -20, h: -12, l: -20, s: 6, bore: -15 }); P.anim = 'happy'; await wait(600) });
  if (k === 'maletin') return runNow(async () => {
    say(pick(['a la pega', 'a repartir cartas', 'a hacer planillas'])); P.prop = 'maletin'; P.anim = 'work'; await walkTo(maxX() + 150, 180); P.hidden = true; think('está trabajando');
    await wait(7000); P.hidden = false; P.gx = maxX() + 150; await goHome(); P.prop = null; const pago = 6 + S.era * 3; chg({ coins: pago, e: -15, f: -8, lea: -2 }); say('¡gané $' + pago + '!'); P.anim = 'happy'; think(''); await wait(800);
  });
}
function poke() {
  if (mode === 'gone') return found();
  if (asleep) { say('¡¿qué?! déjame dormir'); chg({ lea: -1 }); return }
  if (P.anim === 'phone') return runNow(async () => { P.anim = 'angry'; say('¡OYE! era un video de gatos'); chg({ lea: -2 }); await wait(900) });
  if (mode !== 'normal') return;
  runNow(async () => { P.anim = 'happy'; say(pick(['jiji', '¿qué?', 'hola', '¡cosquillas!', '¿me das algo?'])); beep(700, .08); chg({ f: 1, bore: -2 }); await wait(650) });
}
function petTick(x, y) {
  const el = document.createElement('div'); el.className = 'pt'; el.innerHTML = pix(PROPS.heart); el.style.width = '10px'; el.style.left = x - 5 + 'px'; el.style.top = y - 9 + 'px'; $('fx').append(el); setTimeout(() => el.remove(), 1200);
  chg({ f: 1.5, lea: .8, bore: -1 }); if (rnd() < .3) beep(880 + rnd() * 200, .05, 'sine', .025);
  if (rnd() < .08) say(pick(['prrr', '<3', 'más', 'jiji'])); S.pets = (S.pets || 0) + 1;
  if (mode === 'crisis' && S.pets >= 10) endCrisis(); if (mode === 'protest' && S.pets >= 14) endProtest('Bueno... ya. Te perdono.');
}
function throwPet(d) {
  const stale = performance.now() - d.pt > 90; P.vx = stale ? 0 : clamp(d.vx, -3500, 3500); P.vy = stale ? 0 : clamp(d.vy, -3500, 3500);
  P.air = true; P.impact = 0; P.anim = 'fly'; P.shaken = d.shake > 3000;
  const sp = Math.hypot(P.vx, P.vy); if (sp > 900) say(pick(['¡AAAAAH!', '¡wiiiii!', '¡nooo!']));
  if (sp > 1600 && !P.hatOff) { P.hatOff = true; addFloor('gorro', .3 + rnd() * .4); toHome({ log: 'Se le voló el gorro. Lo va a ir a buscar.' }) }
}
function land() {
  const hard = P.impact < -1500, sh = P.shaken, r = ((P.rot % 360) + 360) % 360; P.shaken = false; P.rot = 0;
  runNow(async () => {
    if (r > 70 && r < 290) { P.anim = 'trip'; say('¡pum!'); await wait(800) }
    if (hard || sh) { P.anim = 'dizzy'; say(pick(['todo da vueltas...', '¿dónde estoy?', 'auch...'])); chg({ lea: sh ? -4 : -1, s: hard ? -2 : 0 }); await wait(1800) }
    else { P.anim = 'proud'; say(pick(['¡ta-da!', '¡otra vez!', '¡wiii!', 'aterrizaje perfecto'])); chg({ f: 4, bore: -5 }); await wait(900) }
  });
}
async function bath() {
  P.gx = HX(SPOT.tub); P.y = 0; P.anim = 'bath'; say(S.tr.flojo > 1 ? '¡qué rico!' : '¡está helada!');
  for (let i = 0; i < 10; i++) { particle('bub', rnd() * 60 - 30, 40); beep(1200 + rnd() * 600, .03, 'sine', .015); await wait(320) }
  chg({ l: 100, f: S.tr.flojo > 1 ? 8 : -4 }); P.anim = 'shake'; for (let i = 0; i < 6; i++) particle('drop', rnd() * 80 - 40, 60); await wait(700); await walkTo(HX(.65));
}
const overTub = (x, y) => Math.abs(x - HX(SPOT.tub)) < 36 && y > C.home.y + C.home.h - 60;
const overPet = (x, y, pad = 12) => !P.hidden && Math.abs(x - P.gx) < 20 + pad && y > floorAt(P.gx) - P.y - 42 - pad && y < floorAt(P.gx) - P.y + pad;

// ratón dentro de la ventana del monito
function sprHit(x, y) { const b = $('spr').getBoundingClientRect(); return !P.hidden && x > b.left - 6 && x < b.right + 6 && y > b.top - 6 && y < b.bottom + 6 }
function setHit(v) { if (v !== hitNow) { hitNow = v; api.send('hit', v) } }
addEventListener('mousemove', e => { if (!D) setHit(sprHit(e.clientX, e.clientY)) });
$('pet').addEventListener('pointerdown', e => {
  if (mode === 'mouse') return; e.preventDefault(); $('pet').setPointerCapture(e.pointerId); AC && AC.resume();
  if (e.button === 2) { D = { kind: 'rub', lx: e.clientX, ly: e.clientY, dist: 0 }; P.rub = true; gen++; P.anim = 'pet'; return }
  D = { kind: 'down', sx: e.clientX, sy: e.clientY };
});
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointermove', e => {
  if (!D) return;
  if (D.kind === 'down' && Math.hypot(e.clientX - D.sx, e.clientY - D.sy) > 5) {
    const c = api.sync('cursor'); D = { kind: 'carry', shake: 0, vx: 0, vy: 0, px: c.x, py: c.y, pt: performance.now() };
    gen++; P.carried = true; P.air = false; P.rot = 0; P.anim = 'carried'; say(pick(['¡wiii!', '¡bájame!', '¿a dónde vamos?']));
  }
  if (D.kind === 'rub') { if (sprHit(e.clientX, e.clientY)) { D.dist += Math.hypot(e.clientX - D.lx, e.clientY - D.ly); while (D.dist > 45) { D.dist -= 45; petTick(e.clientX, e.clientY) } } D.lx = e.clientX; D.ly = e.clientY }
});
addEventListener('pointerup', () => {
  if (!D) return; const d = D; D = null;
  if (d.kind === 'down') poke();
  if (d.kind === 'carry' && P.bed != null) wake();
  if (d.kind === 'carry') { P.carried = false; const c = api.sync('cursor'); if (overTub(c.x, c.y)) runNow(bath); else if (mode === 'gone') { throwPet(d); found() } else throwPet(d) }
  if (d.kind === 'rub') { P.rub = false; if (P.lock === 0) reset() }
  setHit(false);
});

// eventos que manda la casa
api.on('ev', d => {
  switch (d.type) {
    case 'drop': if (overPet(d.gx, d.gy)) give(d.k); else if (d.gx > C.home.x && d.gx < C.home.x + C.home.w) addFloor(d.k, (d.gx - C.home.x) / C.home.w); break;
    case 'pick': S.floor.splice(d.i, 1); save(); break;
    case 'poopPick': S.poops.splice(d.i, 1); save(); break;
    case 'poopPut': S.poops.push(clamp(d.x, .15, .85)); save(); break;
    case 'bin': chg({ l: 4 }); break;
    case 'grafRub': { const g = S.graf[d.i]; if (g) { g.o -= .08; if (g.o < .1) S.graf.splice(d.i, 1); save() } break }
    case 'sponge': if (overPet(d.gx, d.gy, 0)) { chg({ l: 2 }); if (rnd() < .3) particle('bub', d.gx - P.gx, 60); if (rnd() < .05) say('¡cosquillas!') } break;
    case 'light': toggleLight(); break;
    case 'bribe': if (S.coins < 5) { say('¿y la plata?'); break } chg({ coins: -5, lea: 20 }); if (mode === 'protest') endProtest('Trato hecho.'); else if (mode === 'mouse') endMouse('ok, toma tu mouse'); else say('gracias, jefe'); break;
    case 'bail': if (mode !== 'police') break; if (S.coins < 10) { say('¡no alcanza!'); break } chg({ coins: -10, caos: -40 }); endPolice('libre bajo fianza'); break;
    case 'ignore': chg({ lea: -25, f: -15, bore: 20 }); say('...'); break;
    case 'call': if (mode === 'normal' && !asleep) runNow(async () => { say('¡voy!'); await goHome() }); else if (mode === 'gone') say('¡búscame tú!'); break;
    case 'reset': S = newPet(); save(); location.reload(); break;
    case 'esc': endMouse('ufff, aguafiestas'); chg({ lea: -5 }); break;
    case 'hello': pushWorld(); break;
    case 'visible': if (!d.v && mode === 'mouse') endMouse('...'); break;
  }
});

/* ---------- reloj ---------- */
setInterval(() => {
  const d = asleep && mode !== 'party' ? { h: -.06, e: 1.2, l: -.03, f: 0 } : { h: -.1, e: -.07, l: -.05, f: -.06, bore: .25 }; chg(d);
  if (S.h < 15 || S.l < 15 || S.poops.length > 2) chg({ s: -.15 }); else if (S.s < 100 && !asleep) chg({ s: .02 });
  if (S.f < 30 || S.h < 20) chg({ lea: -.15 }); else if (S.f > 70) chg({ lea: .05 });
  chg({ caos: -.08 });
  if (asleep && mode !== 'party' && P.bed == null && rnd() < .35) particle('z', 20, 50);
  if (mode === 'normal' && !asleep && S.caos >= 70 && !P.hidden && !P.carried) police();
}, 1000);

requestAnimationFrame(frame); brain(); setTimeout(() => { pushWorld(); if (welcome) { say(welcome, 4000); runNow(async () => { P.anim = 'happy'; await wait(1500) }) } }, 1500);
```

### `app/home.html`

```html
<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Casa de Clawdito</title>
<link href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap" rel="stylesheet">
<style>
html,body{margin:0;background:transparent;overflow:hidden;width:600px;height:100%;user-select:none;font:12px "Segoe UI",sans-serif;color:#f3e9df}
svg{display:block;width:100%;height:auto}
#ui{position:absolute;left:0;right:0;bottom:44px;height:32px;display:flex;gap:4px;align-items:flex-end;padding:0 8px 4px}
button{font:600 11px "Segoe UI";min-height:24px;border-radius:7px;border:0;background:#2a231dee;color:#f3e9df;box-shadow:0 2px 0 #0006;cursor:pointer;padding:2px 8px}
button:hover{background:#3a2e24}button.warn{color:#ffd23f}
button.pulse{animation:pulse .6s ease-in-out infinite alternate}@keyframes pulse{to{background:#ffd23f;color:#2a1d15}}
#think{margin-left:auto;font:700 11px "Pixelify Sans";color:#ffd23f;text-shadow:1px 1px 0 #000;max-width:200px;text-align:right;align-self:flex-end;padding-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#bag{position:absolute;left:8px;bottom:80px;display:none;gap:2px;background:#2a1d15e8;border-radius:9px;padding:3px 4px;align-items:center}
#bag.on{display:flex}
.it{flex:none;width:24px;height:24px;display:grid;place-items:center;cursor:grab;border-radius:6px}
.it:hover{background:#4a3c2f}.it svg{width:16px}
#bMover{cursor:grab;padding:2px 6px}.zz{position:absolute;bottom:30px;font:700 11px "Pixelify Sans";color:#cfe;animation:zz 2s linear infinite;pointer-events:none}@keyframes zz{from{transform:translate(0,0);opacity:1}to{transform:translate(12px,-26px);opacity:0}}
#dio{position:absolute;left:0;right:0;bottom:0;height:44px}
#ui .x{display:none}#ui.open .x{display:inline-block}
#ui button{flex:0 1 auto;white-space:nowrap;padding:2px 6px;min-width:0;overflow:hidden;text-overflow:ellipsis}#think{min-width:0;flex:1 1 0}
#cv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.layer{position:absolute;inset:0;pointer-events:none}
.bld{position:absolute;bottom:3px;transition:transform .1s}.bld.hit{transform:translateX(3px) rotate(1deg)}
#wall span{position:absolute;font:700 10px "Pixelify Sans";white-space:nowrap;text-shadow:2px 2px 0 #0007;pointer-events:auto}
.fl,.pp{position:absolute;bottom:5px;width:13px;cursor:grab;pointer-events:auto}.pp{width:11px}
#cave{position:absolute;bottom:5px;width:66px}#fire{position:absolute;bottom:6px;width:17px;animation:fl .15s steps(2) infinite}
@keyframes fl{50%{transform:scaleY(1.15) translateY(-2px)}}
#tub{position:absolute;bottom:2px;width:52px;pointer-events:auto}#bin{position:absolute;bottom:4px;width:17px;pointer-events:auto}
#dark{position:absolute;inset:0;background:#000a;opacity:0;transition:opacity .8s;pointer-events:none}
#dark.on{opacity:1}#dark.party{opacity:1;animation:neon 1.2s steps(4) infinite;mix-blend-mode:screen}
@keyframes neon{0%{background:#ff2bd655}25%{background:#2bd5ff55}50%{background:#ffd23f55}75%{background:#5fe08a55}}
.guest{position:absolute;bottom:5px;width:26px;animation:gd .35s steps(2) infinite}
@keyframes gd{0%{transform:rotate(-10deg) translateY(-6px)}100%{transform:rotate(10deg)}}
#stats{position:absolute;left:8px;bottom:80px;width:210px;font-size:11px;background:#1b1916e6;border-radius:12px;padding:8px 10px;display:none}
#stats.on{display:block}
.bar{display:grid;grid-template-columns:6.8em minmax(0,1fr) 2em;gap:6px;align-items:center;font-size:12px;margin:2px 0}
.bar i{display:block;height:8px;background:#3a332c;border-radius:3px;overflow:hidden}.bar b{display:block;height:100%;background:#7cf0c8}.bar b.low{background:#ff5a4f}
#banner{position:absolute;left:50%;top:4px;transform:translateX(-50%);background:#ffd23f;color:#2a1d15;font:700 12px "Pixelify Sans";padding:2px 10px;border-radius:8px;display:none;white-space:nowrap}
#log{position:absolute;left:10px;right:80px;top:2px;font-size:10px;color:#fff;text-shadow:1px 1px 0 #000;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ghost{position:fixed;width:22px;pointer-events:none;display:none;filter:drop-shadow(0 3px 3px #0008);z-index:9}
</style></head><body>
<div id="ui">
 <button id="bMover" title="Mantén apretado y arrastra para mover la casa" data-hit>⠿</button><button id="bCasa" data-hit>Casa</button><button id="bFijar" class="x" data-hit>Fijar</button>
 <button id="bMochila" class="x" data-hit>Mochila</button><button id="bLuz" class="x" data-hit>Apagar luz</button><button id="bStats" class="x" data-hit>Estado</button>
 <button id="bLlamar" class="x" data-hit>Llamarlo</button><button id="bSoborno" class="x" data-hit>Sobornar $5</button><button id="bFianza" class="warn" style="display:none" data-hit>Fianza $10</button>
 <button id="bOcultar" class="x" data-hit>Ocultar</button>
 <div id="think"></div>
</div>
<div id="bag" data-hit></div>
 <div id="stats" data-hit><div id="bars"></div><div id="traits" style="margin-top:4px;opacity:.8;font-size:12px"></div><div id="mem" style="margin-top:6px;font-size:11px;opacity:.85;max-height:84px;overflow:hidden"></div>
  <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button id="bPin" data-hit title="Si es no, las ventanas maximizadas tapan la casa">Casa sobre las ventanas: sí</button><button id="bIgnorar" class="warn" data-hit>Ignorarlo</button><button id="bReset" data-hit title="Borra al Clawdito actual y empieza otro desde cero">Empezar de cero</button><button id="bSalir" data-hit>Cerrar</button></div></div>

<div id="dio">
 <canvas id="cv"></canvas>
 <div class="layer" id="back"><div id="cave"></div><div id="fire"></div></div>
 <div class="layer" id="builds"></div>
 <div class="layer" id="wall"></div>
 <div class="layer"><div id="tub"></div><div id="bin"></div></div>
 <div class="layer" id="floor"></div>
 <div class="layer" id="party"></div>
 <div id="dark"></div>
 <div id="banner"></div>
 <div id="log"></div>
</div>
<div id="ghost"></div>
<script src="shared.js"></script>
<script src="home.js"></script>
</body></html>
```

### `app/home.js`

```js
// La casa: dibuja el mundo que manda el monito, el fondo vivo y la mochila.
let C = api.sync('cfg'); api.on('cfg', c => { C = c });
let W = null, lastB = '', lastF = '', lastG = '';
const toPet = d => api.send('toPet', d);
const STATS = [['h', 'Comida'], ['e', 'Energía'], ['l', 'Limpieza'], ['f', 'Felicidad'], ['s', 'Salud'], ['lea', 'Lealtad'], ['sci', 'Ciencia'], ['bore', 'Aburrimiento'], ['caos', 'Caos']];

/* ---------- lugares fijos ---------- */
$('cave').innerHTML = pix(PROPS.cave); $('fire').innerHTML = pix(PROPS.fire); $('tub').innerHTML = pix(PROPS.tub); $('bin').innerHTML = pix(PROPS.bin);
const place = (el, fr, w) => el.style.left = `calc(${fr * 100}% - ${w / 2}px)`;
place($('cave'), SPOT.cave, 66); place($('fire'), SPOT.cave, 17); place($('tub'), SPOT.tub, 52); place($('bin'), SPOT.bin + .02, 17);

/* ---------- mundo ---------- */
api.on('world', d => {
  if (d.banner) { const b = $('banner'); b.textContent = d.banner; b.style.display = 'block'; setTimeout(() => b.style.display = 'none', 3500) }
  if (d.log) $('log').textContent = d.log;
  if (d.pulse) { $('bMochila').classList.add('pulse'); setTimeout(() => $('bMochila').classList.remove('pulse'), 3500) }
  if (d.hit !== undefined) { const el = $('bld' + d.hit); if (el) { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 120) } }
  if (!d.S) return; W = d; const S = d.S;
  $('bars').innerHTML = STATS.map(([k, n]) => { const v = Math.round(S[k]), low = k === 'caos' || k === 'bore' ? v > 65 : v < 25; return `<div class="bar"><span>${n}</span><i><b class="${low ? 'low' : ''}" style="width:${v}%"></b></i><span>${v}</span></div>` }).join('')
    + `<div class="bar"><span>Plata</span><span>$${S.coins}</span><span></span></div>`;
  const T = S.tr, N = { constructor: 'constructor', artista: 'artista', travieso: 'travieso', gloton: 'glotón', flojo: 'flojo' };
  $('traits').textContent = ERAS[S.era] + ' · personalidad ' + Object.keys(T).sort((a, b) => T[b] - T[a]).slice(0, 2).map(k => N[k]).join(' y ');
  const age = Math.floor((Date.now() - (S.born || Date.now())) / 86400000);
  $('mem').innerHTML = `<b>Tiene ${age} día${age === 1 ? '' : 's'}.</b> Recuerdos:<br>` + (S.mem && S.mem.length ? '' : '· todavía ninguno, se anotan solos<br>') + (S.mem || []).slice(0, 5).map(m => '· ' + m.txt.replace(/[&<>]/g, '')).join('<br>');
  $('think').textContent = d.think || (d.away ? 'Clawdito anda fuera de casa' : '');
  $('cave').style.display = S.era === 0 ? '' : 'none'; $('fire').style.display = S.era === 0 && S.fire ? '' : 'none';
  $('bLuz').textContent = d.asleep ? 'Prender luz' : 'Apagar luz';
  $('bFianza').style.display = d.mode === 'police' ? '' : 'none';
  $('dark').className = d.mode === 'party' ? 'party' : d.asleep ? 'on' : '';
  party(d.mode === 'party');
  $('party').querySelectorAll('.zz').forEach(z => z.remove());
  if (d.sleepAt != null && d.mode !== 'party') for (let i = 0; i < 3; i++) $('party').insertAdjacentHTML('beforeend', `<div class="zz" style="left:${d.sleepAt * 100}%;animation-delay:${i * .6}s">z</div>`);
  const kb = JSON.stringify(S.builds);
  if (kb !== lastB) { lastB = kb; $('builds').innerHTML = S.builds.map((b, i) => { const m = BUILDS[b.e].m, set = new Set(bcells(m).slice(0, b.p)), mm = m.map((row, y) => [...row].map((ch, x) => set.has(x + ',' + y) ? ch : '.').join('')), w = m[0].length * 7; return `<div class="bld" id="bld${i}" style="left:calc(${b.x * 100}% - ${w / 2}px);width:${w}px">${pix(mm)}</div>` }).join('') }
  const kg = JSON.stringify(S.graf);
  if (kg !== lastG) { lastG = kg; $('wall').innerHTML = S.graf.map((g, i) => `<span data-g="${i}" style="left:${g.x * 100}%;top:${g.y}%;color:${g.c};opacity:${g.o};transform:rotate(${g.r}deg) translateX(-50%)">${g.t.slice(0, g.n).replace(/[&<>]/g, '')}</span>`).join('') }
  const kf = JSON.stringify([S.floor, S.poops, S.hat]);
  if (kf !== lastF) { lastF = kf; $('floor').innerHTML = S.floor.map((f, i) => `<div class="fl" data-hit data-i="${i}" style="left:calc(${f.x * 100}% - 7px)">${pix(f.k === 'gorro' ? HATL[S.hat].m : IT[f.k].m)}</div>`).join('') + S.poops.map((x, i) => `<div class="pp" data-hit data-p="${i}" style="left:calc(${x * 100}% - 5px)">${pix(PROPS.poop)}</div>`).join('') }
});
let partyOn = false, beat = null, AC = null;
function party(on) {
  if (on === partyOn) return; partyOn = on;
  if (on) {
    $('party').innerHTML = ['#5fe08a', '#ff4fd8', '#3fb6ff', '#ffd23f'].map((c, i) => `<div class="guest" style="left:${18 + i * 17}%;animation-delay:${i * .1}s">${critter(c, i === 1 ? HATL[12].m : null)}</div>`).join('');
    try { AC = AC || new AudioContext() } catch (e) { }
    let i = 0; beat = setInterval(() => { tone(i % 2 ? 90 : 60, .15, 'sine', .2); if (i % 2) tone(2400, .03, 'square', .015); if (i % 4 === 3) tone(pick([330, 392, 440, 523]), .2, 'sawtooth', .03); i++ }, 250);
  } else { $('party').innerHTML = ''; clearInterval(beat) }
}
function tone(f, d, type, v) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d) }

/* ---------- botones ---------- */
const tallNow = () => api.send('tall', $('bag').classList.contains('on') || $('stats').classList.contains('on'));
$('bMochila').onclick = () => { $('bag').classList.toggle('on'); tallNow() };
$('bag').innerHTML = Object.entries(IT).filter(([k, v]) => !v.toy && !v.hat).map(([k, v]) => `<div class="it" data-k="${k}" title="${v.n}" data-hit>${pix(v.m)}</div>`).join('') + '';
$('bag').addEventListener('click', e => { if (e.target.id === 'bCerrarBag') { $('bag').classList.remove('on'); tallNow() } });
$('bLuz').onclick = () => toPet({ type: 'light' });
$('bStats').onclick = () => { $('stats').classList.toggle('on'); tallNow() };
$('bCasa').onclick = () => $('ui').classList.toggle('open');
let locked = localStorage.getItem('casaFija') === '1';
const lockUI = () => { $('bMover').style.display = locked ? 'none' : ''; $('bFijar').textContent = locked ? 'Fijada' : 'Fijar' }; lockUI();
$('bFijar').onclick = () => { locked = !locked; localStorage.setItem('casaFija', locked ? '1' : '0'); lockUI() };
$('bMover').addEventListener('pointerdown', e => { if (locked) return; e.preventDefault(); $('bMover').setPointerCapture(e.pointerId); api.send('homeDragStart') });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => $('bMover').addEventListener(ev, () => api.send('homeDragEnd')));
$('bOcultar').onclick = () => api.send('hide');
$('bLlamar').onclick = () => toPet({ type: 'call' });
$('bSoborno').onclick = () => toPet({ type: 'bribe' });
$('bFianza').onclick = () => toPet({ type: 'bail' });
$('bIgnorar').onclick = () => toPet({ type: 'ignore' });
let pinned = true; $('bPin').onclick = () => { pinned = !pinned; api.send('pin', pinned); $('bPin').textContent = 'Casa sobre las ventanas: ' + (pinned ? 'sí' : 'no') };
let arm = 0; $('bReset').onclick = () => { if (Date.now() - arm > 3000) { arm = Date.now(); $('bReset').textContent = '¿Borrarlo? Clic otra vez'; setTimeout(() => $('bReset').textContent = 'Empezar de cero', 3000); return } toPet({ type: 'reset' }) };
$('bSalir').onclick = () => api.send('quit');

/* ---------- clics que atraviesan las zonas vacías ---------- */
let hitNow = false, Dg = null;
function setHit(v) { if (v !== hitNow) { hitNow = v; api.send('hit', v) } }
addEventListener('mousemove', e => { if (Dg) return; const el = document.elementFromPoint(e.clientX, e.clientY); setHit(!!(el && el.closest('[data-hit]'))) });
addEventListener('mouseleave', () => { if (!Dg) setHit(false) });

/* ---------- arrastrar cosas ---------- */
const gpt = e => ({ gx: C.home.x + e.clientX, gy: C.home.y + C.home.h - innerHeight + e.clientY });
function ghost(map, x, y) { const g = $('ghost'); if (map) { g.innerHTML = pix(map); g.style.display = 'block' } g.style.left = x - 17 + 'px'; g.style.top = y - 17 + 'px' }
document.addEventListener('pointerdown', e => {
  const it = e.target.closest('.it'), fl = e.target.closest('.fl'), pp = e.target.closest('.pp'); if (!it && !fl && !pp) return;
  e.preventDefault(); document.body.setPointerCapture(e.pointerId);
  if (it) { Dg = { kind: 'item', k: it.dataset.k }; ghost(IT[Dg.k].m, e.clientX, e.clientY) }
  else if (fl) { const f = W.S.floor[+fl.dataset.i]; Dg = { kind: 'item', k: f.k }; toPet({ type: 'pick', i: +fl.dataset.i }); ghost(f.k === 'gorro' ? HATL[W.S.hat].m : IT[f.k].m, e.clientX, e.clientY) }
  else { Dg = { kind: 'poop' }; toPet({ type: 'poopPick', i: +pp.dataset.p }); ghost(PROPS.poop, e.clientX, e.clientY) }
  setHit(true);
});
let lastScrub = 0;
document.addEventListener('pointermove', e => {
  if (!Dg) return; ghost(null, e.clientX, e.clientY);
  if (Dg.k === 'esponja' && Date.now() - lastScrub > 60) {
    lastScrub = Date.now(); const p = gpt(e); toPet({ type: 'sponge', gx: p.gx, gy: p.gy });
    document.querySelectorAll('#wall span').forEach(s => { const b = s.getBoundingClientRect(); if (e.clientX > b.left && e.clientX < b.right && e.clientY > b.top - 8 && e.clientY < b.bottom + 8) toPet({ type: 'grafRub', i: +s.dataset.g }) });
    document.querySelectorAll('.pp').forEach(p2 => { const b = p2.getBoundingClientRect(); if (e.clientX > b.left - 6 && e.clientX < b.right + 6 && e.clientY > b.top - 6 && e.clientY < b.bottom + 6) { toPet({ type: 'poopPick', i: +p2.dataset.p }); toPet({ type: 'bin' }) } });
  }
});
document.addEventListener('pointerup', e => {
  if (!Dg) return; const d = Dg; Dg = null; $('ghost').style.display = 'none'; const p = gpt(e);
  if (d.kind === 'item' && d.k !== 'esponja') toPet({ type: 'drop', k: d.k, gx: p.gx, gy: p.gy });
  if (d.kind === 'poop') { const b = $('bin').getBoundingClientRect(); if (e.clientX > b.left - 14 && e.clientX < b.right + 14 && e.clientY > b.top - 30) toPet({ type: 'bin' }); else toPet({ type: 'poopPut', x: e.clientX / innerWidth }) }
  setHit(false);
});

/* ---------- fondo vivo (pixel art a 1/4 de resolución) ---------- */
const cv = $('cv'), cx = cv.getContext('2d'), SW = 200, SH = 15; cv.width = SW; cv.height = SH;
const GR = 3; // alto del suelo en pixeles del canvas
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') };
const px = (x, y, c, w = 1, h = 1) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h) };
function disc(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) px(x + i, y + j, c) }
const SKY = [[0, '#0b0d22', '#1a1f45'], [5, '#141a3c', '#3a2f5a'], [6.5, '#e8846a', '#ffd29a'], [8.5, '#5aa8f0', '#bfe3ff'], [17, '#5aa8f0', '#cfe9ff'], [19, '#b8507a', '#ff9f6b'], [20.5, '#1a1f45', '#3a2f5a'], [24, '#0b0d22', '#1a1f45']];
function sky(h) { for (let i = 0; i < SKY.length - 1; i++) { const [a, t1, b1] = SKY[i], [b, t2, b2] = SKY[i + 1]; if (h >= a && h < b) { const t = (h - a) / (b - a); return [mix(t1, t2, t), mix(b1, b2, t)] } } return [SKY[0][1], SKY[0][2]] }
const ERA_COL = [ // montañas lejanas, cerros, suelo, pasto, árboles
  ['#6a5a7a', '#4a5a3a', '#3d2f22', '#5d7a3a', '#2f5a2a'],
  ['#6a7fa0', '#4f7a45', '#4a3a28', '#6aa04a', '#2f6a35'],
  ['#77737a', '#5d5a55', '#3e3a36', '#6a6a50', '#4a4a3a'],
  ['#4a6070', '#3a5050', '#2f3a40', '#4f7a6a', '#2f4f4a'],
  ['#5a4a7a', '#3f3560', '#2a2440', '#7a5aa0', '#4a3a70']];
const seeded = n => { let s = n; return () => (s = (s * 9301 + 49297) % 233280) / 233280 }; const R = seeded(7);
const stars = [...Array(40)].map(() => [R() * SW | 0, R() * (SH - 12) | 0, R() * 6]);
const far = [...Array(SW)].map((_, x) => SH - 9 - Math.round(4 + 3 * Math.sin(x * .06) + 1.5 * Math.sin(x * .17 + 1)));
const near = [...Array(SW)].map((_, x) => SH - GR - 2 - Math.round(1.5 + 1.5 * Math.sin(x * .09 + 2) + Math.sin(x * .27)));
const clouds = [...Array(5)].map(() => ({ x: R() * SW, y: 2 + R() * 5, w: 6 + R() * 10 | 0, s: .4 + R() }));
const trees = [10, 44, 78, 120, 150, 188].map(x => ({ x, h: 2 + R() * 3 | 0, p: R() * 6 }));
const grass = [...Array(80)].map(() => ({ x: R() * SW | 0, h: 1 + R() * 1.5 | 0, p: R() * 6, f: R() < .12 ? pick(['#ff8fb1', '#ffd23f', '#fff']) : null }));
let birds = [], flies = [...Array(10)].map(() => ({ x: R() * SW, y: 2 + R() * 8, p: R() * 6 })), smoke = [], drops = [], rainUntil = 0, shoot = null, mammoth = null;
function draw(t) {
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60, night = h < 6 || h >= 20.5, era = W ? W.S.era : 0, EC = ERA_COL[era];
  const [top, bot] = sky(h);
  cx.clearRect(0, 0, SW, SH); const NOSKY = true;
  const dim = night ? .55 : h < 7.5 || h > 18.5 ? .25 : 0;
  if (!NOSKY && (night || era === 4)) stars.forEach(([x, y, p]) => { const tw = Math.sin(t / 600 + p * 3); if (tw > -.4) px(x, y, tw > .7 ? '#ffffff' : '#9aa6d6') });
  // sol / luna
  const dT = (h - 6) / 14.5;
  if (NOSKY) { } else if (dT > 0 && dT < 1) { const sx = dT * SW, sy = SH - 8 - Math.sin(dT * Math.PI) * 14; disc(sx, sy, 2, '#fff1a8'); disc(sx, sy, 1, '#ffe27a') }
  else { const nt = ((h + 24 - 20.5) % 24) / 9.5, sx = nt * SW, sy = SH - 8 - Math.sin(nt * Math.PI) * 14; disc(sx, sy, 2, '#e8ecff'); disc(sx + 1, sy - 1, 1, top) }
  if (!NOSKY && era === 4) { disc(165, 6, 3, '#c58aff'); px(160, 6, '#ffd23f', 11, 1) }
  if ((night || era === 4) && !shoot && rnd() < .004) shoot = { x: rnd() * SW, y: rnd() * 6, l: 0 };
  if (shoot) { for (let i = 0; i < 5; i++) px(shoot.x - i, shoot.y - i * .5, i ? '#9ab' : '#fff'); shoot.x += 1.6; shoot.y += .8; if (++shoot.l > 30) shoot = null }
  // nubes
  if (!NOSKY) clouds.forEach(c => { c.x += c.s * .03; if (c.x > SW + 25) c.x = -25; const col = night ? '#2c3158' : rainUntil > t ? '#8a93a6' : '#ffffff'; px(c.x, c.y, col, c.w, 3); px(c.x + 2, c.y - 2, col, c.w - 5, 2); px(c.x + c.w * .35, c.y - 3, col, c.w * .3, 1) });
  // montañas
  if (!NOSKY) for (let x = 0; x < SW; x++) px(x, far[x], mix(EC[0], top, .35 + dim * .3), 1, SH - far[x]);
  if (!NOSKY && era === 0 && (mammoth || rnd() < .002)) { mammoth = mammoth || { x: -12 }; const m = mammoth, y = far[Math.max(0, Math.min(SW - 1, m.x | 0))] - 2; px(m.x, y, '#3a2a22', 4, 2); px(m.x + 4, y + 1, '#3a2a22', 1, 2); px(m.x, y + 2, '#3a2a22', 1, 1); px(m.x + 3, y + 2, '#3a2a22', 1, 1); m.x += .03; if (m.x > SW + 10) mammoth = null }
  if (!NOSKY && era === 2) [[20, far[20]], [40, far[40]]].forEach(([x, y]) => { px(x, y - 5, '#4a4540', 2, 5); if (rnd() < .08) smoke.push({ x: x, y: y - 6, a: 1, g: '#9a958f' }) });
  if (!NOSKY && era === 3) { const x = 175, y = far[175]; for (let i = 0; i < 6; i++) px(x + (i % 2), y - i, '#5a6a70'); if (Math.sin(t / 300) > 0) px(x, y - 7, '#ff3b30', 2, 1) }
  if (!NOSKY) for (let x = 0; x < SW; x++) px(x, near[x], mix(EC[1], '#000000', dim), 1, SH - near[x]);
  if (!NOSKY && era === 1) { const x = 175, y = near[175]; px(x, y - 6, '#d8c8a8', 2, 6); const a = t / 900; for (let k = 0; k < 4; k++) { const an = a + k * Math.PI / 2; for (let r = 1; r < 4; r++) px(x + 1 + Math.cos(an) * r, y - 6 + Math.sin(an) * r, '#f2efe6') } }
  // árboles con viento
  trees.forEach(tr => { const by = SH - GR, sw = Math.round(Math.sin(t / 900 + tr.p)); px(tr.x, by - tr.h, '#5a3a22', 1, tr.h); const c = mix(EC[4], '#000000', dim);
    if (era === 4) { px(tr.x - 1 + sw, by - tr.h - 1, '#7cf0c8', 3, 1) } else { px(tr.x - 1 + sw, by - tr.h - 2, c, 3, 2); px(tr.x + sw, by - tr.h - 3, c, 1, 1) } });
  // suelo y pasto
  px(0, SH - GR, mix(EC[2], '#000000', dim), SW, GR); px(0, SH - GR, mix(EC[3], '#000000', dim), SW, 1);
  grass.forEach(g => { const sw = Math.sin(t / 700 + g.p + g.x * .05) > .3 ? 1 : 0; for (let i = 0; i < g.h; i++) px(g.x + (i === g.h - 1 ? sw : 0), SH - GR - 1 - i, mix(EC[3], '#000000', dim)); if (g.f) px(g.x + sw, SH - GR - 1 - g.h, g.f) });
  // humo del fuego
  if (era === 0 && W && W.S.fire && rnd() < .1) smoke.push({ x: SPOT.cave * SW, y: SH - GR - 3, a: 1, g: '#8a8580' });
  smoke = smoke.filter(s => { s.y -= .12; s.x += Math.sin(t / 400 + s.y) * .05; s.a -= .012; if (s.a > 0) { cx.globalAlpha = s.a * .7; px(s.x, s.y, s.g, 1, 1); cx.globalAlpha = 1 } return s.a > 0 });
  // pájaros de día, luciérnagas de noche
  if (!night && birds.length < 3 && rnd() < .004) birds.push({ x: -4, y: 1 + rnd() * 4, s: .15 + rnd() * .15 });
  birds = birds.filter(b => { b.x += b.s; const f = Math.sin(t / 120 + b.y) > 0; px(b.x, b.y + (f ? 0 : 1), '#2a2a3a'); px(b.x + 1, b.y + 1, '#2a2a3a'); px(b.x + 2, b.y + (f ? 0 : 1), '#2a2a3a'); return b.x < SW + 4 });
  if (night && era < 3) flies.forEach(f => { f.x += Math.sin(t / 1300 + f.p) * .05; f.y += Math.cos(t / 1700 + f.p) * .03; if (Math.sin(t / 500 + f.p * 4) > .2) px(f.x, f.y, '#f6ff7a') });
  // lluvia ocasional
  if (rainUntil < t && rnd() < .00015) rainUntil = t + 40000 + rnd() * 60000;
  if (!NOSKY && rainUntil > t) { if (drops.length < 70) drops.push({ x: rnd() * (SW + 20), y: -2 }); drops = drops.filter(d => { d.y += 1.4; d.x -= .4; px(d.x, d.y, '#9bc4e8', 1, 2); return d.y < SH - GR }) } else drops = [];
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
toPet({ type: 'hello' });
```

### `Clawdito.vbs`

```vb
' Abre Clawdito sin ventana de consola (doble clic)
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName) & "\app"
sh.Run """" & sh.CurrentDirectory & "\node_modules\electron\dist\electron.exe"" .", 0, False
```
