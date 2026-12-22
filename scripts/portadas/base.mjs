/**
 * Portadas alternas /calle y /agenda: mismos precios y preguntas que index.html,
 * con otro diseño. Las genera scripts/generar-paginas-giro.mjs; no editar calle.html ni agenda.html a mano.
 */
import fs from 'node:fs';
import path from 'node:path';
import calle from './calle.mjs';
import agenda from './agenda.mjs';

const n = (x) => x.toLocaleString('es-MX');
const wa = (t, d) => 'https://wa.me/524431433732?text=' + encodeURIComponent(`${t}\n\n[Desde: ${d}]`);

const steps=[['Platicamos 15 minutos','Me cuentas qué te está quitando tiempo o clientes, te muestro el sistema en vivo y vemos juntos si te conviene. Gratis y sin compromiso.'],['Lo adapto a tu negocio','Pongo tu logotipo, colores, servicios, precios y horarios, y lo conecto a tu propio dominio .com o .mx.'],['Te lo entrego funcionando','Lo dejo listo en celular y computadora, capacito a tu equipo y me quedo a un WhatsApp de distancia.']];
const guar=[['Todo por escrito','Antes de empezar recibes una propuesta en PDF con funciones, fecha de entrega y precio fijo.'],['Lo demás lo pagas cuando lo ves funcionando','Arrancas con la mitad del costo inicial. La otra mitad y la primera mensualidad se cobran hasta que tu sistema ya está operando con tu marca.'],['Me tienes a mí','Te atiendo yo, Andrés Montoya, de principio a fin: sin vendedores ni intermediarios.']];
// Problemas de todos los días y lo que ya hace un sistema para cada uno (ver PLATFORMS en app.js)
const SUENA = [
  ['Contestas en la noche y ya se fue con otro', 'El asistente responde al momento, también notas de voz, y aparta la cita.'],
  ['Le guardaste el lugar y nunca llegó', 'Recordatorios antes de la cita y anticipos con tarjeta.'],
  ['Se te encimaron dos citas', 'En cuanto alguien toma una hora, nadie más puede apartarla.'],
  ['Te piden precio y para cuando lo mandas ya no contestan', 'Tu cliente cotiza en tu página y se lleva su PDF en ese momento.'],
  ['La aplicación de comida se queda con parte de tu venta', 'Tu propio menú, con pedidos directo a tu WhatsApp y sin comisión por pedido.'],
  ['Todo el día te preguntan dónde va su carga', 'Un enlace donde tu cliente ve su embarque sin llamarte.']
];
const note='<strong>Todos incluyen</strong> servidor, base de datos, respaldos, dominio .com, capacitación y soporte cada mes (horas adicionales a $500 + IVA). Precios en MXN + IVA, con factura. Plazo mínimo de 6 meses. <strong>Si pagas el año por adelantado, pagas 10 meses y recibes 12.</strong>';
const base=`:root{color-scheme:light}*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth;scroll-padding-top:84px}
body{margin:0;overflow-x:clip;-webkit-font-smoothing:antialiased}h1,h2,h3,p,ul,ol,figure{margin:0;padding:0}ul,ol{list-style:none}img{display:block;width:100%;height:auto}
h1,h2,h3{text-wrap:balance;line-height:1.08}p{text-wrap:pretty}a{color:inherit}
.w{max-width:1240px;margin-inline:auto}.band{padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:16px;align-items:center;min-height:56px}summary::-webkit-details-marker{display:none}
summary::after{content:"";flex:none;width:11px;height:11px;border:solid currentColor;border-width:0 2.5px 2.5px 0;transform:rotate(45deg) translate(-3px,-3px);transition:transform .2s}details[open] summary::after{transform:rotate(225deg) translate(-3px,-3px)}
.faq{display:grid;grid-template-columns:1fr 1fr;align-items:start}.faq-compare{width:100%;border-collapse:collapse;font-size:15px;margin-top:14px;line-height:1.4}.faq-compare th,.faq-compare td{text-align:left;padding:10px 12px 10px 0;vertical-align:top;border-top:1px solid var(--line)}.faq-compare td:first-child{font-weight:700}
@media(max-width:1000px){.faq{grid-template-columns:1fr}}
@media(max-width:600px){.faq-compare thead{display:none}.faq-compare tr{display:block;border-top:1px solid var(--line);padding:10px 0}.faq-compare td{display:block;border:0;padding:3px 0}.faq-compare td[data-label]::before{content:attr(data-label) ": ";font-weight:700}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}html{scroll-behavior:auto}}`;

