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
function cells(map, pal = {}) { let r = ''; map.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') r += cell(c, x, y, pal) })); return r }
function pix(map, pal = {}) {
  const w = Math.max(...map.map(r => r.length)), h = map.length;
  return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${cells(map, pal)}</svg>`;
}
// Contorno oscuro arriba y a los lados, para que se distinga sobre cualquier fondo. Agrega 2 columnas y 1 fila.
function edge(map) {
  const w = Math.max(...map.map(r => r.length)), at = (x, y) => map[y] && map[y][x] && map[y][x] !== '.' ? map[y][x] : '';
  return Array.from({ length: map.length + 1 }, (_, j) => Array.from({ length: w + 2 }, (_, i) => { const x = i - 1, y = j - 1; return at(x, y) || (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ? 'K' : '.') }).join(''));
}
// Como pix(), pero con contorno y sin cambiar el tamaño: el borde sobresale
const pixEdge = (map, pal) => `<svg viewBox="0 0 ${Math.max(...map.map(r => r.length))} ${map.length}" style="overflow:visible" shape-rendering="crispEdges"><g transform="translate(-1 -1)">${cells(edge(map), pal)}</g></svg>`;
const BSPOT = [.245, .685, .08]; // dónde construye Clawdito
const BW = 8; // tamaño del pixel en las construcciones de Clawdito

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
const critter = (col, hat) => pixEdge(frameMap({ hat }), { B: col });

const PROPS = {
  cave: ['...SSSSS...', '.SSSSSSSSS.', 'SSSKKKKKSSS', 'SSKKKKKKKSS', 'SKKKKKKKKKS', 'SKKKKKKKKKS'], stick: ['..T', '.T.', 'T..'],
  fire: ['..R..', '.RYR.', 'RYYYR', '.KKK.'],
  hammer: ['SSS', 'STS', '.T.', '.T.'], spray: ['.R.', 'SSS', 'SSS', 'SSS'], book: ['LLLLL', 'LWWWL', 'LLLLL'], phone: ['KK', 'LN', 'LN', 'KK'],
  pesa: ['KK.......KK', 'KKSSSSSSSKK', 'KK.......KK'], maletin: ['.KK.', 'TTTT', 'TTTT', 'TTTT'],
  guitarra: ['.......TK', '......TT.', '.CC..TT..', 'CCCCTT...', 'CKKCC....', 'CKKCC....', '.CCC.....'], bola: ['.R.', 'RRR', '.R.'],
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
