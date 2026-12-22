// Pega el nombre del negocio en el letrero y cierra el PNG (1200 x 630).
// Las piezas las prepara scripts/og-calle.mjs; aquí solo se copian puntos, por eso tarda muy poco.
import { TAMANOS, ANCHO, JUNTAS } from './letras.js';
import { chunk, adler32, juntaAdler, comprime } from './png.js';
import '../giros.js';

const { dosRenglones } = globalThis.AMKGiros;

const mide = (s, px) => {
  let w = 0;
  for (let i = 0; i < s.length; i++) w += ANCHO[s[i]] + (i ? JUNTAS[s[i - 1] + s[i]] || 0 : 0);
  return (w * px) / 1000;
};
// Solo las letras que sabemos dibujar; lo demás (emojis, otros alfabetos) se quita
export const limpia = (s) => [...s].filter((c) => c in ANCHO).join('').replace(/\s+/g, ' ').trim();

export function acomoda(txt, ancho) {
  const uno = TAMANOS.find((px) => px >= 64 && mide(txt, px) <= ancho);
  if (uno) return { px: uno, renglones: [txt] };
  const dos = dosRenglones(txt), chico = TAMANOS[TAMANOS.length - 1];
  const px = TAMANOS.find((t) => t <= (dos.length > 1 ? 64 : 100) && dos.every((r) => mide(r, t) <= ancho));
  if (px) return { px, renglones: dos };
  return { px: chico, renglones: dos.map((r) => { while (mide(r, chico) > ancho) r = r.slice(0, -2).trimEnd() + '…'; return r; }) };
}

function abre(buf) {
  const j = new DataView(buf).getUint32(0, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, j)));
  let p = 4 + j;
  return { ...meta, partes: meta.partes.map((n) => new Uint8Array(buf, (p += n) - n, n)) };
}

/** trae(ruta) devuelve un Response con la pieza pedida. */
export async function dibuja(nombre, giro, trae) {
  const txt = limpia(nombre);
  if (!txt) return null;
  const pieza = async (r) => {
    const x = await trae(`/assets/og/${r}.bin`);
    if (!x.ok) throw new Error(`Falta la pieza ${r}: ${x.status}`);
    return abre(await x.arrayBuffer());
  };
  // El ancho del letrero es el mismo en los nueve locales
  const { px, renglones } = acomoda(txt, 686);
  const [e, l] = await Promise.all([pieza(giro), pieza(`letra-${px}`)]);
  const [top, medio, bot] = e.partes, fila = e.ancho + 1, alto = e.y1 - e.y0;
  const f = new Uint8Array(await new Response(new Blob([medio]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());

  const paso = px * 1.02, base0 = alto / 2 + px * 0.355 - ((renglones.length - 1) * paso) / 2;
  renglones.forEach((r, k) => {
    let x = e.cx - mide(r, px) / 2;
    const base = Math.round(base0 + k * paso);
    for (let i = 0; i < r.length; i++) {
      if (i) x += ((JUNTAS[r[i - 1] + r[i]] || 0) * px) / 1000;
      const g = l.g[r[i]];
      if (g) {
        const [de, w, h, dx, dy] = g, x0 = Math.round(x) + dx;
        for (let y = 0, n = 0; y < h; y++) {
          const fy = base + dy + y;
          for (let c = 0; c < w; c++, n++) {
            const b = l.partes[0][de + (n >> 1)], t = n & 1 ? b & 15 : b >> 4;
            if (t && fy >= 0 && fy < alto) { const q = fy * fila + 1 + x0 + c; if (f[q] < e.base + t) f[q] = e.base + t; }
          }
        }
      }
      x += (ANCHO[r[i]] * px) / 1000;
    }
  });

  let suma = juntaAdler(juntaAdler(e.adlerTop, adler32(f), f.length), e.adlerBot, e.largoBot);
  const cola = new Uint8Array(4);
  new DataView(cola.buffer).setUint32(0, suma);
  const partes = [top, chunk('IDAT', comprime(f, fila)), bot, chunk('IDAT', cola), chunk('IEND', new Uint8Array(0))];
  const png = new Uint8Array(partes.reduce((n, p) => n + p.length, 0));
  let p = 0;
  partes.forEach((x) => { png.set(x, p); p += x.length; });
  return png;
}