// Mismo cotizador (cotizador.js) en las dos portadas; cada una le da su estilo.
const quoter = `<details class="cot" id="cotizador-holo"><summary>Llévate tu cotización en PDF</summary><div class="cot-in"><div>
<label for="holoSelectPlatform">1. ¿Qué sistema te interesa?</label><select id="holoSelectPlatform"></select>
<label for="holoClientName">2. Nombre de tu negocio</label><input type="text" id="holoClientName" placeholder="Ej. Clínica Dental Santa María" />
<ul id="holoQuoteChecklist"><li><strong>Entrega estimada:</strong> <span id="holoQuoteTime"></span></li><li><strong>Personalizado:</strong> Tu logotipo, colores y dominio .com</li><li id="holoQuoteHostingNote"></li><li><strong>Te atiendo yo:</strong> Andrés Montoya, directo por WhatsApp</li></ul></div>
<div class="cot-res"><h3 id="holoQuoteTitle"></h3><a id="holoQuoteDomain" href="#" target="_blank" rel="noopener"></a><p id="holoQuoteModeLabel"></p><p id="holoQuotePrice" class="num"></p><p id="holoQuoteSub"></p>
<button type="button" id="holoWaBtn" class="btn p">Mandar por WhatsApp</button><button type="button" id="holoPdfBtn" class="btn s">Descargar propuesta en PDF</button><a id="holoMailBtn" href="mailto:andresmh99@gmail.com">Prefiero que me escriban por correo</a></div></div></details>`;

const SCRIPTS = '<script src="app.js?v=14"></script>\n<script src="cotizador.js?v=2"></script>\n';

// Lo que se ve en la pestaña y al compartir el enlace; el título es el mismo de la imagen og-*.jpg
const META = {
  calle: ({ min }) => ({ titulo: 'Mientras atiendes a un cliente, otro se te va', desc: `Un sistema con tu marca que recibe citas, pedidos y cotizaciones mientras tú trabajas. Ya lo usan Nail Room, Fénix, Britania e InLog. Desde $${min}/mes + IVA más costo inicial. Platiquemos 15 minutos, gratis.` }),
  agenda: ({ agenda, bot }) => ({ titulo: 'Tú atiende. Las citas se apuntan solas', desc: `Una agenda con tu marca que ofrece solo tus horarios libres. Desde $${agenda}/mes + IVA más costo inicial; con asistente que contesta WhatsApp, $${bot}. Platiquemos 15 minutos, gratis.` })
};

