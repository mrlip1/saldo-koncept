// Общее: деньги, даты, данные примера и рисунок платежа
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rub = (n, k = true) => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('ru-RU', { minimumFractionDigits: k ? 2 : 0, maximumFractionDigits: k ? 2 : 0 }).replace(/\s/g, '\u00a0') + '\u00a0₽';
const SEJ = new Date(2027, 0, 15, 21, 20); // в примере пятничный вечер, день магазина уже виден целиком
const den = (d, v = { day: 'numeric', month: 'long' }) => { const t = new Date(SEJ); t.setDate(t.getDate() + d); return t.toLocaleDateString('ru-RU', v); };
const TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPOSOB = { sbp: { im: 'СБП', st: .7, dni: 0, kogda: 'сегодня до 23:00' }, karta: { im: 'Карта', st: 2.6, dni: 1, kogda: 'завтра в 10:00' }, rass: { im: 'Рассрочка', st: 4.5, dni: 2, kogda: 'послезавтра в 10:00' } };

/* Рисунок платежа. На банкнотах сумму защищает гильош, сетка тонких кривых. Здесь он строится из самой суммы
   и номера: у каждого платежа свой, и глаз узнаёт операцию в списке раньше, чем прочитает цифры. */
const IRIS = [[0, '#0b6b4f'], [.45, '#12708f'], [.78, '#6a4fa3'], [1, '#c4542f']];
const RASK = [IRIS, [[0, '#12708f'], [.5, '#6a4fa3'], [1, '#b03a5b']], [[0, '#8a6a12'], [.45, '#0b6b4f'], [1, '#12708f']], [[0, '#c4542f'], [.5, '#a03c74'], [1, '#45489b']]];
function osnova(n) {
  let h = 2166136261; for (const c of String(n)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } const r = () => (h = (Math.imul(h ^ (h >>> 15), 2246822519) + 2654435769) >>> 0) / 4294967296; r(); r();
  return { n: 5 + Math.floor(r() * 10), m: 2 + Math.floor(r() * 4), b: .1 + r() * .12, s: 1.1 + r() * 2.2, p: 9 + Math.floor(r() * 12), q: 7 + Math.floor(r() * 7), w: .07 + r() * .05, f: r() * 6.28, z: RASK[Math.floor(r() * RASK.length)] };
}
function gilosh(c, R, o, a = 1, faza = 0, melko = false, cveta = o.z) {
  const g = c.createLinearGradient(-R, -R * .6, R, R * .6); cveta.forEach(([t, z]) => g.addColorStop(t, z)); c.strokeStyle = g; c.lineJoin = 'round';
  const sh = melko ? 150 : 720, krug = f => { c.beginPath(); for (let i = 0; i <= sh; i++) { const t = i / sh * Math.PI * 2, r = f(t); i ? c.lineTo(Math.cos(t) * r, Math.sin(t) * r) : c.moveTo(r, 0); } c.stroke(); };
  const L = melko ? 5 : 22; for (let j = 0; j < L; j++) { const t = j / (L - 1); krug(x => R * (.44 + .36 * t) * (1 + a * o.b * (1 - .35 * t) * Math.sin(o.n * x + o.f + faza + t * o.s) + a * .03 * Math.sin(o.n * o.m * x - faza * 1.6 - t * 3))); }
  if (melko) return;
  for (let k = 0; k < 7; k++) krug(x => R * (.9 + a * o.w * Math.sin(o.p * 2 * x + k * Math.PI * 2 / 7 + faza * .7)));
  for (let k = 0; k < 5; k++) krug(x => R * (.385 + a * .035 * Math.sin(o.q * 2 * x + k * Math.PI * 2 / 5 - faza)));
}
function holst(el, w, h = w) { const d = Math.min(2, devicePixelRatio || 1); el.width = w * d; el.height = h * d; const c = el.getContext('2d'); c.setTransform(d, 0, 0, d, w * d / 2, h * d / 2); return c; }
function znachok(n, r = 40, cveta) { const e = document.createElement('canvas'); e.className = 'zn'; e.setAttribute('aria-hidden', 'true'); e.style.width = e.style.height = r + 'px'; const c = holst(e, r); c.lineWidth = .7; gilosh(c, r / 2 * 1.02, osnova(n), 1.15, 0, true, cveta); return e; }

