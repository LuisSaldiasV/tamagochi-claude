// Amigos: el panel de la red local y los Clawditos que están de visita en esta casa.
let LN = null, lastFriends = '', lastMe = '';
const lan = d => api.send('lan', d), safe = s => String(s).replace(/[&<>"]/g, '');
const guests = new Map();

/* ---------- panel ---------- */
$('bAmigos').onclick = () => { $('lan').classList.toggle('on'); $('stats').classList.remove('on'); tallNow() };
$('bStats').addEventListener('click', () => { $('lan').classList.remove('on'); tallNow() });
$('lanOn').onclick = () => {
  if (LN && LN.on) return lan({ op: 'stop' });
  const name = $('lanName').value.trim(); if (!name) { $('lanName').focus(); return lanMsg('Primero ponle un nombre.') }
  lanMsg(''); lan({ op: 'profile', name }); lan({ op: 'start' });
};
$('lanName').onchange = () => { const name = $('lanName').value.trim(); if (name) lan({ op: 'profile', name }) };
const named = () => { const name = $('lanName').value.trim(); if (!name) { $('lanName').focus(); lanMsg('Primero ponle un nombre.'); return false } lan({ op: 'profile', name }); return true };
$('roomJoin').onclick = () => { if (named()) { lan({ op: 'roomJoin', v: $('roomIn').value || '-' }); $('roomIn').value = '' } };
$('roomNew').onclick = () => { if (named()) lan({ op: 'roomCreate', v: $('roomIn').value.trim() }) };
$('lanAdd').onclick = () => { const v = $('lanIp').value.trim(); if (v) lan({ op: 'seed', v }); $('lanIp').value = '' };
$('lanIp').onkeydown = e => { if (e.key === 'Enter') $('lanAdd').click() };
$('lanTxt').onkeydown = e => { if (e.key === 'Enter' && $('lanTxt').value.trim()) { toPet({ type: 'visitAct', a: 'decir', txt: $('lanTxt').value }); $('lanTxt').value = '' } };
$('lan').addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (!b) return; const { do: d, v } = b.dataset;
  if (d === 'color') lan({ op: 'profile', color: v });
  if (d === 'visit') { const p = LN.peers.find(p => p.id === v); if (p) toPet({ type: 'visitGo', id: v, name: p.name }) }
  if (d === 'act') toPet({ type: 'visitAct', a: v });
  if (d === 'home' || d === 'roomCopy' || d === 'roomLeave') lan({ op: d });
  if (d === 'dismiss') lan({ op: 'dismiss', id: v });
});
const lanMsg = t => $('lanMsg').textContent = t;
api.on('lanMsg', lanMsg);
api.on('lan', s => {
  const first = !LN; LN = s; if (first) $('lanName').value = s.name;
  $('bAmigos').textContent = s.on ? 'Amigos (' + s.peers.length + ')' : 'Amigos';
  $('lanOn').textContent = s.on ? 'Desconectar' : 'Conectar'; if (s.err) lanMsg(s.err);
  // se redibuja solo si cambió, para no perder clics a medio hacer
  const taken = s.peers.map(p => p.color), me = JSON.stringify([s.color, taken]);
  if (me !== lastMe) { lastMe = me; $('lanCol').innerHTML = s.colors.map(c => `<button class="sw${c === s.color ? ' me' : ''}" data-do="color" data-v="${c}" style="background:${c}" title="${c === s.color ? 'Tu color' : taken.includes(c) ? 'Ocupado' : 'Elegir'}" ${taken.includes(c) && c !== s.color ? 'disabled' : ''}></button>`).join('') }
  $('roomOut').style.display = s.room ? 'none' : ''; $('roomOn').style.display = s.room ? '' : 'none';
  $('roomSt').textContent = !s.on ? 'Sala online: desconectado' : s.online ? 'Sala online: conectado' : 'Sala online: conectando...';
  $('lanVisit').style.display = s.at ? '' : 'none'; if (s.at) $('lanAt').textContent = 'De visita donde ' + s.at.name;
  const fr = JSON.stringify([s.on, s.at, s.peers, s.guests]);
  if (fr !== lastFriends) {
    lastFriends = fr;
    $('lanList').innerHTML = !s.on ? 'Conéctate para ver a tus compañeros.' : (s.peers.map(p => `<div class="fr"><i>${critter(p.color, HATL[p.hat].m)}</i><span><b>${safe(p.name)}</b> <small>${p.via}</small><br>${ERAS[p.era]}${p.pop ? ` · ${p.pop} hab. · fuerza ${p.pow}` : ''}${p.at ? ' · en ' + safe(p.at) : ''}</span>${s.at ? '' : `<button data-do="visit" data-v="${p.id}">Visitar</button>`}</div>`).join('') || 'Buscando... agrega una IP, o usa una sala para jugar por internet.')
      + s.guests.map(g => `<div class="fr"><span>${safe(g.name)} está en tu casa</span><button data-do="dismiss" data-v="${g.id}">Despedir</button></div>`).join('');
  }
  if (s.newer) lanMsg('Hay una versión más nueva (' + s.newer + ') en la red. Si no te aparece «Actualizar», búscala con clic derecho en el ícono junto al reloj.');
  syncGuests(s.guests);
});

