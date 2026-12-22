// Lo mínimo de PNG para cerrar una imagen a medias sin librerías. Lo usan imagen.js y scripts/og-calle.mjs.
const TABLA = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });

export function chunk(tipo, datos) {
  const o = new Uint8Array(datos.length + 12), v = new DataView(o.buffer);
  v.setUint32(0, datos.length);
  for (let i = 0; i < 4; i++) o[4 + i] = tipo.charCodeAt(i);
  o.set(datos, 8);
  let c = 0xffffffff;
  for (let i = 4; i < o.length - 4; i++) c = TABLA[(c ^ o[i]) & 255] ^ (c >>> 8);
  v.setUint32(o.length - 4, (c ^ 0xffffffff) >>> 0);
  return o;
}

export function adler32(d) {
  let a = 1, b = 0;
  for (let i = 0; i < d.length;) {
    const fin = Math.min(i + 3800, d.length);
    for (; i < fin; i++) { a += d[i]; b += a; }
    a %= 65521; b %= 65521;
  }
  return b * 65536 + a;
}

// Suma de control de dos tramos pegados, sin volver a leerlos (largo2 = bytes del segundo)
export function juntaAdler(x, y, largo2) {
  const M = 65521, a1 = x % 65536, b1 = Math.floor(x / 65536), a2 = y % 65536, b2 = Math.floor(y / 65536);
  const a = (a1 + a2 - 1 + M) % M;
  const b = (b1 + b2 + ((largo2 % M) * ((a1 - 1 + M) % M)) % M) % M;
  return b * 65536 + a;
}

// Compresión sencilla (Huffman fijo): repite el punto anterior o copia del renglón de arriba.
// Deja el bloque abierto y alineado a byte para poder pegarle otro tramo después.
export function comprime(d, ancho) {
  const o = new Uint8Array(d.length + (d.length >> 2) + 64);
  let p = 0, bits = 0, n = 0;
  const pon = (v, l) => { bits |= v << n; n += l; while (n >= 8) { o[p++] = bits & 255; bits >>>= 8; n -= 8; } };
  const rev = (v, l) => { let r = 0; while (l--) { r = (r << 1) | (v & 1); v >>= 1; } return r; };
  const LIT = [], LEN = [];
  for (let i = 0; i < 288; i++) LIT[i] = i < 144 ? [rev(48 + i, 8), 8] : i < 256 ? [rev(400 + i - 144, 9), 9] : i < 280 ? [rev(i - 256, 7), 7] : [rev(192 + i - 280, 8), 8];
  const B = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const E = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  for (let l = 3, k = 0; l < 259; l++) { while (k < 28 && l >= B[k + 1]) k++; LEN[l] = [k, l - B[k], E[k]]; }
  // Distancias: 1 = código 0; el renglón de arriba (ancho) se calcula una vez
  let dk = 0, db = 1;
  for (let k = 0, base = 1; k < 30; k++) { const e = k < 4 ? 0 : (k >> 1) - 1; if (ancho >= base && ancho < base + (1 << e)) { dk = k; db = base; } base += 1 << e; }
  const de = dk < 4 ? 0 : (dk >> 1) - 1;
  pon(0, 1); pon(1, 2);
  for (let i = 0; i < d.length;) {
    let l1 = 0, l2 = 0;
    const tope = Math.min(258, d.length - i);
    if (i >= ancho) while (l2 < tope && d[i + l2] === d[i + l2 - ancho]) l2++;
    if (l2 < tope && i) while (l1 < tope && d[i + l1] === d[i - 1]) l1++;
    const l = Math.max(l1, l2);
    if (l < 3) { const c = LIT[d[i++]]; pon(c[0], c[1]); continue; }
    const [k, ex, eb] = LEN[l], c = LIT[257 + k];
    pon(c[0], c[1]); if (eb) pon(ex, eb);
    if (l1 >= l2) pon(0, 5); else { pon(rev(dk, 5), 5); if (de) pon(ancho - db, de); }
    i += l;
  }
  pon(LIT[256][0], 7);
  pon(0, 3); if (n) pon(0, 8 - n);
  o.set([0, 0, 255, 255], p);
  return o.subarray(0, p + 4);
}
