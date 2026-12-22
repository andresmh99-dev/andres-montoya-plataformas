/* ==========================================================================
   Cotizador en PDF (#cotizador-holo). Lo usan las 3 portadas: index, calle y agenda.
   Necesita app.js (PLATFORMS, state y generateProposalPdf) cargado antes.
   ========================================================================== */
(function () {
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EXT_ICON = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';

  function animateNumber(el, targetNum, formatFn, duration = 260) {
    if (!el) return;
    if (el._animFrame) cancelAnimationFrame(el._animFrame);
    const prev = el.dataset.numVal;
    if (reducedMotion || prev === undefined) {
      el.dataset.numVal = String(targetNum);
      el.textContent = formatFn(targetNum);
      return;
    }
    const from = Number(prev);
    el.dataset.numVal = String(targetNum);
    if (!Number.isFinite(from) || from === targetNum) {
      el.textContent = formatFn(targetNum);
      return;
    }
    const startTime = performance.now();
    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (targetNum - from) * eased);
      el.textContent = formatFn(current);
      if (progress < 1) {
        el._animFrame = requestAnimationFrame(step);
      } else {
        el._animFrame = null;
        el.textContent = formatFn(targetNum);
      }
    }
    el._animFrame = requestAnimationFrame(step);
  }

  // Generador de PDF: se descarga solo cuando el visitante lo va a usar
  let jsPdfPromise = null;
  function loadJsPdf() {
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve();
    if (!jsPdfPromise) {
      jsPdfPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => { jsPdfPromise = null; reject(new Error('jsPDF no cargó')); };
        document.head.appendChild(s);
      });
    }
    return jsPdfPromise;
  }

  function initQuoter() {
    const platforms = window.PLATFORMS || [];
    const sel = document.getElementById('holoSelectPlatform');
    if (!sel || !platforms.length) return;

    sel.innerHTML = platforms
      .map((p, idx) => `<option value="${p.id}">0${idx + 1}. ${p.name.split('·')[0].trim()} (${p.displayDomain})</option>`)
      .join('');

    function syncGlobalState(p) {
      if (typeof state === 'object' && state) {
        state.selectedBasePlatformId = p.id;
        state.selectedAudienceKey = 'negocio';
        state.selectedAudienceMultiplier = 1;
        state.selectedAudienceLabel = 'Plan Mensual Todo Incluido';
        state.paymentMode = 'monthly';
      }
    }

    function updateQuote() {
      const p = platforms.find((x) => x.id === sel.value) || platforms[0];
      const realLink = p.liveUrl || p.livePreviewUrl || p.repoUrl;

      syncGlobalState(p);

      document.getElementById('holoQuoteTitle').textContent = p.name;
      const domEl = document.getElementById('holoQuoteDomain');
      domEl.innerHTML = `<span>${p.inDevelopment ? 'Ver demo en desarrollo' : p.displayDomain}</span> ${EXT_ICON}`;
      domEl.className = `domain-mono ${p.inDevelopment ? 'is-dev' : ''}`;
      domEl.href = realLink;
      document.getElementById('holoQuoteTime').textContent = p.timeEstimate;
      const hostNote = document.getElementById('holoQuoteHostingNote');

      const priceEl = document.getElementById('holoQuotePrice');
      document.getElementById('holoQuoteModeLabel').textContent = 'Plan Mensual Todo Incluido (MXN + IVA):';
      animateNumber(priceEl, p.monthlyFee, (v) => `$${v.toLocaleString('es-MX')} / mes`);
      document.getElementById('holoQuoteSub').textContent = `+ Costo inicial de $${p.setupFee.toLocaleString('es-MX')} MXN + IVA: mitad al arrancar y mitad cuando ya funciona. Plazo mínimo de 6 meses`;
      hostNote.innerHTML = `<strong>Todo incluido:</strong> Servidor, dominio .com, respaldos y hasta ${p.soporte} de soporte al mes`;
    }

    sel.addEventListener('change', updateQuote);

    const quoter = document.getElementById('cotizador-holo');
    const openQuoter = () => { quoter.open = true; };

    window.selectHoloQuote = function (id) {
      sel.value = id;
      updateQuote();
      openQuoter();
      document.getElementById('cotizador-holo').scrollIntoView({ behavior: 'smooth' });
    };

    document.getElementById('holoWaBtn').addEventListener('click', () => {
      const p = platforms.find((x) => x.id === sel.value) || platforms[0];
      const client = document.getElementById('holoClientName').value.trim() || 'Interesado';
      const priceTxt = `$${p.monthlyFee.toLocaleString('es-MX')} / mes + IVA, con costo inicial de $${p.setupFee.toLocaleString('es-MX')} + IVA`;
      const msg = `Hola Andrés, soy *${client}*.\n\nVi el catálogo de *AM Kortex* y me interesa cotizar:\n• Sistema: ${p.name} (${p.displayDomain})\n• Plan Mensual: ${priceTxt}\n\n¿Podemos platicar para adaptarlo a mi negocio?\n\n[Desde: cotizador${window.AMK_ORIGEN || ''}]`;
      window.open(`https://wa.me/524431433732?text=${encodeURIComponent(msg)}`, '_blank');
    });

    const mailBtn = document.getElementById('holoMailBtn');
    if (mailBtn) {
      mailBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        const p = platforms.find((x) => x.id === sel.value) || platforms[0];
        const client = document.getElementById('holoClientName').value.trim() || '';
        const priceTxt = `$${p.monthlyFee.toLocaleString('es-MX')} / mes + IVA, con costo inicial de $${p.setupFee.toLocaleString('es-MX')} + IVA`;
        const subject = `Cotización AM Kortex: ${p.name.split('·')[0].trim()}${client ? ' · ' + client : ''}`;
        const body =
          `Hola Andrés,\n\nMe interesa cotizar un sistema como ${p.name} (${p.displayDomain}).\n` +
          `Plan Mensual: ${priceTxt}\n` +
          `Empresa o negocio: ${client || '(escribe aquí)'}\n\n` +
          `Mi teléfono: \n¿Cuándo podemos platicar?\n`;
        if (window.trackCommercialEvent) {
          window.trackCommercialEvent('quote_email_click', 'Contact', { system: p.id, plan: 'mensual' });
        }
        window.location.href = `mailto:andresmh99@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      });
    }

    const pdfBtn = document.getElementById('holoPdfBtn');
    // Empieza a descargar el generador en cuanto el visitante se acerca al botón
    ['pointerenter', 'focus', 'touchstart'].forEach((ev) =>
      pdfBtn.addEventListener(ev, () => { loadJsPdf().catch(() => {}); }, { once: true, passive: true })
    );
    pdfBtn.addEventListener('click', () => {
      const p = platforms.find((x) => x.id === sel.value) || platforms[0];
      syncGlobalState(p);
      const label = pdfBtn.textContent;
      pdfBtn.disabled = true;
      pdfBtn.textContent = 'Preparando tu PDF…';
      loadJsPdf()
        .then(() => generateProposalPdf())
        .catch(() => alert('No se pudo cargar el generador de PDF. Revisa tu conexión e inténtalo de nuevo.'))
        .finally(() => {
          pdfBtn.disabled = false;
          pdfBtn.textContent = label;
        });
    });

    // Abrir el cotizador con un sistema ya elegido: ?sistema=<id>#cotizador-holo
    const preId = new URLSearchParams(window.location.search).get('sistema');
    if (preId && platforms.some((x) => x.id === preId)) sel.value = preId;
    if (window.location.hash === '#cotizador-holo') {
      openQuoter();
      quoter.scrollIntoView();
      // Al terminar de cargar, el contenido de arriba puede haber crecido
      window.addEventListener('load', () => quoter.scrollIntoView(), { once: true });
    }

    updateQuote();
  }

  // Botones "Cotizar en PDF" de las portadas calle y agenda
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cotizar]');
    if (!b) return;
    e.preventDefault();
    window.selectHoloQuote(b.dataset.cotizar);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initQuoter);
  else initQuoter();
})();