/* ---------- visitas en la casa ---------- */
const GA = {
  idle: [{}, {}, {}, { eyes: 'c' }], walk: [{ legs: 1 }, { legs: 2 }], hola: [{ arms: 'r', eyes: 'h' }, { eyes: 'h' }],
  baile: [{ arms: 'up', legs: 1 }, { arms: 'down', legs: 2 }, { arms: 'r', legs: 1 }, { arms: 'up', legs: 2 }], feliz: [{ arms: 'up', eyes: 'h' }, { eyes: 'h' }]
};
function syncGuests(list) {
  for (const g of list) {
    let v = guests.get(g.id);
    if (!v) {
      const el = document.createElement('div'); el.className = 'visita'; el.dataset.hit = ''; el.title = 'Clic para hacerle cariño';
      el.innerHTML = '<div class="vb"></div><div class="vs"></div><div class="vn"></div>'; $('visitas').append(el);
      v = { el, x: 1.02, to: .5 + rnd() * .25, anim: 'walk', until: 0, dir: -1, n: 0 }; guests.set(g.id, v);
      el.onclick = () => { act(v, 'feliz', 1200); heart(v); lan({ op: 'pet', id: g.id }) };
    }
    if (v.leaving) { v.leaving = false; v.to = .6 }
    v.g = g; v.el.querySelector('.vn').textContent = g.name; v.el.querySelector('.vn').style.color = g.color;
  }
  for (const [id, v] of guests) if (!list.some(g => g.id === id) && !v.leaving) { v.leaving = true; v.until = 0; v.to = 1.05 }
}
function act(v, anim, ms) { v.anim = anim; v.until = Date.now() + ms; v.n = 0 }
function talk(v, t) { const b = v.el.querySelector('.vb'); b.textContent = t; b.classList.add('on'); clearTimeout(v.bt); v.bt = setTimeout(() => b.classList.remove('on'), 4000) }
function heart(v) { const h = document.createElement('div'); h.className = 'vh'; h.innerHTML = pix(PROPS.heart); v.el.append(h); setTimeout(() => h.remove(), 1000) }
api.on('guestAct', d => {
  const v = guests.get(d.id); if (!v) return;
  if (d.a === 'baile') { act(v, 'baile', 4000); talk(v, '♪ la la la') }
  if (d.a === 'hola') { act(v, 'hola', 2000); talk(v, '¡hola!') }
  if (d.a === 'regalo') { act(v, 'feliz', 2000); talk(v, '¡te traje algo!') }
  if (d.a === 'decir') { act(v, 'hola', 1500); talk(v, d.txt) }
});
setInterval(() => {
  for (const [id, v] of guests) {
    v.n++;
    if (Date.now() >= v.until) {
      const dx = v.to - v.x;
      if (Math.abs(dx) > 6 / C.home.w) { v.anim = 'walk'; v.dir = Math.sign(dx); v.x += v.dir * Math.min((v.leaving ? 13 : 6) / C.home.w, Math.abs(dx)) }
      else if (v.leaving) { v.el.remove(); guests.delete(id); continue }
      else { v.anim = 'idle'; if (rnd() < .02) v.to = .2 + rnd() * .65 }
    }
    const A = GA[v.anim], key = v.anim + v.n % (A.length * 2) + v.g.color + v.g.hat;
    if (key !== v.key) { v.key = key; v.el.querySelector('.vs').innerHTML = pixEdge(frameMap(Object.assign({ hat: HATL[v.g.hat].m, cave: v.g.era === 0 }, A[Math.floor(v.n / 2) % A.length])), { B: v.g.color }) }
    v.el.style.left = `calc(${v.x * 100}% - 28px)`; v.el.querySelector('.vs').style.transform = `scaleX(${v.dir})`;
  }
}, 90);
lan({ op: 'state' });
