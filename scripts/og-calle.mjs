/**
 * Prepara las piezas de la vista previa de WhatsApp de /calle?negocio=...
 *   node scripts/og-calle.mjs      (necesita Playwright; solo se corre si cambia el dibujo o la letra)
 *
 * El Worker no puede dibujar un SVG en el tiempo que da Cloudflare, así que aquí queda todo listo:
 *   assets/og/<giro>.bin    la escena de cada local como PNG a medias: falta la franja del letrero
 *   assets/og/letra-<px>.bin  las letras ya dibujadas en varios tamaños
 *   worker/letras.js        anchos de cada letra, para saber qué tamaño cabe
 * worker/imagen.js pega el nombre en la franja y cierra el PNG.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { calleSVG, C, INK } from './portadas/calle-dibujo.mjs';
import { adler32, chunk } from '../worker/png.js';
import '../giros.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets/og');
const W = 1200, H = 630, TONOS = 16, BASE = 256 - TONOS;
const TAMANOS = [100, 86, 74, 64, 54, 46, 38, 32];
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789ÁÉÍÓÚÜÑáéíóúüñÀÈÌÒÙÂÊÎÔÛÄËÏÖÇàèìòùâêîôûäëïöç&.,\'’-–!¡¿?()/+#:"“”@°·*%$|_…';

const css = `*{margin:0}body{width:${W}px;height:${H}px;background:#20264f;overflow:hidden}svg{display:block;position:absolute;inset:0}
svg text{font-family:Gabarito;font-weight:700}svg .t2{font-family:Figtree;font-weight:500}
.abi{display:none}.halo,.faros{opacity:.42}.gente,#calle .bub,#calle .letrero{display:none}
.f{fill:color-mix(in srgb,var(--f),#171b45 calc(var(--n)*42%))}.b{fill:color-mix(in srgb,var(--f),#2c3368 88%)}.luz{fill:#ffd569}
#calle a{--n:1}#calle a.yo{--n:.12}#calle{--n:1}`;
const page = await (await chromium.launch()).newPage({ viewport: { width: W, height: H } });
await page.setContent(`<link href="https://fonts.googleapis.com/css2?family=Gabarito:wght@700;800&family=Figtree:wght@500&display=block" rel="stylesheet"><style>${css}</style><b style="font-family:Gabarito;font-weight:800">a</b><div id="calle">${calleSVG({})}</div><svg id="frente" viewBox="0 0 ${W} ${H}"></svg>`, { waitUntil: 'networkidle' });
await page.evaluate(async (l) => { await Promise.all([document.fonts.load('800 50px Gabarito', l), document.fonts.load('700 50px Gabarito', l), document.fonts.load('500 50px Figtree', l)]); }, LETRAS);
if (!(await page.evaluate(() => document.fonts.check('800 50px Gabarito')))) throw new Error('No cargó la letra Gabarito');

// PNG de la captura -> colores (se decodifica en el propio navegador)
const pixeles = async (buf) => Buffer.from(await page.evaluate(async (b64) => {
  const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob());
  const c = new OffscreenCanvas(img.width, img.height).getContext('2d');
  c.drawImage(img, 0, 0);
  const d = c.getImageData(0, 0, img.width, img.height).data;
  let s = '';
  for (let i = 0; i < d.length; i += 32768) s += String.fromCharCode(...d.subarray(i, i + 32768));
  return btoa(s);
}, buf.toString('base64')), 'base64');
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
const empaca = (meta, ...partes) => { const j = Buffer.from(JSON.stringify({ ...meta, partes: partes.map((p) => p.length) })); return Buffer.concat([u32(j.length), j, ...partes]); };

// La banqueta sigue más allá de los extremos de la calle
await page.evaluate((INK) => document.querySelector('#calle svg').insertAdjacentHTML('afterbegin', `<rect class="f" style="--f:#d9c9c6" x="-400" y="418" width="3600" height="24"/><path d="M-400 420H3200" stroke="${INK}" stroke-width="3"/>`), INK);

for (const [i, giro] of globalThis.AMKGiros.IDS.entries()) {
  const marco = await page.evaluate(({ giro, i, C, INK, W }) => {
    const svg = document.querySelector('#calle svg'), a = svg.querySelector(`[data-giro="${giro}"]`);
    svg.querySelectorAll('a').forEach((x) => x.classList.toggle('yo', x === a));
    // En el consultorio el globito tapaba a la persona de la banqueta
    svg.querySelectorAll('g.nocturno').forEach((x) => { x.style.display = giro === 'consultorio' ? 'none' : ''; });
    const m = a.querySelector('.muro'), [x, y] = a.firstElementChild.getAttribute('transform').match(/[\d.]+/g).map(Number);
    const w = +m.getAttribute('width');
    const alto = 322, ancho = alto * 1200 / 630, x0 = x + w / 2 - ancho / 2, y0 = 118, k = 630 / alto;
    svg.setAttribute('viewBox', `${x0} ${y0} ${ancho} ${alto}`);
    svg.setAttribute('width', W); svg.setAttribute('height', 630);
    // Letrero grande, en el lugar donde la calle pone el nombre
    const ly = Math.round((y - y0 - 14) * k), lh = Math.round(92 * k), lw = 760, lx = (W - lw) / 2;
    const color = m.style.getPropertyValue('--f').trim(), claro = [C.amar[0], C.cielo[0]].includes(color);
    const f = document.querySelector('#frente');
    f.innerHTML = `<rect x="${lx - 14}" y="${ly + lh - 8}" width="${lw + 28}" height="22" rx="4" fill="${INK}" opacity=".35"/><rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="16" fill="${color}" stroke="${INK}" stroke-width="7"/><rect x="${lx + 13}" y="${ly + 13}" width="${lw - 26}" height="${lh - 26}" rx="8" fill="none" stroke="${claro ? INK : '#fff'}" stroke-width="3" opacity=".55"/>`;
    const g = svg.querySelectorAll('.bub:not(.nocturno)')[i].cloneNode(true);
    const caja = g.firstElementChild.getAttribute('d').match(/^M([\d.]+) ([\d.]+)h([\d.]+)/).slice(1).map(Number);
    g.removeAttribute('style');
    g.setAttribute('transform', `translate(888 ${ly + lh + 34}) scale(1.42) translate(${-(caja[0] - 14)} ${-caja[1]})`);
    f.appendChild(g);
    return { color, texto: claro ? INK : '#ffffff', y0: ly + 22, y1: ly + lh - 22, cx: W / 2, w: lw - 74 };
  }, { giro, i, C, INK, W });
  const png = await page.screenshot();
  const px = await pixeles(png);
  // Paleta: los 240 colores más usados + 16 tonos del fondo del letrero a la letra
  const cuenta = new Map();
  for (let p = 0; p < px.length; p += 4) { const c = (px[p] << 16) | (px[p + 1] << 8) | px[p + 2]; cuenta.set(c, (cuenta.get(c) || 0) + 1); }
  const pal = [...cuenta].sort((a, b) => b[1] - a[1]).slice(0, BASE).map(([c]) => [c >> 16, (c >> 8) & 255, c & 255]);
  while (pal.length < BASE) pal.push([0, 0, 0]);
  const [de, a] = [rgb(marco.color), rgb(marco.texto)];
  for (let t = 0; t < TONOS; t++) pal.push(de.map((v, k) => Math.round(v + (a[k] - v) * (t / (TONOS - 1)))));
  const cerca = new Map();
  const indice = (c) => {
    if (cerca.has(c)) return cerca.get(c);
    const r = c >> 16, g = (c >> 8) & 255, b = c & 255;
    let m = 1e9, k = 0;
    for (let j = 0; j < BASE; j++) { const q = pal[j], d = (q[0] - r) ** 2 * 2 + (q[1] - g) ** 2 * 4 + (q[2] - b) ** 2 * 3; if (d < m) { m = d; k = j; } }
    cerca.set(c, k);
    return k;
  };
  const filas = Buffer.alloc((W + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 4; filas[y * (W + 1) + 1 + x] = indice((px[p] << 16) | (px[p + 1] << 8) | px[p + 2]); }
  // El hueco del nombre va liso, con el primer tono
  const { y0, y1, cx, w } = marco;
  for (let y = y0; y < y1; y++) filas.fill(BASE, y * (W + 1) + 1 + cx - w / 2 - 8, y * (W + 1) + 1 + cx + w / 2 + 8);
  const arriba = filas.subarray(0, y0 * (W + 1)), franja = filas.subarray(y0 * (W + 1), y1 * (W + 1)), abajo = filas.subarray(y1 * (W + 1));
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr.set([8, 3, 0, 0, 0], 8);
  const top = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('PLTE', Buffer.from(pal.flat())), chunk('IDAT', zlib.deflateSync(arriba, { level: 9, finishFlush: zlib.constants.Z_FULL_FLUSH }))]);
  const bot = Buffer.from(chunk('IDAT', zlib.deflateRawSync(abajo, { level: 9 })));
  const bin = empaca({ y0, y1, cx, w, ancho: W, base: BASE, adlerTop: adler32(arriba), adlerBot: adler32(abajo), largoBot: abajo.length }, top, zlib.deflateRawSync(franja, { level: 9 }), bot);
  fs.writeFileSync(path.join(OUT, `${giro}.bin`), bin);
  console.log(`✓ ${giro}.bin ${Math.round(bin.length / 1024)} KB, franja ${y1 - y0}px, ${cuenta.size} colores`);
}

// Letras: cada una recortada, 16 niveles de suavizado (4 bits por punto)
const med = await page.evaluate((L) => {
  const c = new OffscreenCanvas(10, 10).getContext('2d'); c.font = '800 1000px Gabarito';
  const adv = {}, kern = {}; const l = [...L, ' '];
  l.forEach((ch) => { adv[ch] = Math.round(c.measureText(ch).width); });
  l.forEach((a) => l.forEach((b) => { const k = Math.round(c.measureText(a + b).width - c.measureText(a).width - c.measureText(b).width); if (Math.abs(k) >= 15) kern[a + b] = k; }));
  return { adv, kern };
}, LETRAS);
fs.writeFileSync(path.join(ROOT, 'worker/letras.js'), `// Generado por scripts/og-calle.mjs: anchos de Gabarito 800 en milésimas. No editar a mano.\nexport const TAMANOS = ${JSON.stringify(TAMANOS)};\nexport const ANCHO = ${JSON.stringify(med.adv)};\nexport const JUNTAS = ${JSON.stringify(med.kern)};\n`);
for (const px of TAMANOS) {
  const { g, datos } = await page.evaluate(({ L, px }) => {
    const w = px * 2, h = Math.round(px * 1.7), ox = Math.round(px * 0.4), oy = Math.round(px * 1.2);
    const c = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
    c.font = `800 ${px}px Gabarito`; c.fillStyle = '#fff';
    const g = {}, datos = [];
    for (const ch of L) {
      c.clearRect(0, 0, w, h); c.fillText(ch, ox, oy);
      const d = c.getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const gw = x1 - x0 + 1, gh = y1 - y0 + 1; g[ch] = [datos.length, gw, gh, x0 - ox, y0 - oy];
      const n = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) n.push(Math.round(d[(y * w + x) * 4 + 3] / 17));
      for (let i = 0; i < n.length; i += 2) datos.push((n[i] << 4) | (n[i + 1] || 0));
    }
    return { g, datos };
  }, { L: [...LETRAS], px });
  const bin = empaca({ g }, Buffer.from(datos));
  fs.writeFileSync(path.join(OUT, `letra-${px}.bin`), bin);
  console.log(`✓ letra-${px}.bin ${Math.round(bin.length / 1024)} KB`);
}
await page.context().browser().close();
