/* ==========================================================================
   Calculadora "¿Cuánto te está costando no tenerlo?" (cual-me-conviene.html, #calculadora-impacto)
   Los precios salen de app.js. Los supuestos están en updateImpact() y en la nota al pie.
   ========================================================================== */
(function () {
  const TIER_INFO = window.TIER_INFO || [];
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  function initImpactCalculator() {
    const cRange = document.getElementById('roiClientsRange');
    const tRange = document.getElementById('roiTicketRange');
    const lRange = document.getElementById('roiLostRange');
    const tierBox = document.getElementById('roiTierOptions');
    if (!cRange || !tRange || !lRange || !tierBox) return;
    const IVA = 1.16;
    const fmt = (n) => Math.round(n).toLocaleString('es-MX');

    // Las opciones salen de los mismos precios que la sección de precios (app.js).
    const groups = new Map();
    (window.PLATFORMS || []).forEach((p) => {
      if (!groups.has(p.monthlyFee)) groups.set(p.monthlyFee, p);
    });
    const tiers = [...groups.values()]
      .sort((a, b) => a.monthlyFee - b.monthlyFee)
      .map((p, i) => ({ name: (TIER_INFO[i] || { name: p.name }).name, monthly: p.monthlyFee, setup: p.setupFee }));
    if (!tiers.length) return;
    let tierIdx = Math.min(2, tiers.length - 1);

    tierBox.innerHTML = tiers.map((tr, i) => `
      <label class="roi-tier-opt">
        <input type="radio" name="roiTier" value="${i}" ${i === tierIdx ? 'checked' : ''} />
        <span><strong>${tr.name}</strong><small>$${fmt(tr.monthly)}/mes + IVA</small></span>
      </label>`).join('');
    tierBox.addEventListener('change', (e) => {
      if (e.target && e.target.name === 'roiTier') { tierIdx = Number(e.target.value); updateImpact(); }
    });

    let lastMsg = '';
    function updateImpact() {
      const clientsPerWeek = Number(cRange.value);
      const avgTicket = Number(tRange.value);
      const lostPer100 = Number(lRange.value);
      const tier = tiers[tierIdx];
      document.getElementById('roiClientsVal').textContent = `${clientsPerWeek} / sem`;
      document.getElementById('roiTicketVal').textContent = `$${avgTicket.toLocaleString('es-MX')} MXN`;
      document.getElementById('roiLostVal').textContent = `${lostPer100} de 100`;
      // Supuestos (ver nota bajo la calculadora): ~4.3 semanas por mes, ~10 min ahorrados
      // por cita y el sistema recupera la mitad de los clientes que hoy se van.
      const perMonth = clientsPerWeek * 4.3;
      const hoursSaved = Math.round((perMonth * 10) / 60);
      const extraClients = Math.max(1, Math.round(perMonth * (lostPer100 / 100) * 0.5));
      const extraMoney = extraClients * avgTicket;
      const monthlyIva = tier.monthly * IVA;
      const setupIva = tier.setup * IVA;
      const net = extraMoney - monthlyIva;
      const breakEven = Math.max(1, Math.ceil(monthlyIva / avgTicket));
      animateNumber(document.getElementById('roiHoursSaved'), hoursSaved, (v) => `${v} hrs`);
      animateNumber(document.getElementById('roiExtraClients'), extraClients, (v) => `+${v}`);
      animateNumber(document.getElementById('roiExtraMoney'), extraMoney, (v) => `+$${v.toLocaleString('es-MX')}`);

      const max = Math.max(extraMoney, monthlyIva);
      document.getElementById('roiBarGain').style.width = `${Math.max(3, (extraMoney / max) * 100)}%`;
      document.getElementById('roiBarCost').style.width = `${Math.max(3, (monthlyIva / max) * 100)}%`;
      document.getElementById('roiBarGainVal').textContent = `$${fmt(extraMoney)}`;
      document.getElementById('roiBarCostVal').textContent = `$${fmt(monthlyIva)}`;

      const verdict = document.getElementById('roiVerdict');
      const main = document.getElementById('roiVerdictMain');
      const sub = document.getElementById('roiVerdictSub');
      verdict.classList.toggle('is-negative', net <= 0);
      if (net > 0) {
        const months = Math.max(1, Math.ceil(setupIva / net));
        main.innerHTML = `Se paga solo con <strong>${breakEven} ${breakEven === 1 ? 'cliente' : 'clientes'} al mes</strong> y te quedan unos <strong>$${fmt(net)} al mes</strong> después de pagarlo.`;
        sub.textContent = `El costo inicial ($${fmt(setupIva)} con IVA) lo recuperarías en ${months === 1 ? 'el primer mes' : `unos ${months} meses`}. Además ganas ${hoursSaved} horas al mes.`;
      } else {
        main.innerHTML = `Con estos números, los clientes recuperados <strong>todavía no cubren la mensualidad</strong>: necesitarías ${breakEven} al mes.`;
        sub.textContent = `Puede convenirte por las ${hoursSaved} horas al mes que ahorras, pero prefiero que lo platiquemos antes de que contrates.`;
      }

      lastMsg = `Hola Andrés, usé la calculadora de AM Kortex:\n` +
        `• Sistema: ${tier.name} ($${fmt(tier.monthly)}/mes + IVA)\n` +
        `• ${clientsPerWeek} citas o pedidos por semana, ticket de $${fmt(avgTicket)}\n` +
        `• Se me van ${lostPer100} de cada 100 por no contestar a tiempo\n` +
        `• Estimación: recupero ~$${fmt(extraMoney)} al mes\n` +
        `¿Lo platicamos?\n\n[Desde: calculadora]`;
      document.getElementById('roiWaBtn').href = `https://wa.me/524431433732?text=${encodeURIComponent(lastMsg)}`;
    }
    document.getElementById('roiWaBtn').addEventListener('click', () => {
      if (window.trackCommercialEvent) {
        window.trackCommercialEvent('roi_whatsapp_click', 'Lead', { tier: tiers[tierIdx].name });
      }
    });
    [cRange, tRange, lRange].forEach((r) => r.addEventListener('input', updateImpact));
    updateImpact();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initImpactCalculator);
  else initImpactCalculator();
})();
