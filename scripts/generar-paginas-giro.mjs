#!/usr/bin/env node
/*
 * Genera las páginas por giro (HTML estático, bueno para Google) a partir de los
 * mismos datos del catálogo: PLATFORMS en app.js, capturas de visual-fx.js y la
 * agrupación GROUP_MAP / TIER_INFO de app.js. También genera cual-me-conviene.html
 * (cuestionario y calculadora).
 *
 * Uso (desde la raíz del repo):  node scripts/generar-paginas-giro.mjs
 * Vuelve a correrlo cada vez que cambien precios, textos o sistemas del catálogo.
 */
import { generarPortadas } from './portadas/base.mjs';
import { R3D, TOUR, r3dMain, r3dTeaser, tourMain } from './recorridos.mjs';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://amkortex.com/';
const WA = '524431433732';
const EMAIL = 'andresmh99@gmail.com'; // cambiar a contacto@amkortex.com cuando exista el buzón

// ---------------------------------------------------------------- datos del catálogo
function loadPlatforms() {
  const listeners = [];
  const doc = {
    addEventListener: (ev, fn) => { if (ev === 'DOMContentLoaded') listeners.push(fn); },
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    body: { dataset: { executiveMode: 'true' } },
    documentElement: { setAttribute() {} }
  };
  const win = { matchMedia: () => ({ matches: true }), addEventListener() {} };
  win.window = win;
  const ctx = vm.createContext({ window: win, document: doc, console, localStorage: { getItem: () => null, setItem() {} } });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8') + '\n;window.PLATFORMS = PLATFORMS;', ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'visual-fx.js'), 'utf8'), ctx);
  listeners.forEach((fn) => fn());
  return ctx.window;
}

function loadFromIndex() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const faq = html.match(/<!-- FAQ-OBJECIONES:INICIO[^>]*-->([\s\S]*?)<!-- FAQ-OBJECIONES:FIN -->/);
  if (!faq) throw new Error('No encontré el bloque FAQ-OBJECIONES en index.html');
  return { FAQ_HTML: faq[1].trim() };
}

// ---------------------------------------------------------------- páginas
const GIROS = [
  {
    group: 'citas',
    file: 'sistemas-de-citas-y-agendas.html',
    label: 'Citas y agendas',
    title: 'Sistema de citas y agenda con WhatsApp para spas y consultorios | AM Kortex',
    description:
      'Agenda en línea con WhatsApp para spas, salones de belleza, psicólogos, médicos y torres de consultorios. Sistemas ya operando en Morelia y Querétaro, con tu marca en 1 a 3 semanas. Desde $1,190/mes + IVA.',
    h1: 'Agenda en línea y citas por WhatsApp para tu spa o consultorio',
    lede:
      'Tus clientes o pacientes reservan solos, el sistema evita citas encimadas y manda recordatorios por WhatsApp. Son sistemas que ya operan con negocios reales; yo los adapto con tu marca, horarios y precios.',
    wa: 'Hola Andrés, vi la página de sistemas de citas y agendas de AM Kortex y quiero agendar una demo de 15 minutos.'
  },
  {
    group: 'comercios',
    file: 'sistemas-para-comercios-clubes-y-escuelas.html',
    label: 'Comercios y clubes',
    title: 'Menú digital para restaurantes y sistema para clubes deportivos | AM Kortex',
    description:
      'Menú digital con pedidos directos a WhatsApp sin comisiones y sistema de torneos y ranking para clubes deportivos. Con tu marca en 5 días a 3 semanas, desde $790/mes + IVA.',
    h1: 'Menú digital y torneos con tu marca',
    lede:
      'Pedidos directos a tu WhatsApp sin pagar comisión a las apps y tablas de torneos que se calculan solas. Sistemas probados, listos para personalizar.',
    wa: 'Hola Andrés, vi la página de sistemas para comercios y clubes de AM Kortex y quiero agendar una demo de 15 minutos.'
  },
  {
    group: 'empresas',
    file: 'sistemas-para-empresas-y-logistica.html',
    label: 'Empresas y logística',
    title: 'Sistema de logística, cotizador en línea y páginas B2B | AM Kortex',
    description:
      'Control de embarques con rastreo en vivo, cotizador automático con tu margen y páginas comerciales que cotizan solas. Sistemas operando en Morelia y Laredo, con tu marca en 5 días a 5 semanas.',
    h1: 'Control de embarques, cotizador automático y página comercial para tu empresa',
    lede:
      'Deja el Excel para seguir entregas, cotizar y cobrar. Rastreo en vivo para tus clientes, cotizaciones en segundos con tu margen y una página que convierte visitas en prospectos.',
    wa: 'Hola Andrés, vi la página de sistemas para empresas y logística de AM Kortex y quiero agendar una demo de 15 minutos.'
  }
];

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const fmt = (n) => Number(n).toLocaleString('es-MX');
// Cada botón agrega "[Desde: ...]" al mensaje para saber qué parte del sitio trajo el contacto.
const waLink = (text, src) => `https://wa.me/${WA}?text=${encodeURIComponent(src ? `${text}\n\n[Desde: ${src}]` : text)}`;
const shortName = (p, names) => names[p.id] || p.name.split('·')[0].trim();

