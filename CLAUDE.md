# Clawdito

Mascota de escritorio para Windows (Electron, JavaScript sin framework ni compilación). Vive en una franja sobre la barra de tareas, tiene un poblado que crece y se juega con amigos por red local (LAN) o internet. Todo el texto del juego, los comentarios y la documentación van en español.

La guía para jugadores es `Clawdito.md`. Ojo: su sección final «Código completo» es una copia antigua. La verdad es el código de `app/`.

## Comandos

En `app/`:
- `npm install`, `npm start`: abre el juego.
- `npm test`: pruebas de lógica, red y ventanas simuladas. No abre nada en pantalla.
- `npm run instalador`: crea `instalador/Clawdito-Instalador-<versión>.exe`.

En `servidor/`:
- `npm test`: levanta el Worker en local y lo prueba con dos clientes reales. No necesita cuenta.
- `npm run local`: deja el servidor corriendo en `127.0.0.1:8787`.
- `npm run publicar`: publica en Cloudflare. Antes, `npx wrangler login` y revisar la cuenta con `npx wrangler whoami`. Pedir confirmación al usuario antes de publicar.
- `npm test -- <dirección>`: prueba el servidor ya publicado.

Dos jugadores en un mismo PC, con datos separados y sin salir a la LAN: `$env:CLAWDITO_LAN_PRUEBA='47801'; npm start`, y `47802` en otra consola.

## Arquitectura

Hay tres procesos que se hablan por IPC (`preload.js` expone `api.send`, `api.sync` y `api.on`):

```
pet.html  (monito, dueño del estado S)  --toHome-->  main.js  --world-->  home.html (casa y paneles)
pet.html  <--ev--  main.js  <--toPet--  home.html
pet/home  --lan-->  main.js  -->  Lan (lan.js)  -->  UDP/TCP  y  Room (online.js)  -->  servidor/
```

| Archivo en `app/` | Qué hace |
|---|---|
| `main.js` | Ventanas, bandeja, atajos, robo del cursor (koffi), instancia única, ancho de la casa y puente entre ventanas y red |
| `pet.js` | Cerebro y física del monito. **Único que modifica y guarda el estado** |
| `pueblo.js` | Reglas puras del poblado. Sin pantalla, red ni reloj propio. Aquí se ajusta el equilibrio |
| `home.js` | Dibujo de la casa, fondo en canvas, mochila y botones |
| `poblado.js` | Panel «Poblado» (pestaña Gente), edificios, aldeanos y sus skins |
| `aventura.js` | Las otras pestañas: héroes, investigación, misiones, comercio y alianza (con jefe y ranking) |
| `amigos.js` | Panel «Amigos» y las visitas que se ven en la casa |
| `lan.js` | Clase `Lan`: presencia, visitas, comercio y ayuda, por LAN y por sala |
| `online.js` | Clase `Room`: WebSocket, cifrado, reconexión e invitaciones |
| `actualizar.js` | Clase `Updater`: busca versiones en GitHub Releases, avisa e instala si el jugador lo pide |
| `shared.js` | Pixel art y datos comunes: `pix()`, `PAL`, gorros, objetos, épocas |

Los archivos de cada ventana se cargan con `<script>` y comparten el ámbito global: el orden en el HTML importa y los nombres no pueden repetirse entre ellos. `pueblo.js`, `lan.js` y `online.js` también se cargan desde Node en las pruebas.

## Dibujo

- `pix()` dibuja un mapa de letras; `edge()` le agrega contorno. Los edificios están en `TSPR`, los aldeanos en `SKIN`, y los colores por época en `EPOCA` y `ERA_COL`.
- Puestos: `TPOS` (edificios), `WHERE` (aldeanos), `BSPOT` (obras de Clawdito) y `SPOT` (cueva, tina, basurero). Son fracciones del ancho y no deben encimarse.
- Fondo: `THINGS` son los árboles, rocas y arbustos que los aldeanos trabajan en sus salidas (`TRIP`). Es solo visual: no cambia los recursos.
- **Rendimiento:** la casa se dibuja cada 80 ms y el monito a 15 cuadros por segundo en reposo. No agregar animaciones CSS infinitas ni `requestAnimationFrame` en la casa: obligan a redibujar a 60 cuadros.
- Los edificios y aldeanos no llevan `data-hit`: los clics pasan a la ventana de abajo, y `data-tip` muestra su nombre.

## Estado guardado

- `%APPDATA%\clawdito`: lo comparten la versión instalada y la de desarrollo. **Son datos reales del jugador: no borrarlos.**
- El estado `S` está en `localStorage['clawdito-app']`; el poblado, en `S.town`.
- `lan.json`: identidad, nombre, color, alianza, IP agregadas y sala.
- Al agregar campos a `S.town`, ponerlos también en `Pueblo.upgrade()`, para que las partidas antiguas sigan abriendo. Los campos nuevos de `S` van en `newPet()`.

## Reglas del juego