export function generarPortadas({ ROOT, PLATFORMS, TIER_INFO, TIER_SHORT_NAMES }) {
  const groups = new Map();
  PLATFORMS.forEach((p) => groups.set(p.monthlyFee, [...(groups.get(p.monthlyFee) || []), p]));
  const tiers = [...groups.entries()].sort((a, b) => a[0] - b[0]).map(([m, l], i) => ({
    ...TIER_INFO[i], m: n(m), s: n(l[0].setupFee), id: l[0].id,
    ex: l.map((p) => TIER_SHORT_NAMES[p.id] || p.name.split('·')[0].trim())
  }));

  // Las preguntas salen de index.html para que nunca digan algo distinto
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const faq = [...idx.slice(idx.indexOf('id="preguntas"')).matchAll(/<details class="faq-row"[\s\S]*?<\/details>/g)].map((m) =>
    m[0].replace(/ open>/, '>').replace(/\s*<span class="faq-plus">\+<\/span>/, '').replace(' class="faq-row"', '')
  );
  if (!faq.length) throw new Error('No encontré las preguntas frecuentes en index.html');
  const half = Math.ceil(faq.length / 2);
  const FAQ = `<div class="faq"><div>${faq.slice(0, half).join('')}</div><div>${faq.slice(half).join('')}</div></div>`;
  const icon = idx.match(/<link rel="icon"[^>]*>/)[0];

  for (const [id, render] of [['calle', calle], ['agenda', agenda]]) {
    const DEMO = wa('Hola Andrés, vi AM Kortex y quiero agendar una demo de 15 minutos.', `portada · diseño ${id}`);
    const WANT = wa('Hola Andrés, vi la demo de WhatsApp y quiero algo así para mi negocio.', `demo de WhatsApp · diseño ${id}`);
    const q = `?estilo=${id}`;
    const L = { citas: `/sistemas-de-citas-y-agendas${q}`, com: `/sistemas-para-comercios-clubes-y-escuelas${q}`, emp: `/sistemas-para-empresas-y-logistica${q}`, r3d: `/renders-y-recorridos-360${q}`, cual: `/cual-me-conviene${q}`, priv: `/aviso-de-privacidad${q}` };
    const nav = '<nav aria-label="Menú principal"><a href="#sistemas-reales">Sistemas</a><a href="#precios">Precios</a><a href="#como-trabajamos">Cómo trabajo</a><a href="#preguntas">Preguntas</a></nav>';
    const foot = `<footer class="band"><div class="w foot"><p><strong>AM Kortex</strong>, sistemas web y automatización por Andrés Montoya Hernández<br>Morelia, Michoacán. Atención remota en todo México. Precios en MXN + IVA, con factura.</p><p><a href="${DEMO}">WhatsApp 443 143 3732</a><a href="mailto:andresmh99@gmail.com">andresmh99@gmail.com</a><a href="${L.citas}">Citas y agendas</a><a href="${L.com}">Comercios y clubes</a><a href="${L.emp}">Empresas y logística</a><a href="${L.r3d}">Renders y recorridos 360°</a><a href="${L.priv}">Aviso de privacidad</a></p></div></footer>`;
    const { fonts, css, body, scripts = '' } = render({ tiers, FAQ, DEMO, WANT, L, steps, guar, note, nav, foot, quoter, SUENA, P: PLATFORMS, wa });
    const { titulo, desc } = META[id]({ min: tiers[0].m, agenda: tiers[1].m, bot: tiers[2].m });
    fs.writeFileSync(path.join(ROOT, `${id}.html`), `<!DOCTYPE html>
<!-- Generado por scripts/generar-paginas-giro.mjs (plantilla: scripts/portadas/${id}.mjs). No editar a mano. -->
<html lang="es" data-portada="${id}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>AM Kortex | ${titulo}</title>
<meta name="description" content="${desc}" />
<!-- Portada alterna para compartir por enlace: Google solo muestra la principal -->
<meta name="robots" content="noindex, follow" />
<meta name="theme-color" content="#ffffff" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="es_MX" />
<meta property="og:site_name" content="AM Kortex" />
<meta property="og:url" content="https://amkortex.com/${id}" />
<meta property="og:title" content="${titulo} | AM Kortex" />
<meta property="og:description" content="${desc}" />
<meta property="og:image" content="https://amkortex.com/assets/og-${id}.jpg?v=3" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
${icon}
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?${fonts}&display=swap" rel="stylesheet" />
<script src="estilo.js?v=2"></script>
<script src="analytics.js?v=1" defer></script>
<style>
${base}
${css}
</style>
</head>
<body data-executive-mode="true">
${body}
${SCRIPTS}${scripts}</body>
</html>
`);
    console.log(`✓ ${id}.html`);
  }
}