const WA_ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';

function systemCard(p) {
  const live = p.liveUrl || p.livePreviewUrl;
  const host = (p.displayDomain || '').replace(/^Demo · /, '');
  return `
        <article class="giro-system" id="${esc(p.id)}">
          <a class="giro-shot" href="${esc(live)}" target="_blank" rel="noopener" aria-label="Abrir ${esc(p.name)} en una pestaña nueva">
            <img src="${esc(p.screenshot)}" width="1600" height="1000" loading="lazy" alt="Pantalla real de ${esc(p.name)}" />
            <span class="giro-shot-cap"><span>${p.inDevelopment ? 'Demo en desarrollo' : 'Ver sitio en vivo'}</span><span class="domain-mono">${esc(host)} ↗</span></span>
          </a>
          <div>
            <div class="giro-meta">
              <span>${esc(p.sectorLabel)}</span>
              <span class="giro-status ${p.inDevelopment ? 'is-dev' : ''}">${esc(p.statusLabel)}</span>
            </div>
            <h3>${esc(p.name)}</h3>
            <p class="giro-problem"><strong>Problema:</strong> ${esc(p.problemSolved)}</p>
            <p class="giro-pitch">${esc(p.shortPitch || p.tagline)}</p>
            <ul class="giro-features">
              ${(p.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('\n              ')}
            </ul>
            <p class="giro-ideal"><strong>Ideal para:</strong> ${esc(p.idealFor)}</p>
            <div class="sys-price-bar">
              <div>
                <span class="price-inline-sub">Mensualidad</span>
                <strong class="price-inline-val" style="color:var(--color-ink-emerald);">$${fmt(p.monthlyFee)}/mes</strong>
                <span class="price-inline-sub">+ IVA · todo incluido</span>
              </div>
              <div>
                <span class="price-inline-sub">Costo inicial</span>
                <strong class="price-inline-val">$${fmt(p.setupFee)}</strong>
                <span class="price-inline-sub">+ IVA · entrega en ${esc(p.timeEstimate)}</span>
              </div>
            </div>
            <div class="sys-actions">
              <a class="btn btn-secondary" style="flex:1;" href="${esc(live)}" target="_blank" rel="noopener">${p.inDevelopment ? 'Ver demo' : 'Ver en vivo'} ↗</a>
              <a class="btn btn-primary" style="flex:1;" href="./?sistema=${esc(p.id)}#cotizador-holo">Cotizar este sistema</a>
            </div>
          </div>
        </article>`;
}