- **Épocas:** 5, de antigua a espacial. Se avanza con 100 de ciencia. Cada época permite 2 niveles más de edificio (máximo 10).
- **Aldeanos:** máximo 22, uno cada 10 minutos si hay comida y casas. Nivel 0 a 10 por oficio: `floor(sqrt(xp/3))`, con 1 xp por minuto.
- **Oficios:** campo, bosque, mina y sabio producen. Guerrero, arquero y guardia entrenan y requieren cuartel, cuyo nivel por 2 es el tope de entrenamiento.
- **Hambre:** nadie muere; producen la mitad y no entrenan.
- **Con la app cerrada:** el poblado avanza hasta 8 horas.
- **Héroes:** soldado de nivel 4 o más, con cupo de 1 a 3. Equipo: arma, armadura y amuleto.
- **Investigación:** 10 mejoras, dos por época, pagadas con ideas de los sabios.
- **Misiones:** 3 al día. Salen de la fecha local, con un hash.
- **Jefe del día:** sale de la fecha, así todos ven el mismo sin servidor. Cada uno informa su propio daño y se suman.
- **Comercio:** lo ofrecido se descuenta al publicar. Cada compra lleva un identificador `tx`, para que un reintento no cobre dos veces.
- **Terreno:** todo el ancho de la pantalla, o «compacto» (1000 px). La franja mide 99 px de alto.

## Red

- **LAN:** puerto 47800. UDP para la presencia (cada 3 s) y TCP para las acciones (una pregunta y una respuesta en JSON).
- **Online:** la invitación es `servidor/CÓDIGO`. Del código se derivan, con HKDF, el nombre de la sala y la clave AES-256-GCM. El código nunca se envía al servidor.
- El servidor (`servidor/src/index.js`) es un Worker con un Durable Object por sala. Solo reparte mensajes cifrados. Máximo 30 conectados por sala.
- Por internet **no hay latidos**: la presencia se envía solo cuando cambia, para que la sala duerma y alcance el plan gratis. No agregar envíos periódicos por esa vía.
- Las dos vías funcionan a la vez. Cada jugador tiene un `id`; si está en ambas, aparece una vez y se prefiere la LAN.
- La presencia dice dónde está cada uno (`at`) y a quién recibe (`guests`). Si no calzan, la visita termina sola.
- **Todo lo que llega de la red es desconfiable:** pasa por `parse`, `card`, `text`, `int`, `offersOf` y `bossOf` antes de llegar a las ventanas, que usan `innerHTML`. Mantenerlo así en cada campo nuevo.
- No hay verificación de identidad ni control de trampas. El juego entre amigos se basa en confianza.

## Al hacer cambios

- Las reglas nuevas del poblado van en `pueblo.js`, con su prueba en `pueblo.test.js`.
- Una orden nueva del panel: se envía con `order({ op })` en `aventura.js` y se atiende en `townDo()` de `pet.js`.
- Correr `npm test` antes de terminar. Abrir el juego en pantalla solo si el usuario está de acuerdo: se pone sobre sus ventanas y puede mover su cursor.
- Para publicar una versión: subir `version` con `npm version X.Y.Z --no-git-tag-version` en `app/`, hacer commit y subir la etiqueta `vX.Y.Z`. GitHub Actions (`.github/workflows/publicar.yml`) prueba, crea el instalador y lo deja en Releases. Pedir confirmación antes: les llega a todos los jugadores.
- El actualizador solo funciona en la versión instalada y con el repositorio público. Busca al abrir y cada 4 horas.
- No subir a git `node_modules` ni `instalador`: el instalador supera los 100 MB que acepta GitHub y va en Releases.

## Estado del proyecto (16 de diciembre de 2026, versión 1.4.0)

Probado: la lógica, la red entre dos clientes en un mismo PC y el servidor en local. La primera versión de las visitas se vio en pantalla.

Pendiente de probar:
- Dos PC distintos, por LAN y por internet.
- En pantalla, con uso real: el rediseño de la 1.4.0 (solo visto en capturas), su consumo de CPU y la sala online. La 1.3.0 usaba cerca de 1,4 núcleos en un i3-10100.
- El instalador: no se ha ejecutado.

Pendiente de hacer, en el orden sugerido:
1. Publicar el servidor con la cuenta personal de Cloudflare del usuario. Opcional: poner su dirección en `servidor`, en `app/package.json`.
2. Probar una actualización real entre dos versiones publicadas (el actualizador existe desde la 1.3.0).
3. Modo trabajo: silenciar sonidos, robo del cursor y paseos.
4. Raids amistosos: elegir tropas, batalla animada en la franja, puntos sin robo. Idea: guerrero gana a arquero, arquero a guardia, guardia a guerrero.
5. Raids con botín: el servidor debe guardar poblados y calcular batallas. Propuesta, aún sin decidir: perder solo parte de los recursos, nunca aldeanos ni edificios, y tener protección después del ataque.
