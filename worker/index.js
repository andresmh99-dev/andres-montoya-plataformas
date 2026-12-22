/**
 * Solo atiende dos direcciones (ver "run_worker_first" en wrangler.jsonc); todo lo demás del sitio
 * se sigue sirviendo directo como archivos:
 *   /calle?negocio=Estética+Lupita   la misma página, con el nombre en el título y en la vista previa
 *   /og/calle.png?negocio=...        la imagen de esa vista previa, con el nombre en el letrero
 * Si algo falla, responde la página o la imagen de siempre.
 */
import '../giros.js';
import { dibuja, limpia } from './imagen.js';

const { nombre: recorta, giro: elige } = globalThis.AMKGiros;

const pedido = (url) => {
  const nombre = recorta(url.searchParams.get('negocio'));
  return { nombre, giro: elige(nombre, url.searchParams.get('giro')) };
};

async function imagen(url, env) {
  const { nombre, giro } = pedido(url);
  try {
    const png = nombre && (await dibuja(nombre, giro, (r) => env.ASSETS.fetch(new URL(r, url))));
    if (png) return new Response(png, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800', 'X-Robots-Tag': 'noindex' } });
  } catch (e) {
    console.error('og/calle.png', e);
  }
  return env.ASSETS.fetch(new URL('/assets/og-calle.jpg', url));
}

async function pagina(request, url, env) {
  const { nombre, giro } = pedido(url);
  const r = await env.ASSETS.fetch(request);
  if (!nombre || r.status !== 200 || request.method !== 'GET') return r;
  const q = new URLSearchParams({ negocio: nombre, giro });
  const titulo = `${nombre} ya cerró. Sus clientes siguen escribiendo.`;
  const pon = (valor) => ({ element(el) { el.setAttribute('content', valor); } });
  const x = new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(`${nombre} | AM Kortex`); } })
    .on('meta[property="og:title"]', pon(titulo))
    .on('meta[property="og:description"]', pon('Mira cómo se atenderían solos esos mensajes. Toca para ver la calle.'))
    .on('meta[property="og:url"]', pon(`${url.origin}/calle?${q}`));
  if (limpia(nombre)) x.on('meta[property="og:image"]', pon(`${url.origin}/og/calle.png?${q}&v=1`));
  return x.transform(r);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/og/calle.png') return imagen(url, env);
    if (url.pathname === '/calle') return pagina(request, url, env);
    return env.ASSETS.fetch(request);
  }
};
