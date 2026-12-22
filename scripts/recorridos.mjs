// Página de renders y recorridos 360°. La arma scripts/generar-paginas-giro.mjs con el mismo encabezado y pie.
// Copia propia del recorrido, sin dirección, coordenadas ni planos (visor: recorrido.js)
export const RECORRIDO = '/recorrido-360';

export const R3D = {
  group: 'ninguno',
  file: 'renders-y-recorridos-360.html',
  label: 'Renders y recorridos 360°',
  title: 'Renders 3D y recorrido 360° desde tu plano, en Morelia | AM Kortex',
  description:
    'Convierto el plano de tu casa, local o consultorio en renders 3D y en un recorrido 360° que se abre desde el celular. Para arquitectos, constructoras y dueños de obra.',
  h1: '',
  lede: '',
  wa: 'Hola Andrés, vi la página de renders y recorridos 360° de AM Kortex y quiero cotizar un proyecto.'
};

const PASOS = [
  ['01. Me mandas el plano', 'En PDF, AutoCAD o SketchUp. También me dices qué materiales te gustan y qué espacios quieres mostrar.'],
  ['02. Lo levanto en 3D', 'Te enseño el modelo con las medidas del plano antes de hacer las imágenes finales, para corregir a tiempo.'],
  ['03. Te entrego un enlace', 'Lo abres en el celular o la computadora y se lo mandas por WhatsApp a tu cliente o a tu familia.']
];
const INCLUYE = [
  ['Renders', 'Imágenes de fachada, interiores y exteriores para vender, decidir o presentar.', 'patio', 'Render del patio con jardín, escalera iluminada y gimnasio al fondo'],
  ['Recorrido 360°', 'Entras a cada cuarto y miras alrededor. Con mapa, puntos para avanzar y recorrido guiado.', 'recorrido', 'Recorrido 360° parado en la sala, con vista a la cocina y puntos para cambiar de cuarto'],
  ['Propuesta de mejora', 'Pruebas una ampliación, una terraza o un gimnasio en la pantalla antes de gastar en obra.', 'gimnasio', 'Render de un gimnasio en casa con ventanales al jardín']
];

