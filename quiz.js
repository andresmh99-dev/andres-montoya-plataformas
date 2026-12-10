/* ==========================================================================
   "¿Cuál sistema me conviene?" — cuestionario de 3 preguntas (index.html, #cual-me-conviene)
   Suma puntos a cada sistema de app.js según las respuestas y recomienda el de más puntos.
   Para ajustar las recomendaciones, cambia los puntos en QUIZ_STEPS.
   ========================================================================== */
(function () {
  const WA_NUMBER = '524431433732';

  const QUIZ_STEPS = [
    {
      q: '¿Qué tipo de negocio tienes?',
      options: [
        { id: 'belleza', label: 'Spa, salón, barbería o estética', pts: { nailroomspa: 6 } },
        { id: 'salud', label: 'Consultorio: psicología, medicina, nutrición…', pts: { 'psicoterapia-conductual': 5, 'agenda-fenix': 2 } },
        { id: 'espacios', label: 'Rento consultorios, cabinas o espacios', pts: { 'agenda-fenix': 6 } },
        { id: 'restaurante', label: 'Restaurante, cafetería o venta de comida', pts: { 'lievitum-pizzalab': 6 } },
        { id: 'club', label: 'Club deportivo, academia o escuela', pts: { 'escalera-britania': 5, 'family-os': 2 } },
        { id: 'logistica', label: 'Transporte, logística o distribución', pts: { 'control-ops': 5, 'inlog-quoter': 3 } },
        { id: 'servicios', label: 'Empresa de servicios que cotiza', pts: { 'incubeit-landing': 4, 'inlog-quoter': 4 } }
      ]
    },
    {
      q: '¿Cuántas personas atienden a tus clientes?',
      options: [
        { id: 'solo', label: 'Solo yo', pts: { 'psicoterapia-conductual': 2, 'lievitum-pizzalab': 1, 'incubeit-landing': 1, 'family-os': 1 } },
        { id: 'equipo', label: 'De 2 a 5 personas', pts: { nailroomspa: 2, 'agenda-fenix': 1, 'escalera-britania': 1, 'inlog-quoter': 1 } },
        { id: 'grande', label: 'Más de 5 o varias sucursales', pts: { 'control-ops': 2, nailroomspa: 1, 'agenda-fenix': 1, 'escalera-britania': 1 } }
      ]
    },
    {
      q: '¿Qué es lo que más tiempo o dinero te quita hoy?',
      options: [
        { id: 'whatsapp', label: 'Contestar WhatsApp y agendar citas', pts: { nailroomspa: 3, 'psicoterapia-conductual': 2, 'agenda-fenix': 2 } },
        { id: 'pedidos', label: 'Tomar pedidos o pagar comisión a apps', pts: { 'lievitum-pizzalab': 3, nailroomspa: 1 } },
        { id: 'cotizar', label: 'Hacer cotizaciones a mano', pts: { 'inlog-quoter': 3, 'incubeit-landing': 3 } },
        { id: 'excel', label: 'Llevar el control en Excel o libreta', pts: { 'control-ops': 3, 'agenda-fenix': 2, 'escalera-britania': 2, 'family-os': 1 } },
        { id: 'seguimiento', label: 'Dar seguimiento a clientes, alumnos o embarques', pts: { 'control-ops': 2, 'escalera-britania': 2, 'family-os': 2, 'psicoterapia-conductual': 1 } }
      ]
    }
  ];

  const fmt = (n) => n.toLocaleString('es-MX');
  const shortName = (p) => p.name.split('·')[0].trim();

  function init() {
    const root = document.getElementById('quizRoot');
    const platforms = window.PLATFORMS || [];
    if (!root || !platforms.length) return;

    const answers = [];
    let step = 0;

    function track(name, extra) {
      if (window.trackCommercialEvent) window.trackCommercialEvent(name, 'Lead', extra || {});
    }

    function renderStep() {
      const s = QUIZ_STEPS[step];
      root.innerHTML = `
        <div class="quiz-progress" aria-hidden="true">
          ${QUIZ_STEPS.map((_, i) => `<span class="${i <= step ? 'is-on' : ''}"></span>`).join('')}
        </div>
        <p class="quiz-step-label">Pregunta ${step + 1} de ${QUIZ_STEPS.length}</p>
        <h3 class="quiz-q" tabindex="-1">${s.q}</h3>
        <div class="quiz-options" role="group" aria-label="${s.q}">
          ${s.options
            .map(
              (o, i) =>
                `<button type="button" class="quiz-option${answers[step] === i ? ' is-picked' : ''}" data-i="${i}">${o.label}</button>`
            )
            .join('')}
        </div>
        ${step > 0 ? '<button type="button" class="quiz-back">← Pregunta anterior</button>' : ''}
      `;
      root.querySelectorAll('.quiz-option').forEach((btn) =>
        btn.addEventListener('click', () => {
          answers[step] = Number(btn.dataset.i);
          answers.length = step + 1;
          if (step === 0) track('quiz_start', { business: QUIZ_STEPS[0].options[answers[0]].id });
          if (step < QUIZ_STEPS.length - 1) {
            step += 1;
            renderStep();
          } else {
            renderResult();
          }
          focusHeading();
        })
      );
      const back = root.querySelector('.quiz-back');
      if (back)
        back.addEventListener('click', () => {
          step -= 1;
          renderStep();
          focusHeading();
        });
    }

    function focusHeading() {
      const h = root.querySelector('.quiz-q, .quiz-result-name');
      if (h) h.focus({ preventScroll: true });
    }

    function score() {
      const totals = {};
      answers.forEach((ai, si) => {
        const pts = QUIZ_STEPS[si].options[ai].pts;
        Object.keys(pts).forEach((id) => (totals[id] = (totals[id] || 0) + pts[id]));
      });
      // Empate: gana el que más puntos sacó en la primera pregunta (tipo de negocio)
      const first = QUIZ_STEPS[0].options[answers[0]].pts;
      return Object.keys(totals)
        .sort((a, b) => totals[b] - totals[a] || (first[b] || 0) - (first[a] || 0))
        .map((id) => ({ p: platforms.find((x) => x.id === id), pts: totals[id] }))
        .filter((r) => r.p);
    }

    function renderResult() {
      const ranked = score();
      const best = ranked[0];
      const alt = ranked[1] && ranked[1].pts >= best.pts * 0.6 ? ranked[1].p : null;
      const p = best.p;
      const labels = answers.map((ai, si) => QUIZ_STEPS[si].options[ai].label.toLowerCase());
      const msg =
        `Hola Andrés, contesté el cuestionario de AM Kortex.\n` +
        `• Negocio: ${labels[0]}\n• Equipo: ${labels[1]}\n• Lo que más me cuesta: ${labels[2]}\n\n` +
        `Me recomendó *${shortName(p)}* ($${fmt(p.monthlyFee)}/mes + IVA, con costo inicial de $${fmt(p.setupFee)} + IVA). ` +
        `¿Lo vemos en una demo de 15 minutos?\n\n[Desde: cuestionario]`;

      root.innerHTML = `
        <div class="quiz-progress" aria-hidden="true">${QUIZ_STEPS.map(() => '<span class="is-on"></span>').join('')}</div>
        <p class="quiz-step-label">Te recomiendo</p>
        <div class="quiz-result">
          <div class="quiz-result-main">
            <h3 class="quiz-result-name" tabindex="-1">${p.name}</h3>
            <p class="quiz-result-pitch">${p.shortPitch || p.tagline || ''}</p>
            <ul class="quiz-result-facts">
              <li><strong>$${fmt(p.monthlyFee)}/mes</strong> + IVA, todo incluido</li>
              <li>Costo inicial de <strong>$${fmt(p.setupFee)}</strong> + IVA</li>
              <li>Listo en <strong>${p.timeEstimate}</strong>${p.inDevelopment ? ' · demo en desarrollo' : ''}</li>
            </ul>
          </div>
          <div class="quiz-result-actions">
            <a class="btn btn-primary" id="quizWaBtn" target="_blank" rel="noopener"
               href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}">Platicarlo por WhatsApp</a>
            <button type="button" class="btn btn-secondary" id="quizLiveBtn">Verlo funcionando</button>
            <button type="button" class="btn btn-secondary" id="quizQuoteBtn">Cotizarlo en PDF</button>
          </div>
        </div>
        ${alt ? `<p class="quiz-alt">También te puede servir: <button type="button" class="quiz-link" id="quizAltBtn">${alt.name}</button></p>` : ''}
        <button type="button" class="quiz-back" id="quizRestart">↺ Volver a empezar</button>
      `;
      track('quiz_complete', { system: p.id, business: QUIZ_STEPS[0].options[answers[0]].id });

      root.querySelector('#quizWaBtn').addEventListener('click', () => track('quiz_whatsapp', { system: p.id }));
      root.querySelector('#quizLiveBtn').addEventListener('click', () => window.openVfxLightbox && window.openVfxLightbox(p.id, 'live'));
      root.querySelector('#quizQuoteBtn').addEventListener('click', () => window.selectHoloQuote && window.selectHoloQuote(p.id));
      const altBtn = root.querySelector('#quizAltBtn');
      if (altBtn) altBtn.addEventListener('click', () => window.openVfxLightbox && window.openVfxLightbox(alt.id, 'live'));
      root.querySelector('#quizRestart').addEventListener('click', () => {
        answers.length = 0;
        step = 0;
        renderStep();
        focusHeading();
      });
    }

    renderStep();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