function tierCards(list, allPlatforms, TIER_INFO, names) {
  const prices = [...new Set(allPlatforms.map((p) => p.monthlyFee))].sort((a, b) => a - b);
  const byTier = new Map();
  list.forEach((p) => {
    const i = prices.indexOf(p.monthlyFee);
    if (!byTier.has(i)) byTier.set(i, []);
    byTier.get(i).push(p);
  });
  return [...byTier.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([i, ps]) => {
      const p0 = ps[0];
      const info = TIER_INFO[i] || { name: shortName(p0, names), fit: '' };
      return `
          <article class="tier-card">
            <div>
              <h3 class="tier-name">${esc(info.name)}</h3>
              <p class="tier-fit">${esc(info.fit)}</p>
            </div>
            <div class="tier-price">
              <span class="tier-price-main">$${fmt(p0.monthlyFee)}<small> /mes</small></span>
              <span class="tier-price-sub">+ IVA</span>
            </div>
            <div class="tier-alt">
              Costo inicial: <strong>$${fmt(p0.setupFee)}</strong> + IVA
              <span>Mitad al arrancar, mitad cuando ya funciona</span>
              <span>Hasta ${esc(info.soporte)} de soporte al mes</span>
            </div>
            <ul class="tier-systems" aria-label="Sistemas con este precio en este giro">
              ${ps.map((p) => `<li><a href="#${esc(p.id)}" class="tier-system-link">${esc(shortName(p, names))}</a></li>`).join('\n              ')}
            </ul>
            <a class="btn btn-secondary" href="./?sistema=${esc(p0.id)}#cotizador-holo">Cotizar en PDF</a>
          </article>`;
    })
    .join('');
}

