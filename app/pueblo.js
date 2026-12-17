// Reglas del poblado: gente, oficios, edificios, crecimiento y fuerza. Sin pantalla ni red.
// Lo usan el monito (dueño del estado), la casa (para mostrarlo) y las pruebas.
const Pueblo = (() => {
  const JOBS = {
    campo: { n: 'Granjero', res: 'food', b: 'granja' }, bosque: { n: 'Leñador', res: 'wood', b: 'aserradero' }, mina: { n: 'Minero', res: 'stone', b: 'cantera' }, sabio: { n: 'Sabio', res: 'sci', b: 'escuela' },
    guerrero: { n: 'Guerrero', atk: 3, def: 1 }, arquero: { n: 'Arquero', atk: 2, def: 2 }, guardia: { n: 'Guardia', atk: 1, def: 3 }
  };
  const BLD = {
    casas: { n: 'Casas', d: '+2 habitantes', wood: 20, stone: 0 }, granja: { n: 'Granja', d: '+25% comida', wood: 15, stone: 0 },
    aserradero: { n: 'Aserradero', d: '+25% madera', wood: 20, stone: 5 }, cantera: { n: 'Cantera', d: '+25% piedra', wood: 25, stone: 0 },
    almacen: { n: 'Almacén', d: '+50% espacio', wood: 30, stone: 10 }, escuela: { n: 'Escuela', d: '+25% ciencia', wood: 30, stone: 20 },
    cuartel: { n: 'Cuartel', d: 'entrena hasta 2 niveles más', wood: 30, stone: 15 }, muralla: { n: 'Muralla', d: '+10% y +3 defensa', wood: 10, stone: 35 }
  };
  const NAMES = ['Tito', 'Lola', 'Pancho', 'Nina', 'Beto', 'Maca', 'Chalo', 'Rita', 'Memo', 'Kika', 'Toño', 'Pepa', 'Lalo', 'Cata', 'Rulo', 'Mimi', 'Nacho', 'Lila', 'Coco', 'Vale', 'Pipe', 'Sol', 'Yayo', 'Luz'];
  const birth = t => BIRTH * (has(t, 'medicina') ? .6 : 1);
  const BIRTH = 10, BIRTH_FOOD = 20, MAX_LEVEL = 10;
  const level = xp => Math.min(MAX_LEVEL, Math.floor(Math.sqrt((xp || 0) / 3)));
  const lvOf = v => level(v.xp[v.job]);
  const soldier = v => !!JOBS[v.job].atk;
  const cap = t => 2 + 2 * t.b.casas, store = t => Math.round(100 * 1.5 ** t.b.almacen), maxB = era => 2 * (era + 1);
  const cost = (t, k) => { const m = 1.5 ** t.b[k] * (has(t, 'ingenieria') ? .85 : 1); return { wood: Math.round(BLD[k].wood * m), stone: Math.round(BLD[k].stone * m) } };
  const RES = { food: 'Comida', wood: 'Madera', stone: 'Piedra' };

  /* ---------- investigación: los sabios juntan ideas ---------- */
  const TECH = {
    riego: { n: 'Riego', d: '+20% comida', era: 0, c: 15 }, hachas: { n: 'Hachas afiladas', d: '+20% madera', era: 0, c: 25 },
    picos: { n: 'Picos de hierro', d: '+20% piedra', era: 1, c: 40 }, tactica: { n: 'Táctica', d: '+15% ataque', era: 1, c: 60 },
    conservas: { n: 'Conservas', d: 'comen 20% menos', era: 2, c: 90 }, ingenieria: { n: 'Ingeniería', d: 'construir cuesta 15% menos', era: 2, c: 120 },
    medicina: { n: 'Medicina', d: 'llegan aldeanos 40% más rápido', era: 3, c: 160 }, acero: { n: 'Acero', d: '+20% defensa', era: 3, c: 200 },
    robots: { n: 'Robots', d: '+25% a toda producción', era: 4, c: 260 }, orbital: { n: 'Escudo orbital', d: '+25% ataque y defensa', era: 4, c: 320 }
  };
  const has = (t, k) => t.tech.includes(k);
  function research(t, k, era) {
    if (!Object.hasOwn(TECH, k)) return 'No existe'; if (has(t, k)) return 'Ya está investigado'; if (TECH[k].era > era) return 'Falta llegar a esa época';
    if (t.ideas < TECH[k].c) return 'Faltan ideas: pon sabios'; t.ideas -= TECH[k].c; t.tech.push(k); return '';
  }

  /* ---------- héroes y equipamiento ---------- */
  const GEAR = { arma: { n: 'Arma', d: '+25% ataque' }, armadura: { n: 'Armadura', d: '+25% defensa' }, amuleto: { n: 'Amuleto', d: '+10% ambos' } };
  const HERO_LEVEL = 4, HERO_FOOD = 80;
  const maxHeroes = t => Math.min(3, 1 + Math.floor(t.b.cuartel / 3));
  const gearCost = n => ({ wood: Math.round(40 * 1.6 ** n), stone: Math.round(50 * 1.6 ** n) });
  function promote(t, id) {
    const v = t.pop.find(v => v.id === id); if (!v || v.hero) return 'No se puede';
    if (!soldier(v) || lvOf(v) < HERO_LEVEL) return 'Debe ser soldado de nivel ' + HERO_LEVEL;
    if (t.pop.filter(v => v.hero).length >= maxHeroes(t)) return 'Sube el cuartel para tener más héroes';
    if (t.food < HERO_FOOD) return 'Faltan ' + HERO_FOOD + ' de comida'; t.food -= HERO_FOOD; v.hero = { arma: 0, armadura: 0, amuleto: 0 }; return '';
  }
  function forge(t, id, g, era) {
    const v = t.pop.find(v => v.id === id); if (!v || !v.hero || !Object.hasOwn(GEAR, g)) return 'No se puede';
    if (v.hero[g] > era) return era < 4 ? 'Máximo de esta época' : 'Nivel máximo'; const c = gearCost(v.hero[g]);
    if (t.wood < c.wood || t.stone < c.stone) return 'Faltan materiales'; t.wood -= c.wood; t.stone -= c.stone; v.hero[g]++; return '';
  }

  /* ---------- misiones diarias ---------- */
  const QUEST = {
    wood: { n: 'Juntar madera', g: 80 }, stone: { n: 'Juntar piedra', g: 60 }, food: { n: 'Cosechar comida', g: 120 }, ideas: { n: 'Juntar ideas', g: 10 },
    construir: { n: 'Mejorar un edificio', g: 1, fix: 1 }, entrenar: { n: 'Minutos de entrenamiento', g: 60 }, mimar: { n: 'Hacerle cariño a Clawdito', g: 30, fix: 1 }
  };
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  function newDay(t, day, era) { // «day» es la fecha local, AAAA-MM-DD
    if (t.day.d !== day) {
      const left = Object.keys(QUEST).filter(k => k !== 'entrenar' || t.b.cuartel), m = []; let h = hash(day);
      while (m.length < 3) { const k = left.splice(h % left.length, 1)[0]; h = hash(day + m.length + k); m.push({ k, goal: QUEST[k].g * (QUEST[k].fix ? 1 : era + 1), n: 0, paid: false }) }
      t.day = { d: day, m };
    }
    if (t.boss.d !== day) t.boss = { d: day, n: 0, last: 0, dead: false, paid: false };
  }
  function track(t, k, n) { for (const m of t.day.m) if (m.k === k) m.n = Math.min(m.goal, m.n + n) }
  const prize = (t, f) => { const top = store(t); for (const k in RES) t[k] = Math.min(top, t[k] + Math.round(top * f)) };
  function claim(t, i) { // devuelve la plata ganada; 0 si no corresponde
    const m = t.day.m[i]; if (!m || m.paid || m.n < m.goal) return 0; m.paid = true; prize(t, .12); return t.day.m.every(m => m.paid) ? 15 : 5;
  }

  /* ---------- jefe del día: el daño de todos se suma ---------- */
  const BOSSES = [{ n: 'Mamut furioso', hp: 300, c: '#8a6a4a' }, { n: 'Dragón de lata', hp: 600, c: '#4fae5a' }, { n: 'Gólem de piedra', hp: 1000, c: '#8d95a3' }, { n: 'Kraken de tinta', hp: 1600, c: '#9b6bdf' }];
  const BOSS_WAIT = 5 * 60000;
  const bossOf = day => BOSSES[hash(day) % BOSSES.length], bossFood = t => 10 + 2 * t.pop.filter(soldier).length;
  function hitBoss(t, era, now, rnd = Math.random) {
    const atk = power(t, era).atk; if (t.boss.dead) return { why: 'Ya fue derrotado' }; if (!atk) return { why: 'Necesitas soldados' };
    if (now - t.boss.last < BOSS_WAIT && now >= t.boss.last) return { why: 'Tu ejército descansa' }; if (t.food < bossFood(t)) return { why: 'Falta comida para la expedición' };
    t.food -= bossFood(t); t.boss.last = now; const dmg = Math.max(1, Math.round(atk * (.8 + rnd() * .4))); t.boss.n += dmg; return { why: '', dmg };
  }
  // others: daño de los demás. Devuelve la plata del premio, una sola vez y solo a quien participó.
  function bossCheck(t, others, deadElsewhere) {
    if (!t.boss.dead && (deadElsewhere || t.boss.n + others >= bossOf(t.boss.d).hp)) t.boss.dead = true;
    if (!t.boss.dead || t.boss.paid || !t.boss.n) return 0; t.boss.paid = true; prize(t, .3); return 20;
  }

  /* ---------- comercio: lo ofrecido queda apartado hasta venderse o cancelarse ---------- */
  const amount = n => Number.isInteger(n) && n > 0 && n <= 9999;
  const gain = (t, k, n) => { t[k] = Math.min(store(t), t[k] + n) };
  function offer(t, give, gn, want, wn) {
    if (!Object.hasOwn(RES, give) || !Object.hasOwn(RES, want) || give === want) return 'Elige dos recursos distintos'; if (!amount(gn) || !amount(wn)) return 'Cantidad no válida';
    if (t.offers.length >= 3) return 'Máximo tres ofertas'; if (t[give] < gn) return 'No tienes suficiente'; if (wn > store(t)) return 'No te cabe: sube el almacén';
    t[give] -= gn; t.offers.push({ id: t.next++, give, gn, want, wn }); return '';
  }
  const take = (t, id) => { const i = t.offers.findIndex(o => o.id === id); return i < 0 ? null : t.offers.splice(i, 1)[0] };
  function cancel(t, id) { const o = take(t, id); if (o) gain(t, o.give, o.gn); return o }
  function sold(t, id) { const o = take(t, id); if (o) gain(t, o.want, o.wn); return o }
  function pay(t, o) { if (t[o.want] < o.wn) return 'No te alcanza'; if (t[o.give] + o.gn > store(t)) return 'No te cabe: sube el almacén'; t[o.want] -= o.wn; return '' }

  const score = (pop, pow, era) => pow * 2 + pop * 10 + era * 100;
  // Completa un poblado guardado con una versión anterior
  function upgrade(t) { const d = { ideas: 0, tech: [], offers: [], day: { d: '', m: [] }, boss: { d: '', n: 0, last: 0, dead: false, paid: false }, ally: 0 }; for (const k in d) if (t[k] === undefined) t[k] = d[k]; return t }

  function settler(t, job) { const used = t.pop.map(v => v.n), n = NAMES.find(n => !used.includes(n)) || 'Aldeano ' + t.next; const v = { id: t.next++, n, job, xp: {} }; t.pop.push(v); return v }
  function fresh() {
    const t = { food: 40, wood: 30, stone: 10, grow: 0, next: 1, cheer: 0, pop: [], b: { casas: 1, granja: 0, aserradero: 0, cantera: 0, almacen: 0, escuela: 0, cuartel: 0, muralla: 0 } };
    settler(t, 'campo'); settler(t, 'bosque'); return upgrade(t);
  }
  // Producción por minuto de un aldeano
  const rate = (t, v) => JOBS[v.job].res ? (v.job === 'sabio' ? .3 : v.job === 'campo' ? 3 : 2) * (1 + .15 * lvOf(v)) * (1 + .25 * t.b[JOBS[v.job].b]) * bonus(t, JOBS[v.job].res) : 0;
  const bonus = (t, res) => (has(t, { food: 'riego', wood: 'hachas', stone: 'picos' }[res]) ? 1.2 : 1) * (has(t, 'robots') ? 1.25 : 1) * (1 + .05 * Math.min(3, t.ally));
  const eats = (t, v) => (soldier(v) ? 1 : .6) * (has(t, 'conservas') ? .8 : 1);
  function flow(t) { // balance por minuto, para mostrarlo
    const f = { food: 0, wood: 0, stone: 0, sci: 0 }; for (const v of t.pop) { f.food -= eats(t, v); if (JOBS[v.job].res) f[JOBS[v.job].res] += rate(t, v) } return f;
  }
  // Avanza «min» minutos (1 como máximo por paso). Devuelve la ciencia ganada y quién llegó.
  function step(t, min) {
    const hungry = t.food <= 0, k = (hungry ? .5 : 1) * (t.cheer > 0 ? 1.5 : 1), top = store(t), out = { sci: 0, born: [] };
    let eat = 0; const got = { food: 0, wood: 0, stone: 0, sci: 0 };
    for (const v of t.pop) {
      eat += eats(t, v) * min;
      if (JOBS[v.job].res) { got[JOBS[v.job].res] += rate(t, v) * k * min; v.xp[v.job] = (v.xp[v.job] || 0) + min }
      else if (!hungry) track(t, 'entrenar', min);
      if (soldier(v) && !hungry && lvOf(v) < Math.min(MAX_LEVEL, t.b.cuartel * 2)) v.xp[v.job] = (v.xp[v.job] || 0) + min * (1 + .1 * t.b.cuartel) * (t.cheer > 0 ? 1.5 : 1);
    }
    t.food = Math.max(0, Math.min(top, t.food + got.food - eat)); t.wood = Math.min(top, t.wood + got.wood); t.stone = Math.min(top, t.stone + got.stone);
    t.cheer = Math.max(0, t.cheer - min); out.sci = got.sci; t.ideas = Math.min(9999, t.ideas + got.sci);
    for (const k in RES) track(t, k, got[k]); track(t, 'ideas', got.sci);
    if (t.pop.length < cap(t) && t.food >= BIRTH_FOOD) { t.grow += min; if (t.grow >= birth(t)) { t.grow = 0; t.food -= BIRTH_FOOD; out.born.push(settler(t, 'campo').n) } }
    return out;
  }
  function advance(t, min) { const out = { sci: 0, born: [] }; while (min > 0) { const r = step(t, Math.min(1, min)); out.sci += r.sci; out.born.push(...r.born); min -= 1 } return out }

  // Por qué no se puede construir; '' si se puede
  function blocked(t, k, era) {
    if (!Object.hasOwn(BLD, k)) return 'No existe';
    if (t.b[k] >= maxB(era)) return era < 4 ? 'Máximo de esta época' : 'Nivel máximo';
    const c = cost(t, k); if (c.wood > store(t) || c.stone > store(t)) return 'Falta almacén';
    return t.wood < c.wood || t.stone < c.stone ? 'Faltan materiales' : '';
  }
  function build(t, k, era) { const why = blocked(t, k, era); if (why) return why; const c = cost(t, k); t.wood -= c.wood; t.stone -= c.stone; t.b[k]++; track(t, 'construir', 1); return '' }
  function assign(t, id, job) {
    const v = t.pop.find(v => v.id === id); if (!v || !Object.hasOwn(JOBS, job)) return 'No existe';
    if (JOBS[job].atk && !t.b.cuartel) return 'Primero construye un cuartel'; v.job = job; return '';
  }
  // Ancho del terreno en pixeles: crece con cada nivel de edificio (la pantalla pone el tope)
  const land = t => 600 + 20 * (Object.values(t.b).reduce((a, n) => a + n, 0) - 1);
  function power(t, era) {
    let atk = 0, def = 0; for (const v of t.pop) if (soldier(v)) { const h = v.hero, m = (1 + .3 * lvOf(v)) * (h ? 2 * (1 + .1 * h.amuleto) : 1); atk += JOBS[v.job].atk * m * (h ? 1 + .25 * h.arma : 1); def += JOBS[v.job].def * m * (h ? 1 + .25 * h.armadura : 1) }
    const e = (1 + .1 * era) * (has(t, 'orbital') ? 1.25 : 1); return { atk: Math.round(atk * e * (has(t, 'tactica') ? 1.15 : 1)), def: Math.round((def * (1 + .1 * t.b.muralla) + 3 * t.b.muralla) * e * (has(t, 'acero') ? 1.2 : 1)) };
  }
  // Algo que le pasa al poblado de vez en cuando. Devuelve el texto para el diario.
  function event(t, era, rnd = Math.random) {
    const top = store(t), add = (k, n) => { n = Math.round(n); t[k] = Math.max(0, Math.min(top, t[k] + n)) }, r = rnd();
    if (r < .35) {
      const threat = Math.round((2 + t.pop.length) * (.5 + rnd()) * (1 + .2 * era)), d = power(t, era).def;
      if (d >= threat) { add('food', 10 + threat * 2); t.pop.filter(soldier).forEach(v => v.xp[v.job] = (v.xp[v.job] || 0) + 3); return `Los lobos atacaron (${threat}) y la defensa (${d}) los echó` }
      add('food', -t.food * .3); return `Los lobos atacaron (${threat}) y la defensa (${d}) no alcanzó: se llevaron comida`;
    }
    if (r < .55) { add('food', top * .25); return 'Hubo una gran cosecha en el poblado' }
    if (r < .75) { add('wood', top * .15); add('stone', top * .15); return 'Pasó una caravana y dejó materiales' }
    if (r < .9 && t.pop.length < cap(t)) return settler(t, 'campo').n + ' llegó caminando y se quedó en el poblado';
    t.cheer = 5; return 'Hay fiesta en el poblado: trabajan con más ganas';
  }
  return {
    RES, TECH, has, research, GEAR, maxHeroes, gearCost, promote, forge, HERO_LEVEL, HERO_FOOD, QUEST, newDay, track, claim, BOSS_WAIT, bossOf, bossFood, hitBoss, bossCheck, offer, cancel, sold, pay, gain, score, upgrade, birth,
    JOBS, BLD, BIRTH, fresh, level, lvOf, soldier, cap, store, maxB, cost, rate, flow, step, advance, blocked, build, assign, land, power, event };
})();
if (typeof module !== 'undefined') module.exports = Pueblo;
