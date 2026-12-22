/* ==========================================================================
   La calle (/calle): movimiento, día y noche, fichas de cada negocio, chat animado
   y el nombre del cliente en la fachada.

   Enlace con nombre:  /calle?negocio=Estética+Lupita
   El giro se adivina por el nombre. Si no se puede, el nombre va en "Tu negocio".
   Para elegirlo a mano: /calle?negocio=Lupita&giro=barberia
   Los enlaces se arman en /enlaces y las reglas están en giros.js.
   ========================================================================== */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const escena = $('#calle');
  const calle = $('.street');
  const ficha = $('#local');
  let ponDemo = null;
  if (!escena || !calle || !ficha) return;

  // ------------------------------------------------ nombre del cliente en la fachada
  // Las reglas del nombre y del giro están en giros.js
  const { nombre: recorta, giro: elige, dosRenglones } = window.AMKGiros;
  const q = new URLSearchParams(location.search);
  const nombre = recorta(q.get('negocio'));
  const miGiro = elige(nombre, q.get('giro'));

  function ponLetrero(t, txt) {
    const max = +t.dataset.w;
    const prueba = (s, px) => { t.setAttribute('font-size', px); t.textContent = s; return t.getComputedTextLength(); };
    let px = 36;
    while (px > 24 && prueba(txt, px) > max) px -= 1;
    if (prueba(txt, px) <= max) return;
    // No cabe en una línea: se parte en dos por el espacio más centrado
    const mejor = dosRenglones(txt);
    px = 25;
    while (px > 11 && Math.max(...mejor.map((r) => prueba(r, px))) > max) px -= 1;
    t.textContent = '';
    mejor.forEach((s, i, l) => {
      const n = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      n.setAttribute('x', t.getAttribute('x'));
      n.setAttribute('y', l.length > 1 ? 38 + i * (px + 1) : 54);
      n.textContent = s;
      t.appendChild(n);
    });
  }

  if (nombre) {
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

  // ------------------------------------------------ enlace personal: su precio y su ejemplo, antes que nada
  const mio = miGiro && $(`[data-ficha="${miGiro}"]`, ficha);
  if (mio) {
    const s = $('#para-ti');
    const copia = mio.cloneNode(true);
    copia.hidden = false;
    copia.removeAttribute('data-ficha');
    $('.caja', s).appendChild(copia);
    $('.hd h2', s).textContent = nombre ? `Para ${nombre}` : `Para ${$('.quien', mio).textContent.toLowerCase()}`;
    if (miGiro === 'otro') { $('.hd p', s).remove(); $('.note', s).remove(); }
    // En el celular lo demás queda a un toque
    else document.body.classList.add('corta');
    s.hidden = false;
  }
  const verTodo = () => document.body.classList.remove('corta');
  $('#verTodo').addEventListener('click', () => { verTodo(); $('#sistemas-reales').scrollIntoView(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]:not([data-cotizar])');
    if (a && ['#sistemas-reales', '#precios', '#como-trabajamos'].includes(a.hash)) verTodo();
  }, true);

  // ------------------------------------------------ fichas: tocar un negocio
  const abrir = (id) => {
    $$('[data-ficha]', ficha).forEach((f) => { f.hidden = f.dataset.ficha !== id; });
    const f = $(`[data-ficha="${id}"]`, ficha);
    ficha.setAttribute('aria-label', `${$('.quien', f).textContent}: ${$('h2', f).textContent}`);
    ficha.showModal();
    ficha.scrollTop = 0;
    if (ponDemo && id !== 'otro') ponDemo(id);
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
  let max = 0;
  const medir = () => { max = calle.scrollWidth - calle.clientWidth; };
  addEventListener('resize', medir);
  const pinta = () => {
    $('path', boton).setAttribute('d', anda ? ICONO.pausa : ICONO.sigue);
    boton.setAttribute('aria-label', anda ? 'Detener el movimiento de la calle' : 'Mover la calle sola');
  };
  function detener() { anda = false; pinta(); }
  function andar() { anda = true; medir(); x = calle.scrollLeft; antes = 0; pinta(); requestAnimationFrame(paso); }
  function paso(t) {
    if (!anda) return;
    const dt = antes ? Math.min(t - antes, 50) : 0;
    antes = t;
    if (!encima && visible && !ficha.open) {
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
  const [tarde, cieloNoche, alto, barra] = ['.cielo.tarde', '.cielo.noc', '.alto', '.barra'].map((c) => $(c, escena));
  let pedido = false, ultimo = -1, deNoche = null;
  const deDia = $('svg', calle);
  // La calle de noche es una copia ya oscurecida, encima de la de día
  function copiaNocturna() {
    const dia = deDia;
    const c = dia.cloneNode(true);
    dia.classList.add('dia');
    c.classList.add('copia');
    c.style.setProperty('--n', 1);
    c.setAttribute('aria-hidden', 'true');
    c.removeAttribute('role');
    const pares = [...dia.querySelectorAll('[data-giro]')].map((a, i) => [a, c.querySelectorAll('[data-giro]')[i]]);
    pares.forEach(([a, b]) => {
      b.removeAttribute('data-giro');
      b.removeAttribute('href');
      const pon = (ev, clase, si) => a.addEventListener(ev, () => b.classList.toggle(clase, si && (clase !== 'foco' || a.matches(':focus-visible'))));
      pon('pointerenter', 'sobre', true); pon('pointerleave', 'sobre', false);
      pon('focus', 'foco', true); pon('blur', 'foco', false);
    });
    deNoche = calle.appendChild(c);
    ultimo = -1;
    luz();
  }
  function luz() {
    pedido = false;
    const r = escena.getBoundingClientRect();
    const largo = r.height - fija.offsetHeight;
    const p = largo > 0 ? tramo(fija.getBoundingClientRect().top - r.top, 0, largo) : 0;
    // Redibuja solo cuando la luz cambia de verdad: cuida los celulares lentos
    const q50 = Math.round(p * 50);
    if (q50 === ultimo) return;
    ultimo = q50;
    const n = tramo(p, 0.15, 0.7), m = tramo(p, 0.36, 0.62);
    // Solo cambian transparencias: el navegador no vuelve a dibujar la calle en cada paso
    if (deNoche) {
      deNoche.style.opacity = n;
      // La de día se apaga al final para que no se asome entre los arcos
      deDia.style.opacity = 1 - tramo(n, 0.75, 1);
    }
    tarde.style.opacity = Math.min(1, n / 0.4);
    cieloNoche.style.opacity = m;
    alto.style.opacity = m;
    barra.style.setProperty('--n', n.toFixed(2));
    const min = Math.round(1080 + tramo(p, 0, 0.8) * 348); // de 6:00 p.m. a 11:48 p.m.
    reloj.textContent = `${Math.floor(min / 60) - 12}:${String(min % 60).padStart(2, '0')} p.m.`;
  }
  const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(luz); } };
  if (quieto) {
    // Sin animaciones: la calle queda fija, con los locales cerrados y los mensajes a la vista
    escena.style.height = 'auto';
  } else {
    addEventListener('scroll', pide, { passive: true });
    addEventListener('resize', pide);
    luz();
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(copiaNocturna));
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
  [$('.hero .cta'), escena, $('#para-ti .cta'), $('.fin .cta')].forEach((el) => el && mira.observe(el));

  // ------------------------------------------------ el ejemplo de noche se escribe solo, según el giro
  const demo = $('.demo');
  const msgs = $('.msgs');
  const otra = $('.otra');
  const selector = $('#demoGiro');
  const DEMOS = JSON.parse($('#demos').textContent);
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let vez = 0, visto = false;
  const pasos = () => $$('.noche li');
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const cumple = (m) => (m.dataset.ya || '').split(',').filter(Boolean).forEach((k) => pasos()[k].classList.add('ya'));
  async function platicar() {
    const yo = ++vez;
    const linea = [...msgs.children].filter((m) => !m.matches('.puntos'));
    $$('.puntos', msgs).forEach((d) => d.remove());
    otra.classList.remove('ve');
    linea.forEach((m) => m.classList.remove('ve'));
    pasos().forEach((l) => l.classList.remove('ya'));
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
      cumple(m);
    }
    otra.classList.add('ve');
  }
  ponDemo = (id) => {
    const d = Object.prototype.hasOwnProperty.call(DEMOS, id) && DEMOS[id];
    if (!d || selector.dataset.puesto === id) return;
    selector.value = selector.dataset.puesto = id;
    $('.noche .sub').textContent = d.sub;
    $('.noche ul').innerHTML = d.p.map(([t, x]) => `<li><b>${esc(t)}</b><span>${esc(x)}</span></li>`).join('');
    msgs.innerHTML = d.h;
    if (quieto) pasos().forEach((l) => l.classList.add('ya'));
    else if (visto) platicar();
  };
  selector.dataset.puesto = selector.value = 'estetica';
  if (miGiro) ponDemo(miGiro);
  selector.addEventListener('change', () => ponDemo(selector.value));
  if (quieto) { pasos().forEach((l) => l.classList.add('ya')); return; }
  demo.classList.add('anima');
  otra.addEventListener('click', platicar);
  const alVer = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { alVer.disconnect(); visto = true; platicar(); }
  }, { rootMargin: '0px 0px -30% 0px' });
  alVer.observe(msgs);
})();