function page(g, list, all, idx) {
  const { TIER_INFO, TIER_SHORT_NAMES } = idx;
  // Cloudflare sirve las páginas sin ".html": esa es la dirección oficial para Google
  const cleanHref = (file) => '/' + file.replace(/\.html$/, '');
  const url = SITE + g.file.replace(/\.html$/, '');
  const others = GIROS.filter((o) => o.file !== g.file);
  const pains = [...new Set(list.map((p) => p.problemSolved).filter(Boolean))];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'AM Kortex', item: SITE },
      { '@type': 'ListItem', position: 2, name: g.label, item: url }
    ]
  };
  return `<!DOCTYPE html>
<!-- Generado por scripts/generar-paginas-giro.mjs a partir de app.js e index.html. No editar a mano: cambia los datos y vuelve a correr el script. -->
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <!-- Sitio anterior en GitHub Pages: manda cada visita a la misma página en amkortex.com -->
  <script>
    if (location.hostname === 'andresmh99-dev.github.io') {
      location.replace('https://amkortex.com' + location.pathname.replace(/^\\/andres-montoya-plataformas/, '') + location.search + location.hash);
    }
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
  <title>${esc(g.title)}</title>
  <meta name="description" content="${esc(g.description)}" />
  <meta name="robots" content="index, follow" />
  <meta name="theme-color" content="#080d16" />
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="es_MX" />
  <meta property="og:site_name" content="AM Kortex" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${esc(g.title)}" />
  <meta property="og:description" content="${esc(g.description)}" />
  <meta property="og:image" content="${SITE}assets/og-image.jpg?v=4" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${SITE}assets/og-image.jpg?v=4" />
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230d1522'/%3E%3Crect x='2' y='2' width='60' height='60' rx='12' fill='none' stroke='%2310b981' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%23edf3f8' font-family='sans-serif' font-weight='800' font-size='25'%3EAM%3C/text%3E%3C/svg%3E" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="site.css?v=12" />
  <link rel="stylesheet" href="estilos.css?v=1" />
  <script src="estilo.js?v=3"></script>
  <script src="analytics.js?v=1" defer></script>
</head>
<body>
  <header class="b2b-nav">
    <div class="container b2b-nav-inner">
      <a href="./" class="brand-lockup" aria-label="AM Kortex, ir al inicio">
        <span class="brand-square">AM</span>
        <span>
          <span class="brand-name">AM Kortex</span>
          <span class="brand-role">por Andrés Montoya Hernández</span>
        </span>
      </a>
      <nav class="b2b-nav-links" aria-label="Menú principal">
        <a href="#sistemas" class="b2b-nav-link">Sistemas</a>
        <a href="#precios" class="b2b-nav-link">Precios</a>
        <a href="./#como-trabajamos" class="b2b-nav-link">Cómo trabajo</a>
        <a href="#preguntas" class="b2b-nav-link">Preguntas</a>
      </nav>
      <a href="${esc(waLink(g.wa, `página ${g.label.toLowerCase()} · menú`))}" target="_blank" rel="noopener" class="btn btn-primary nav-cta">
        ${WA_ICON} <span>Agendar demo</span>
      </a>
    </div>
  </header>

  <main>
    <section class="giro-hero">
      <div class="container">
        <nav class="giro-crumbs" aria-label="Estás en">
          <a href="./">Inicio</a><span aria-hidden="true">›</span><span>${esc(g.label)}</span>
        </nav>
        <h1 class="hero-h1">${esc(g.h1)}</h1>
        <p class="hero-lede">${esc(g.lede)}</p>
        <div class="hero-cta-group">
          <a href="${esc(waLink(g.wa, `página ${g.label.toLowerCase()} · portada`))}" target="_blank" rel="noopener" class="btn btn-primary">Agenda una demo gratis de 15 min</a>
          <a href="#sistemas" class="btn btn-secondary">Ver los ${list.length} sistemas</a>
        </div>
        <span class="giro-pains-label">Problemas que resuelve:</span>
        <ul class="giro-pains">
          ${pains.map((t) => `<li>${esc(t)}</li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section class="catalog-band" id="sistemas">
      <div class="container">
        <div class="section-header-split">
          <h2 class="section-h2">Funcionando hoy con negocios reales</h2>
          <p class="section-desc">No son maquetas: abre cada uno en vivo antes de decidir. Yo lo adapto con tu logotipo, colores, precios y tu propio dominio.</p>
        </div>
        <div class="giro-systems">${list.map(systemCard).join('\n')}
        </div>
      </div>
    </section>

    ${g.group === 'empresas' ? r3dTeaser() : ''}
    <section class="pricing-band" id="precios">
      <div class="container">
        <div class="section-header-split">
          <h2 class="section-h2">¿Cuánto cuesta?</h2>
          <p class="section-desc">Un costo inicial en dos partes: mitad al arrancar y mitad cuando ya lo ves funcionando. La mensualidad es fija y también empieza hasta entonces.</p>
        </div>
        <div class="tier-grid is-compact">${tierCards(list, all, TIER_INFO, TIER_SHORT_NAMES)}
        </div>
        <p class="pricing-note">Precios en MXN + IVA, con factura. Todos incluyen soporte cada mes (horas adicionales a $500 + IVA). Plazo mínimo de 6 meses. Si pagas el año por adelantado, pagas 10 meses y recibes 12.</p>
        <p class="giro-others"><a href="./#precios">Ver todos los precios →</a></p>
      </div>
    </section>

    <section class="process-band" id="preguntas">
      <div class="container">
        <div class="section-header-split">
          <h2 class="section-h2">Preguntas antes de contratar</h2>
          <p class="section-desc">Lo que más me preguntan sobre precios, tus datos, WhatsApp y los cambios.</p>
        </div>
        <div class="faq-columns">
          ${idx.FAQ_HTML}
        </div>
      </div>
    </section>

    <section class="process-band" style="border-top:1px solid var(--color-line);">
      <div class="container">
        <div class="section-header-split">
          <h2 class="section-h2">Tú sigues trabajando; yo lo dejo funcionando</h2>
          <p class="section-desc">Yo lo configuro con tu marca y le enseño a tu equipo a usarlo. Tú solo me cuentas cómo trabajas.</p>
        </div>
        <div class="process-list">
          <div class="process-step">
            <h3>01. Platicamos 15 minutos</h3>
            <p>Me cuentas cómo atiendes hoy, te muestro el sistema en vivo y elegimos juntos el que te conviene. Gratis y sin compromiso.</p>
          </div>
          <div class="process-step">
            <h3>02. Lo adapto a tu negocio</h3>
            <p>Pongo tu logotipo, colores, servicios, precios y horarios, y lo conecto a tu propio dominio <code>.com</code> o <code>.mx</code>.</p>
          </div>
          <div class="process-step">
            <h3>03. Te lo entrego funcionando</h3>
            <p>Lo dejo listo en celular y computadora, capacito a tu equipo y me quedo a un WhatsApp de distancia.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="giro-cta-band">
      <div class="container">
        <h2 class="section-h2">¿Lo vemos funcionando con tu negocio?</h2>
        <p>En 15 minutos te muestro el sistema en vivo, te digo cuál te conviene y cuánto costaría con tu marca. Gratis y sin compromiso.</p>
        <div class="hero-cta-group">
          <a href="${esc(waLink(g.wa, `página ${g.label.toLowerCase()} · cierre`))}" target="_blank" rel="noopener" class="btn btn-primary">Agenda una demo gratis de 15 min</a>
          <a href="./#cotizador-holo" class="btn btn-secondary">Cotizar en PDF</a>
        </div>
        <p class="giro-others">También: ${others.map((o) => `<a href="${cleanHref(o.file)}">${esc(o.label)}</a>`).join(' · ')} · <a href="/cual-me-conviene">¿Cuál me conviene? 3 preguntas</a></p>
      </div>
    </section>
  </main>

  <footer class="b2b-footer">
    <div class="container b2b-footer-inner">
      <div class="footer-brand">
        <strong style="color:var(--color-ink);">AM Kortex</strong>, Sistemas Web y Automatización por Andrés Montoya Hernández
        <span class="footer-meta">Morelia, Michoacán · Atención remota en todo México · Precios en MXN + IVA, con factura</span>
      </div>
      <div class="b2b-footer-links">
        <a href="${esc(waLink('Hola Andrés, vi AM Kortex y quiero información.', `página ${g.label.toLowerCase()} · pie de página`))}" target="_blank" rel="noopener" style="color:var(--color-ink-emerald);font-weight:700;">WhatsApp +52 443 143 3732</a>
        <a href="mailto:${EMAIL}?subject=${encodeURIComponent('Contacto desde AM Kortex · ' + g.label)}">${EMAIL}</a>
        <a href="/aviso-de-privacidad">Aviso de Privacidad</a>
      </div>
      <nav class="footer-giros" aria-label="Soluciones por giro">
        ${GIROS.map((o) => `<a href="${cleanHref(o.file)}"${o.file === g.file ? ' aria-current="page"' : ''}>${esc(o.label)}</a>`).join('\n        ')}
        <a href="/renders-y-recorridos-360"${g.file === R3D.file ? ' aria-current="page"' : ''}>${esc(R3D.label)}</a>
      </nav>
    </div>
  </footer>

  <a href="${esc(waLink(g.wa, `página ${g.label.toLowerCase()} · botón flotante`))}" target="_blank" rel="noopener" class="wa-dock" aria-label="Contactar por WhatsApp">
    ${WA_ICON}
    <span>WhatsApp 443 143 3732</span>
  </a>
  <script>
    // WhatsApp flotante: aparece cuando los botones de arriba salen de pantalla
    (function () {
      var dock = document.querySelector('.wa-dock');
      var ctas = document.querySelector('.giro-hero .hero-cta-group');
      if (!dock || !ctas || !('IntersectionObserver' in window)) return;
      dock.classList.add('is-hidden');
      new IntersectionObserver(function (entries) {
        dock.classList.toggle('is-hidden', entries[0].isIntersecting);
      }).observe(ctas);
    })();
  </script>