export const r3dMain = ({ waLink, esc }) => `  <main>
    <style>
      .r3-comp { position: relative; margin: 0; border-radius: 14px; overflow: hidden; border: 1px solid var(--color-line); aspect-ratio: 16 / 9; --x: 50%; }
      .r3-comp img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      .r3-comp .r3-des { clip-path: inset(0 0 0 var(--x)); }
      .r3-comp::after { content: ''; position: absolute; top: 0; bottom: 0; left: var(--x); width: 3px; margin-left: -1px; background: #fff; pointer-events: none; }
      .r3-tag { position: absolute; top: 12px; z-index: 1; padding: 6px 12px; border-radius: 8px; background: rgba(10, 14, 22, 0.82); color: #fff; font-weight: 700; font-size: 0.9rem; }
      .r3-tag.a { left: 12px; } .r3-tag.d { right: 12px; }
      .r3-range { display: grid; gap: 8px; margin-top: 14px; color: var(--color-ink-muted); }
      .r3-range input { width: 100%; min-height: 44px; margin: 0; accent-color: var(--color-accent); }
      .r3-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
      .r3-grid img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 12px; border: 1px solid var(--color-line); }
      .r3-grid h3 { margin: 16px 0 6px; font-size: 1.25rem; }
      .r3-grid p { color: var(--color-ink-muted); }
      .r3-nota { margin-top: 28px; max-width: 74ch; color: var(--color-ink-muted); }
      @media (max-width: 860px) { .r3-grid { grid-template-columns: 1fr; } }
    </style>
    <section class="giro-hero">
      <div class="container">
        <nav class="giro-crumbs" aria-label="Estás en">
          <a href="./">Inicio</a><span aria-hidden="true">›</span><span>${esc(R3D.label)}</span>
        </nav>
        <h1 class="hero-h1">Recorre tu obra antes de construirla</h1>
        <p class="hero-lede">Un plano no todos lo saben leer. Lo convierto en imágenes 3D y en un recorrido 360° para que tú, tu cliente o tu familia vean cómo va a quedar, desde el celular.</p>
        <div class="hero-cta-group">
          <a href="${RECORRIDO}" class="btn btn-primary">Recorrer una casa en 360°</a>
          <a href="${esc(waLink(R3D.wa, 'página renders y recorridos · portada'))}" target="_blank" rel="noopener" class="btn btn-secondary">Cotizar mi plano</a>
        </div>
      </div>
    </section>

    <section class="process-band" id="ejemplo">
      <div class="container">
        <div class="section-header-split">
          <h2 class="section-h2">La misma casa, con y sin la ampliación</h2>
          <p class="section-desc">Es el proyecto de mi propia casa en Morelia. Mueve la barra para comparar el plano original con la propuesta: gimnasio, terraza y jardín.</p>
        </div>
        <figure class="r3-comp" id="r3Comp">
          <img src="assets/recorridos/antes.webp" width="1600" height="900" alt="Vista aérea de la casa según el plano original" />
          <img class="r3-des" src="assets/recorridos/despues.webp" width="1600" height="900" alt="Vista aérea de la casa con gimnasio, terraza con pérgola y paneles solares" />
          <span class="r3-tag a" aria-hidden="true">Plano original</span><span class="r3-tag d" aria-hidden="true">Propuesta</span>
        </figure>
        <label class="r3-range">Mueve para comparar
          <input type="range" min="0" max="100" value="50" id="r3Range" aria-label="Comparar plano original y propuesta" />
        </label>
      </div>
    </section>

    <section class="process-band" id="que-incluye" style="border-top:1px solid var(--color-line);">
      <div class="container">
        <div class="section-header-split">
          <h2 class="section-h2">Qué puedes pedirme</h2>
          <p class="section-desc">Para casas, locales, consultorios y desarrollos. Pides solo lo que necesitas.</p>
        </div>
        <div class="r3-grid">
          ${INCLUYE.map(([t, d, img, alt]) => `<article><img src="assets/recorridos/${img}.webp" width="1600" height="900" loading="lazy" alt="${alt}" /><h3>${t}</h3><p>${d}</p></article>`).join('\n          ')}
        </div>
        <p class="r3-nota">Es una herramienta para ver y decidir. No sustituye los planos ejecutivos, el cálculo estructural ni los permisos: eso lo sigue firmando tu arquitecto o ingeniero, y con gusto trabajo de la mano con ellos.</p>
      </div>
    </section>

    <section class="process-band" id="como-trabajo" style="border-top:1px solid var(--color-line);">
      <div class="container">
        <div class="section-header-split">
          <h2 class="section-h2">Del plano a tu celular</h2>
          <p class="section-desc">Se cotiza por proyecto, según los metros, los espacios y las imágenes que necesites.</p>
        </div>
        <div class="process-list">
          ${PASOS.map(([t, d]) => `<div class="process-step"><h3>${t}</h3><p>${d}</p></div>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="giro-cta-band">
      <div class="container">
        <h2 class="section-h2">¿Tienes un plano guardado?</h2>
        <p>Mándamelo por WhatsApp y te digo qué se puede hacer y cuánto costaría. Sin compromiso.</p>
        <div class="hero-cta-group">
          <a href="${esc(waLink(R3D.wa, 'página renders y recorridos · cierre'))}" target="_blank" rel="noopener" class="btn btn-primary">Mandar mi plano por WhatsApp</a>
          <a href="./" class="btn btn-secondary">Ver sistemas para negocios</a>
        </div>
      </div>
    </section>
    <script>
      (function () {
        var r = document.getElementById('r3Range'), c = document.getElementById('r3Comp');
        r.addEventListener('input', function () { c.style.setProperty('--x', r.value + '%'); });
      })();
    </script>
  </main>`;

// Aviso corto para la portada y la página de empresas
export const r3dTeaser = () => `<section class="process-band r3-teaser" id="renders-360" style="border-top:1px solid var(--color-line);">
    <style>.r3-teaser .r3-in{display:grid;grid-template-columns:1.1fr 1fr;gap:clamp(24px,5vw,64px);align-items:center}.r3-teaser img{display:block;width:100%;height:auto;border-radius:14px;border:1px solid var(--color-line)}.r3-teaser p{margin:14px 0 24px;color:var(--color-ink-muted);max-width:52ch}@media(max-width:860px){.r3-teaser .r3-in{grid-template-columns:1fr}}</style>
    <div class="container r3-in">
      <img src="assets/recorridos/despues.webp" width="1600" height="900" loading="lazy" alt="Render 3D de una casa en Morelia con terraza, gimnasio y jardín" />
      <div>
        <h2 class="section-h2">¿Vas a construir o a remodelar?</h2>
        <p>También convierto planos en renders 3D y en recorridos 360°, para que veas tu casa, local o consultorio antes de empezar la obra.</p>
        <div class="hero-cta-group">
          <a href="/renders-y-recorridos-360" class="btn btn-primary">Ver renders y recorridos</a>
          <a href="${RECORRIDO}" class="btn btn-secondary">Recorrer una casa en 360°</a>
        </div>
      </div>
    </div>
  </section>`;

// ---------------------------------------------------------------- /recorrido-360
export const TOUR = {
  group: 'ninguno',
  file: 'recorrido-360.html',
  label: 'Recorrido 360° de una casa',
  title: 'Recorrido 360° de una casa en Morelia, hecho desde el plano | AM Kortex',
  description: 'Así estoy planeando mi propia casa en Morelia: 23 vistas en 360°, de la calle a la azotea, hechas a partir del plano. Recórrela desde tu celular.',
  h1: '',
  lede: '',
  wa: 'Hola Andrés, recorrí la casa en 360° de AM Kortex y quiero algo así para mi proyecto.'
};

export const tourMain = ({ waLink, esc }) => `  <main>
    <style>
      .t3-hero { padding: clamp(28px, 4vw, 48px) 0 clamp(18px, 2.5vw, 28px); }
      .t3-hero .hero-lede { margin-bottom: 0; }
      .t3-card { border: 1px solid var(--color-line); border-radius: 14px; overflow: hidden; background: var(--color-surface); }
      .t3-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 20px; padding: 12px 16px; }
      .t3-group { display: flex; flex-wrap: wrap; gap: 8px; }
      .t3-card .chip-btn { min-height: 44px; padding: 8px 14px; border: 1px solid var(--color-line); border-radius: 10px; background: transparent; color: var(--color-ink); font: 600 0.92rem/1.2 var(--font-sans); cursor: pointer; }
      .t3-card .chip-btn:hover { border-color: var(--color-accent); }
      .t3-card .chip-btn.is-active { background: var(--color-accent); border-color: var(--color-accent); color: var(--color-accent-ink); }
      .t3-stops { display: flex; gap: 8px; overflow-x: auto; padding: 0 16px 12px; scrollbar-width: thin; }
      .t3-stops .chip-btn { flex: 0 0 auto; }
      .t3-stage { position: relative; height: clamp(420px, 66vh, 720px); background: #14171c; overflow: hidden; cursor: grab; }
      .t3-stage:active { cursor: grabbing; }
      .t3-stage:focus-visible { outline: 3px solid var(--color-accent); outline-offset: -3px; }
      .t3-stage canvas { display: block; width: 100%; height: 100%; touch-action: pan-y; }
      .t3-stage.sin-3d { background: #14171c url(assets/recorridos/recorrido.webp) center / cover; }
      .t3-stage.sin-3d > * { display: none; }
      .t3-card:fullscreen { display: flex; flex-direction: column; border: 0; border-radius: 0; }
      .t3-card:fullscreen .t3-stage { flex: 1; height: auto; min-height: 0; }
      .t3-card:fullscreen canvas { touch-action: none; }
      .t3-floor { position: absolute; top: 12px; left: 12px; z-index: 4; padding: 6px 12px; border-radius: 8px; background: rgba(10, 14, 22, 0.82); color: #fff; font-weight: 700; font-size: 0.9rem; pointer-events: none; }
      .t3-fade { position: absolute; inset: 0; z-index: 2; background: #14171c; opacity: 0; pointer-events: none; transition: opacity 0.24s ease; }
      .t3-fade.is-fading { opacity: 0.65; }
      .t3-pins { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
      .hotspot-pin { position: absolute; top: 0; left: 0; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 14px; border: 1px solid rgba(255, 255, 255, 0.6); border-radius: 10px; background: rgba(10, 14, 22, 0.82); color: #fff; font: 600 0.92rem/1.2 var(--font-sans); white-space: nowrap; cursor: pointer; pointer-events: auto; transition: opacity 0.18s ease; }
      .hotspot-pin:hover { background: #000; border-color: #fff; }
      .hotspot-dot { width: 9px; height: 9px; border-radius: 50%; background: #ffd28a; }
      /* El recuadro cubre x -5..15.6 m, y -6..21.2 m; la planta ocupa x -0.6..15.6, y -0.6..21.2 */
      .t3-map { position: absolute; right: 12px; bottom: 12px; z-index: 4; width: 188px; aspect-ratio: 20.6 / 27.2; border-radius: 10px; background: rgba(250, 249, 246, 0.93); cursor: default; }
      .t3-map.is-hidden { display: none; }
      .t3-map img { position: absolute; left: 21.36%; top: 0; width: 78.64%; height: 80.15%; }
      .map-dot { position: absolute; width: 24px; height: 24px; padding: 0; transform: translate(-50%, -50%); border: 0; background: none; cursor: pointer; }
      .map-dot::before { content: ''; position: absolute; inset: 7px; border-radius: 50%; background: #1f3b5c; border: 1.5px solid #fff; }
      .map-dot:hover::before { inset: 5px; }
      .map-dot.is-active { z-index: 2; }
      .map-dot.is-active::before { inset: 4px; background: #b4532a; }
      .t3-info { display: grid; gap: 2px; flex: 1 1 300px; }
      .t3-info strong { font-size: 1.1rem; }
      .t3-info span, .t3-status { color: var(--color-ink-muted); }
      .t3-nav { display: flex; align-items: center; gap: 10px; }
      .t3-ayuda { margin: 14px 0 clamp(48px, 7vw, 80px); max-width: 74ch; color: var(--color-ink-muted); }
      /* Aquí taparía el mapa y la flecha; el botón de cotizar ya está arriba */
      .wa-dock { display: none; }
      @media (max-width: 560px) { .t3-bar, .t3-stops { padding-left: 12px; padding-right: 12px; } .t3-bar { gap: 8px; } .t3-group { flex-wrap: nowrap; overflow-x: auto; max-width: 100%; scrollbar-width: none; } .t3-group .chip-btn { flex: 0 0 auto; } .t3-nav { width: 100%; justify-content: space-between; } .t3-map { width: 150px; } }
      @media (prefers-reduced-motion: reduce) { .t3-fade, .hotspot-pin { transition: none; } }
    </style>
    <section class="t3-hero">
      <div class="container">
        <nav class="giro-crumbs" aria-label="Estás en">
          <a href="./">Inicio</a><span aria-hidden="true">›</span><a href="/renders-y-recorridos-360">${esc(R3D.label)}</a><span aria-hidden="true">›</span><span>Recorrido</span>
        </nav>
        <h1 class="hero-h1">Recorre mi casa antes de que exista</h1>
        <p class="hero-lede">Así estoy planeando mi propia casa en Morelia: todo lo que ves salió del plano. Arrastra para mirar alrededor y toca los puntos para cambiar de cuarto.</p>
      </div>
    </section>

    <div class="container">
      <div class="t3-card" id="tour360-card">
        <div class="t3-bar">
          <div class="t3-group" id="tour360-levels" role="group" aria-label="Nivel de la casa"></div>
          <div class="t3-group">
            <button type="button" class="chip-btn" id="tour360-guided" aria-pressed="false">▶ Recorrido guiado</button>
            <button type="button" class="chip-btn is-active" id="tour360-autopan" aria-pressed="true">Giro suave</button>
            <button type="button" class="chip-btn is-active" id="tour360-map-toggle" aria-pressed="true">Mapa</button>
            <button type="button" class="chip-btn" id="tour360-fullscreen">Pantalla completa</button>
          </div>
        </div>
        <div class="t3-stops" id="tour360-stops" role="group" aria-label="Espacios de este nivel"></div>
        <div class="t3-stage" id="tour360-canvas-wrap" tabindex="0" role="group" aria-label="Vista en 360°. Usa las flechas para mirar alrededor.">
          <span class="t3-floor" id="tour360-floor">Calle</span>
          <div class="t3-fade" id="tour360-fade"></div>
          <div class="t3-pins" id="tour360-hotspots"></div>
          <div class="t3-map" id="tour360-map">
            <img id="tour360-map-plan" src="assets/recorrido-casa/planta-pa.webp" width="486" height="654" alt="Croquis del nivel actual" />
            <div id="tour360-map-dots"></div>
          </div>
        </div>
        <div class="t3-bar">
          <div class="t3-info" aria-live="polite"><strong id="tour360-title">Esquina</strong><span id="tour360-desc">Cargando el recorrido…</span></div>
          <div class="t3-nav">
            <button type="button" class="chip-btn" id="tour360-prev" aria-label="Espacio anterior">←</button>
            <span class="t3-status" id="tour360-status">Parada 1 de 23</span>
            <button type="button" class="chip-btn" id="tour360-next" aria-label="Siguiente espacio">→</button>
          </div>
        </div>
      </div>
      <p class="t3-ayuda">Son imágenes 3D de un proyecto propio, no fotos. El croquis es solo para ubicarte: no es un plano de obra.</p>
      <noscript><p class="t3-ayuda">Para abrir el recorrido, activa JavaScript en tu navegador.</p></noscript>
    </div>

    <section class="giro-cta-band">
      <div class="container">
        <h2 class="section-h2">¿Quieres uno así de tu proyecto?</h2>
        <p>Mándame tu plano por WhatsApp y te digo qué se puede hacer y cuánto costaría. Sin compromiso.</p>
        <div class="hero-cta-group">
          <a href="${esc(waLink(TOUR.wa, 'recorrido 360 · cierre'))}" target="_blank" rel="noopener" class="btn btn-primary">Mandar mi plano por WhatsApp</a>
          <a href="/renders-y-recorridos-360" class="btn btn-secondary">Ver qué incluye</a>
        </div>
      </div>
    </section>
    <script type="module" src="recorrido.js?v=1"></script>
  </main>`;