// день магазина: платежи по минутам, утром тихо, два пика
const TOVAR = ['Кофе в зёрнах, 1 кг', 'Фильтры, 100 шт.', 'Кофемолка ручная', 'Капельница для дома', 'Подписка на месяц', 'Набор «Проба»', 'Чайник с носиком', 'Кофе молотый, 250 г', 'Кружка, 2 шт.'], CENA = [2490, 420, 5900, 1650, 3200, 1180, 6800, 890, 1400];
const LYUDI = ['Анна К.', 'Игорь С.', 'Мария Л.', 'Олег Т.', 'Софья Р.', 'Денис В.', 'Елена Ж.', 'Павел Н.', 'Тимур А.', 'Ольга Б.'];
const DEN = (() => {
  let h = 90210; const r = () => (h = (h * 48271) % 2147483647) / 2147483647, o = []; let m = 410, nom = 10431;
  while (m < 1265) { const p = Math.exp(-(((m - 780) / 95) ** 2)) + 1.15 * Math.exp(-(((m - 1150) / 110) ** 2)) + .22; m += 5 + Math.round(-Math.log(1 - r() * .97) * 11 / p); if (m > 1268) break; const i = Math.floor(r() * 9), k = r() < .22 ? 2 : 1, z = r(); nom++; o.push({ nom, m, t: String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), tovar: TOVAR[i] + (k > 1 ? ' × 2' : ''), sum: CENA[i] * k, kto: LYUDI[Math.floor(r() * 10)], sp: z < .46 ? 'sbp' : z < .9 ? 'karta' : 'rass', karta: String(1000 + Math.floor(r() * 9000)), st: 'ok' }); }
  const pl = (i, st, pr) => Object.assign(o[i], { st, pr }); pl(o.length - 3, 'net', 'bank'); pl(o.length - 9, 'net', 'kod'); pl(o.length - 14, 'vozvrat'); pl(12, 'net', 'bank'); pl(o.length - 1, 'zhdet'); o.filter(x => x.st === 'net').forEach(x => x.sp = 'karta'); o[o.length - 1].sp = 'sbp'; return o;
})();
const kom = x => Math.round(x.sum * SPOSOB[x.sp].st) / 100;
// лента дня: каждая черта - платёж, высота - сумма, пустая - не прошёл
function lenta(svg, W, H, vybor, vid = () => true) {
  const N = 'http://www.w3.org/2000/svg', X = m => 8 + (m - 390) / (1290 - 390) * (W - 16), mx = Math.sqrt(13600); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren();
  const el = (n, a, p = svg) => { const e = document.createElementNS(N, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
  for (let q = 7; q <= 21; q += W < 560 ? 4 : 2) { const t = el('text', { x: X(q * 60), y: H - 3, class: 'chas', 'text-anchor': 'middle' }); t.textContent = q + ':00'; }
  el('line', { x1: 0, x2: W, y1: H - 24, y2: H - 24, class: 'osn' });
  for (const x of DEN) { const v = Math.max(8, Math.sqrt(x.sum) / mx * (H - 46)), g = el('g', { class: 'ch ' + x.st + (vid(x) ? '' : ' bl') }); el('rect', { x: X(x.m) - 7, y: 0, width: 14, height: H - 24, fill: 'transparent' }, g); const w = W < 560 ? 3 : 5; el('rect', { x: X(x.m) - w / 2, y: H - 25 - v, width: w, height: v, rx: 1.5, class: 'st' }, g); g.onpointerenter = () => vybor(x, X(x.m) / W, 'nad'); g.onclick = () => vybor(x, X(x.m) / W, 'klik'); g.onpointerleave = () => vybor(null); }
}