</body>
</html>
`;
}

// ---------------------------------------------------------------- cuestionario y calculadora
// Usa el mismo encabezado, pie y botón flotante que las páginas por giro.
const TOOLS = {
  group: 'ninguno',
  file: 'cual-me-conviene.html',
  label: '¿Cuál me conviene?',
  title: '¿Qué sistema le conviene a mi negocio? Cuestionario y calculadora | AM Kortex',
  description:
    'Contesta 3 preguntas y descubre qué sistema va con tu negocio, cuánto cuesta y en cuánto tiempo queda listo. Incluye calculadora para saber si la mensualidad se paga sola.',
  h1: '',
  lede: '',
  wa: 'Hola Andrés, vi la página "¿Cuál me conviene?" de AM Kortex y quiero agendar una demo de 15 minutos.'
};

const TOOLS_MAIN = `  <main>
    <!-- Cuestionario: lógica en quiz.js -->
    <section class="quiz-band" id="cual-me-conviene">
      <div class="container">
        <div class="section-header-split reveal-item">
          <h1 class="section-h2">¿Cuál sistema me conviene?</h1>
          <p class="section-desc">Contesta 3 preguntas y te digo qué sistema va con tu negocio, cuánto cuesta y en cuánto tiempo queda listo.</p>
        </div>
        <div class="quiz-card" id="quizRoot" aria-live="polite">
          <noscript>Escríbeme por WhatsApp al 443 143 3732 y te recomiendo el sistema para tu negocio.</noscript>
        </div>
      </div>
    </section>

    <section class="roi-band" id="calculadora-impacto">
      <div class="container">
        <div class="section-header-split reveal-item">
          <h2 class="section-h2">¿Cuánto te está costando no tenerlo?</h2>
          <p class="section-desc">
            Mueve las barras con los números de tu negocio y mira una estimación de lo que podrías recuperar cada mes.
          </p>
        </div>

        <div class="roi-split">
          <div class="roi-controls-panel">
            <fieldset class="roi-tier-field">
              <legend>¿Qué tipo de sistema necesitas?</legend>
              <div class="roi-tier-options" id="roiTierOptions"></div>
            </fieldset>

            <div class="slider-field">
              <div class="slider-head">
                <span>Citas, pedidos o servicios por semana</span>
                <span class="slider-figure" id="roiClientsVal">45 / sem</span>
              </div>
              <input type="range" min="10" max="250" step="5" value="45" class="range-input" id="roiClientsRange" aria-label="Citas, pedidos o servicios por semana" />
            </div>

            <div class="slider-field">
              <div class="slider-head">
                <span>Lo que gasta en promedio cada cliente</span>
                <span class="slider-figure" id="roiTicketVal">$450 MXN</span>
              </div>
              <input type="range" min="150" max="5000" step="50" value="450" class="range-input" id="roiTicketRange" aria-label="Lo que gasta en promedio cada cliente" />
            </div>

            <div class="slider-field">
              <div class="slider-head">
                <span>De cada 100, ¿cuántos se te van por no contestar a tiempo?</span>
                <span class="slider-figure" id="roiLostVal">10 de 100</span>
              </div>
              <input type="range" min="2" max="30" step="1" value="10" class="range-input" id="roiLostRange" aria-label="De cada 100 clientes, cuántos se van por no contestar a tiempo" />
            </div>
          </div>

          <div class="roi-results">
            <div class="roi-kpi-grid">
              <div class="roi-kpi-cell spotlight-panel reveal-item">
                <div class="roi-kpi-num" id="roiHoursSaved">36 hrs</div>
                <div class="roi-kpi-label">Horas libres al mes (est.)</div>
                <div class="roi-kpi-sub">Menos captura y confirmaciones</div>
              </div>
              <div class="roi-kpi-cell spotlight-panel reveal-item reveal-d1">
                <div class="roi-kpi-num" id="roiExtraClients">+10</div>
                <div class="roi-kpi-label">Clientes recuperados al mes (est.)</div>
                <div class="roi-kpi-sub">La mitad de los que hoy se te van</div>
              </div>
              <div class="roi-kpi-cell spotlight-panel reveal-item reveal-d2">
                <div class="roi-kpi-num" style="color:var(--color-ink-amber);" id="roiExtraMoney">+$4,500</div>
                <div class="roi-kpi-label">Ingreso recuperado al mes (est.)</div>
                <div class="roi-kpi-sub">Clientes recuperados × tu ticket</div>
              </div>
            </div>

            <div class="roi-verdict spotlight-panel" id="roiVerdict" aria-live="polite">
              <div class="roi-bars" aria-hidden="true">
                <div class="roi-bar-row">
                  <span class="roi-bar-label">Lo que recuperas</span>
                  <span class="roi-bar-track"><span class="roi-bar-fill is-gain" id="roiBarGain"></span></span>
                  <span class="roi-bar-value" id="roiBarGainVal">$0</span>
                </div>
                <div class="roi-bar-row">
                  <span class="roi-bar-label">Mensualidad con IVA</span>
                  <span class="roi-bar-track"><span class="roi-bar-fill is-cost" id="roiBarCost"></span></span>
                  <span class="roi-bar-value" id="roiBarCostVal">$0</span>
                </div>
              </div>
              <p class="roi-verdict-main" id="roiVerdictMain"></p>
              <p class="roi-verdict-sub" id="roiVerdictSub"></p>
              <a class="btn btn-primary roi-wa-btn" id="roiWaBtn" href="https://wa.me/524431433732" target="_blank" rel="noopener">Platicar estos números por WhatsApp</a>
            </div>
          </div>
        </div>
        <p class="roi-assumptions">
          Estimación ilustrativa, no garantía. Supone unos 10 minutos ahorrados de captura y confirmación por cita o pedido,
          y que el sistema recupera la mitad de los clientes que hoy se te van por no contestar a tiempo. Es ingreso, no utilidad:
          la comparación usa la mensualidad con IVA. Tu resultado depende de tu operación.
        </p>

        <div class="table-container reveal-item">
          <table class="b2b-table">
            <thead>
              <tr>
                <th></th>
                <th style="color:var(--color-ink-red);">Seguir en Excel o libreta</th>
                <th>Agencia tradicional</th>
                <th class="col-win">AM Kortex</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>¿Cuándo empiezas?</td>
                <td data-label="Seguir en Excel o libreta">Hoy, con el mismo desorden</td>
                <td data-label="Agencia tradicional">En 3 a 5 meses</td>
                <td data-label="AM Kortex" class="col-win">En 2 a 4 semanas (logística, de 3 a 5)</td>
              </tr>
              <tr>
                <td>¿Cuánto cuesta?</td>
                <td data-label="Seguir en Excel o libreta">Costo oculto: horas de captura, errores y citas perdidas</td>
                <td data-label="Agencia tradicional">Proyecto desde cero, normalmente de $50,000 MXN en adelante</td>
                <td data-label="AM Kortex" class="col-win">Desde $790/mes + IVA, más un costo inicial</td>
              </tr>
              <tr>
                <td>¿Sabes qué vas a recibir?</td>
                <td data-label="Seguir en Excel o libreta">Errores de captura todos los días</td>
                <td data-label="Agencia tradicional">Lo ves hasta que lo terminan</td>
                <td data-label="AM Kortex" class="col-win">Lo pruebas en vivo antes de pagar</td>
              </tr>
              <tr>
                <td>¿Quién te atiende?</td>
                <td data-label="Seguir en Excel o libreta">Tú solo</td>
                <td data-label="Agencia tradicional">Vendedores e intermediarios</td>
                <td data-label="AM Kortex" class="col-win">Yo, Andrés Montoya, directo</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="giro-cta-band">
      <div class="container">
        <h2 class="section-h2">¿Lo vemos funcionando con tu negocio?</h2>
        <p>En 15 minutos te muestro el sistema en vivo y te digo con franqueza si te conviene. Gratis y sin compromiso.</p>
        <div class="hero-cta-group">
          <a href="${esc(waLink(TOOLS.wa, 'página cuál me conviene · cierre'))}" target="_blank" rel="noopener" class="btn btn-primary">Agenda una demo gratis de 15 min</a>
          <a href="./#precios" class="btn btn-secondary">Ver precios</a>
        </div>
      </div>
    </section>
  </main>`;

function toolsPage() {
  const html = page(TOOLS, [], all, idx);
  return html
    .replace(/  <main>[\s\S]*<\/main>/, () => TOOLS_MAIN)
    .replace(/página ¿cuál me conviene\?/g, 'página cuál me conviene')
    .replaceAll(encodeURIComponent('página ¿cuál me conviene?'), encodeURIComponent('página cuál me conviene'))
    .replace(/<a href="#sistemas" class="b2b-nav-link">/, '<a href="./#sistemas-reales" class="b2b-nav-link">')
    .replace(/<a href="#precios" class="b2b-nav-link">/, '<a href="./#precios" class="b2b-nav-link">')
    .replace(/<a href="#preguntas" class="b2b-nav-link">/, '<a href="./#preguntas" class="b2b-nav-link">')
    .replace('<body>', '<body data-executive-mode="true">')
    .replace(/  <script>\n    \/\/ WhatsApp flotante[\s\S]*?<\/script>\n/, () =>
      ['app.js?v=14', 'visual-fx.js?v=10', 'quiz.js?v=3', 'calculadora.js?v=1'].map((s) => `  <script src="${s}" defer></script>\n`).join('')
    );
}

function r3dPage(cfg, main) {
  return page(cfg, [], all, idx)
    .replace(/  <main>[\s\S]*<\/main>/, () => main({ waLink, esc }))
    .replace(/<a href="#sistemas" class="b2b-nav-link">/, '<a href="./#sistemas-reales" class="b2b-nav-link">')
    .replace(/<a href="#precios" class="b2b-nav-link">/, '<a href="./#precios" class="b2b-nav-link">')
    .replace(/<a href="#preguntas" class="b2b-nav-link">/, '<a href="./#preguntas" class="b2b-nav-link">')
    .replace('<span>Agendar demo</span>', '<span>Cotizar mi plano</span>');
}

// El recorrido no se ofrece a Google: es una casa particular. Se llega por enlace.
function tourPage() {
  return r3dPage(TOUR, tourMain)
    .replace('content="index, follow"', 'content="noindex"')
    .replace(/assets\/og-image\.jpg\?v=\d+/g, 'assets/og-recorrido.jpg?v=1');
}

// ---------------------------------------------------------------- main
const win = loadPlatforms();
const all = win.PLATFORMS;
const idx = { ...loadFromIndex(), GROUP_MAP: win.GROUP_MAP, TIER_INFO: win.TIER_INFO, TIER_SHORT_NAMES: win.TIER_SHORT_NAMES };
for (const g of GIROS) {
  const list = all.filter((p) => idx.GROUP_MAP[p.id] === g.group);
  if (!list.length) throw new Error(`El giro ${g.group} no tiene sistemas`);
  fs.writeFileSync(path.join(ROOT, g.file), page(g, list, all, idx));
  console.log(`✓ ${g.file} (${list.length} sistemas)`);
}
fs.writeFileSync(path.join(ROOT, TOOLS.file), toolsPage());
console.log(`✓ ${TOOLS.file}`);

fs.writeFileSync(path.join(ROOT, R3D.file), r3dPage(R3D, r3dMain));
fs.writeFileSync(path.join(ROOT, TOUR.file), tourPage());
console.log(`✓ ${R3D.file}\n✓ ${TOUR.file}`);

// Aviso de renders en la portada principal
{
  const file = path.join(ROOT, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const re = /(<!-- RENDERS:INICIO[^>]*-->)[\s\S]*?(<!-- RENDERS:FIN -->)/;
  if (!re.test(html)) throw new Error('No encontré el bloque RENDERS en index.html');
  fs.writeFileSync(file, html.replace(re, (_, a, b) => `${a}\n  ${r3dTeaser()}\n  ${b}`));
}

// Portadas alternas /calle y /agenda
generarPortadas({ ROOT, PLATFORMS: all, TIER_INFO: idx.TIER_INFO, TIER_SHORT_NAMES: idx.TIER_SHORT_NAMES });
