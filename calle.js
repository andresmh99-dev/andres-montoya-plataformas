/* ==========================================================================
   La calle (/calle): movimiento, día y noche, fichas de cada negocio, chat animado
   y el nombre del cliente en la fachada.

   Enlace con nombre:  /calle?negocio=Estética+Lupita
   El giro se adivina por el nombre. Si no se puede, el nombre va en "Tu negocio".
   Para elegirlo a mano: /calle?negocio=Lupita&giro=barberia
   ========================================================================== */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const escena = $('#calle');
  const calle = $('.street');
  const ficha = $('#local');
  if (!escena || !calle || !ficha) return;

  // ------------------------------------------------ nombre del cliente en la fachada
  const GIROS = [
    ['barberia', /barber|peluquer[ií]a de cab/],
    ['dentista', /dent(al|ista)|odont|ortodon/],
    ['cafeteria', /caf[eé]|cafeter|panader|pasteler|reposter|postre/],
    ['pizzeria', /pizz|restaur|taquer|tacos|cocina|comida|loncher|mariscos|sushi|hamburg|birria|carnitas|antojit/],
    ['club', /club|p[aá]del|tenis|torneo|liga|academia dep|gimnasio|gym|f[uú]tbol/],
    ['transportes', /transport|log[ií]stic|flete|carga|aduan|paqueter|mudanza|distribuidora/],
    ['consultorio', /consult|psic|terap|m[eé]dic|nutri|doctor|dra?\.|cl[ií]nica|pediatr|fisio|dermat/],
    ['estetica', /est[eé]tica|sal[oó]n|spa\b|u[ñn]as|nail|belleza|beauty|pesta|lash|peluquer/]
  ];
  const q = new URLSearchParams(location.search);
  const pedidoNombre = (q.get('negocio') || '').replace(/\s+/g, ' ').trim();
  const nombre = pedidoNombre.length > 48 ? pedidoNombre.slice(0, 49).replace(/\s+\S*$/, '').slice(0, 48) : pedidoNombre;
  const ids = $$('[data-giro]', calle).map((a) => a.dataset.giro);
  let miGiro = ids.includes(q.get('giro')) ? q.get('giro') : '';

  function ponLetrero(t, txt) {
    const max = +t.dataset.w;
    const prueba = (s, px) => { t.setAttribute('font-size', px); t.textContent = s; return t.getComputedTextLength(); };
    let px = 36;
    while (px > 24 && prueba(txt, px) > max) px -= 1;
    if (prueba(txt, px) <= max) return;
    // No cabe en una línea: se parte en dos por el espacio más centrado
    const p = txt.split(' ');
    let mejor = [txt, ''];
    for (let i = 1; i < p.length; i++) {
      const par = [p.slice(0, i).join(' '), p.slice(i).join(' ')];
      if (Math.max(par[0].length, par[1].length) < Math.max(mejor[0].length, mejor[1].length)) mejor = par;
    }
    px = 25;
    while (px > 11 && Math.max(prueba(mejor[0], px), prueba(mejor[1], px)) > max) px -= 1;
    t.textContent = '';
    mejor.filter(Boolean).forEach((s, i, l) => {
      const n = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      n.setAttribute('x', t.getAttribute('x'));
      n.setAttribute('y', l.length > 1 ? 38 + i * (px + 1) : 54);
      n.textContent = s;
      t.appendChild(n);
    });
  }

  if (nombre) {
    const plano = nombre.toLowerCase();
    if (!miGiro) miGiro = (GIROS.find(([, re]) => re.test(plano)) || ['otro'])[0];
    const local = $(`[data-giro="${miGiro}"]`, calle);
    const rotular = () => ponLetrero($('.letrero', local), nombre);
    rotular();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(rotular);
    local.setAttribute('aria-label', `${nombre}: ver qué le resuelvo`);
    $(`[data-ficha="${miGiro}"] .quien`).textContent = nombre;
    $('.chat header').textContent = nombre;
    $('.lema').textContent = `${nombre} ya cerró. Sus clientes siguen escribiendo.`;
    const campo = $('#holoClientName');
    if (campo) {
      campo.value = nombre;
      campo.dispatchEvent(new Event('input', { bubbles: true }));
    }
    $$('a[href^="https://wa.me/"]').forEach((a) => {
      const u = new URL(a.href);
      const t = (u.searchParams.get('text') || '').replace(/^Hola Andrés, (\S)/, (_, l) => `Hola Andrés, te escribo de ${nombre}. ${l.toUpperCase()}`);
      a.href = `https://wa.me${u.pathname}?text=${encodeURIComponent(t)}`;
    });
  }

  // ------------------------------------------------ fichas: tocar un negocio
  const abrir = (id) => {
    $$('[data-ficha]', ficha).forEach((f) => { f.hidden = f.dataset.ficha !== id; });
    const f = $(`[data-ficha="${id}"]`, ficha);
    ficha.setAttribute('aria-label', `${$('.quien', f).textContent}: ${$('h2', f).textContent}`);
    ficha.showModal();
    ficha.scrollTop = 0;
    if (window.trackCommercialEvent) window.trackCommercialEvent('street_shop_open', null, { giro: id });
  };
  calle.addEventListener('click', (e) => {
    const a = e.target.closest('[data-giro]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !ficha.showModal) return;
    e.preventDefault();
    detener();
    abrir(a.dataset.giro);
  });
  ficha.addEventListener('click', (e) => {
    if (e.target === ficha || e.target.closest('.cerrar') || e.target.closest('[data-cotizar]')) ficha.close();
  });

  // ------------------------------------------------ la calle avanza sola, despacio
  const boton = $('#pausaCalle');
  const ICONO = { pausa: 'M9 6v12M15 6v12', sigue: 'M8 5l11 7l-11 7z' };
  let anda = false, encima = false, visible = true, x = 0, dir = 1, antes = 0;
  const pinta = () => {
    $('path', boton).setAttribute('d', anda ? ICONO.pausa : ICONO.sigue);
    boton.setAttribute('aria-label', anda ? 'Detener el movimiento de la calle' : 'Mover la calle sola');
  };
  function detener() { anda = false; pinta(); }
  function andar() { anda = true; x = calle.scrollLeft; antes = 0; pinta(); requestAnimationFrame(paso); }
  function paso(t) {
    if (!anda) return;
    const dt = antes ? Math.min(t - antes, 50) : 0;
    antes = t;
    if (!encima && visible && !ficha.open) {
      const max = calle.scrollWidth - calle.clientWidth;
      if (max < 4) return detener();
      x += dir * dt * 0.026;
      if (x >= max) { x = max; dir = -1; }
      if (x <= 0) { x = 0; dir = 1; }
      calle.scrollLeft = x;
    } else x = calle.scrollLeft;
    requestAnimationFrame(paso);
  }
  const centrar = (id) => {
    const l = $(`[data-giro="${id}"]`, calle).getBoundingClientRect();
    const c = calle.getBoundingClientRect();
    calle.scrollLeft += l.left - c.left - (c.width - l.width) / 2;
  };
  escena.classList.add('viva');
  if (miGiro) centrar(miGiro);
  boton.addEventListener('click', () => (anda ? detener() : andar()));
  $$('[data-mueve]').forEach((b) => b.addEventListener('click', () => {
    detener();
    calle.scrollBy({ left: b.dataset.mueve * calle.clientWidth * 0.7, behavior: quieto ? 'auto' : 'smooth' });
  }));
  calle.addEventListener('pointerenter', (e) => { encima = e.pointerType === 'mouse'; });
  calle.addEventListener('pointerleave', () => { encima = false; });
  calle.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) detener(); });
  // En el celular, tocar la calle la deja en manos de la persona
  calle.addEventListener('touchmove', (e) => { if (calle.dataset.tx && Math.abs(e.touches[0].clientX - calle.dataset.tx) > 12) detener(); }, { passive: true });
  calle.addEventListener('touchstart', (e) => { calle.dataset.tx = e.touches[0].clientX; encima = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach((ev) => calle.addEventListener(ev, () => { encima = false; }, { passive: true }));
  calle.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) detener(); }, { passive: true });
  pinta();

  // ------------------------------------------------ de día a noche al bajar
  const reloj = $('.reloj');
  const tramo = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  const fija = $('.fija');
  let pedido = false, ultimo = -1;
  function luz() {
    pedido = false;
    const r = escena.getBoundingClientRect();
    const largo = r.height - fija.offsetHeight;
    const p = largo > 0 ? tramo(fija.getBoundingClientRect().top - r.top, 0, largo) : 0;
    // Redibuja solo cuando la luz cambia de verdad: cuida los celulares lentos
    const q50 = Math.round(p * 50);
    if (q50 === ultimo) return;
    ultimo = q50;
    const n = tramo(p, 0.15, 0.7);
    escena.style.setProperty('--n', n.toFixed(3));
    escena.style.setProperty('--t', (n < 0.4 ? n / 0.4 : 1).toFixed(3));
    escena.style.setProperty('--m', tramo(p, 0.36, 0.62).toFixed(3));
    escena.classList.toggle('es-noche', n > 0.55);
    const min = Math.round(1080 + tramo(p, 0, 0.8) * 348); // de 6:00 p.m. a 11:48 p.m.
    reloj.textContent = `${Math.floor(min / 60) - 12}:${String(min % 60).padStart(2, '0')} p.m.`;
  }
  const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(luz); } };
  if (quieto) {
    // Sin animaciones: la calle queda fija, de noche en los letreros y con los mensajes a la vista
    escena.style.height = 'auto';
    escena.classList.add('es-noche');
  } else {
    addEventListener('scroll', pide, { passive: true });
    addEventListener('resize', pide);
    luz();
    setTimeout(() => { if (!calle.dataset.tx && !ficha.open) andar(); }, miGiro ? 5000 : 2200);
  }

  // ------------------------------------------------ botón flotante de WhatsApp
  const dock = $('.dock');
  const tapa = new Set();
  const mira = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (e.target === escena) visible = e.isIntersecting;
      e.isIntersecting ? tapa.add(e.target) : tapa.delete(e.target);
    });
    dock.classList.toggle('no', tapa.size > 0);
  });
  // Se esconde donde ya hay un botón de contacto grande a la vista
  [$('.hero .cta'), escena, $('.fin .cta')].forEach((el) => el && mira.observe(el));

  // ------------------------------------------------ el chat se escribe solo
  const demo = $('.demo');
  const msgs = $('.msgs');
  const otra = $('.otra');
  const pasos = $$('.noche li');
  if (quieto || !msgs) { pasos.forEach((l) => l.classList.add('ya')); return; }
  const linea = [...msgs.children];
  // Mensaje en el que se cumple cada punto de la lista: contesta, horarios libres, agenda, recuerda
  const cumple = { 2: [0, 1], 6: [2], 8: [3] };
  let vez = 0;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  async function platicar() {
    const yo = ++vez;
    otra.classList.remove('ve');
    linea.forEach((m) => m.classList.remove('ve'));
    pasos.forEach((l) => l.classList.remove('ya'));
    for (let i = 0; i < linea.length; i++) {
      const m = linea[i];
      if (m.matches('p:not(.yo)')) {
        const d = document.createElement('span');
        d.className = 'puntos';
        d.innerHTML = '<i></i><i></i><i></i>';
        d.style.top = `${m.offsetTop}px`;
        d.style.left = `${m.offsetLeft}px`;
        msgs.appendChild(d);
        await espera(850);
        d.remove();
      } else await espera(i ? 900 : 300);
      if (yo !== vez) return;
      m.classList.add('ve');
      (cumple[i] || []).forEach((k) => pasos[k].classList.add('ya'));
    }
    otra.classList.add('ve');
  }
  demo.classList.add('anima');
  otra.addEventListener('click', platicar);
  const alVer = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { alVer.disconnect(); platicar(); }
  }, { rootMargin: '0px 0px -30% 0px' });
  alVer.observe(msgs);
})();
