/* ==========================================================================
   "Así lo vive tu cliente en WhatsApp" (index.html, #asi-lo-vive-tu-cliente)
   Reproduce una conversación de ejemplo cuando la sección entra en pantalla.
   Para cambiar la conversación, edita SCRIPT: cada paso es un mensaje, un
   separador de día o una pausa. "step" ilumina el punto de la lista de la izquierda.
   ========================================================================== */
(function () {
  // Sigue lo que hace de verdad el asistente de Nail Room: ofrece horarios libres, pide confirmar
  // el resumen, agenda, y la víspera a las 9:00 manda el recordatorio con Confirmar / Cancelar.
  const SCRIPT = [
    { type: 'day', text: 'Martes · 11:48 p.m.', step: 1 },
    { type: 'voice', from: 'client', dur: '0:06', transcript: '“Hola, ¿tienen lugar el viernes para uñas en gel?”', time: '11:48 p.m.' },
    { type: 'msg', from: 'bot', text: '¡Hola, Mariana! El viernes tengo libre para uñas en gel:', chips: ['10:00', '12:30', '5:00 p.m.'], time: '11:48 p.m.', step: 2 },
    { type: 'pick', chip: '12:30' },
    { type: 'msg', from: 'client', text: '12:30', time: '11:49 p.m.' },
    { type: 'msg', from: 'bot', text: 'Uñas en gel con Karla, viernes 12:30 p.m. ¿La agendo?', chips: ['Sí, agendar', 'Otro horario'], time: '11:49 p.m.', step: 3 },
    { type: 'pick', chip: 'Sí, agendar' },
    { type: 'msg', from: 'client', text: 'Sí, agendar', time: '11:50 p.m.' },
    { type: 'toast' },
    { type: 'msg', from: 'bot', text: 'Listo, tu cita quedó agendada. ¡Te esperamos!', time: '11:50 p.m.' },
    { type: 'day', text: 'Jueves · 9:00 a.m.', step: 4 },
    { type: 'msg', from: 'bot', text: '¡Hola, Mariana! Te recordamos tu cita de uñas en gel mañana viernes a las 12:30 p.m. ¿Nos confirmas tu asistencia?', chips: ['Confirmar', 'Cancelar'], time: '9:00 a.m.' },
    { type: 'pick', chip: 'Confirmar' },
    { type: 'msg', from: 'client', text: 'Confirmar', time: '9:04 a.m.' },
    { type: 'msg', from: 'bot', text: '¡Gracias! Nos vemos mañana.', time: '9:04 a.m.' }
  ];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function init() {
    const section = document.getElementById('asi-lo-vive-tu-cliente');
    const chat = document.getElementById('waDemoChat');
    const steps = document.getElementById('waDemoSteps');
    const toast = document.getElementById('waDemoToast');
    const replay = document.getElementById('waDemoReplay');
    const status = document.getElementById('waDemoStatus');
    if (!section || !chat || !steps) return;

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timers = [];
    let running = false;

    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

    function setStep(n) {
      steps.querySelectorAll('li').forEach((li) => {
        const s = Number(li.dataset.step);
        li.classList.toggle('is-active', s === n);
        li.classList.toggle('is-done', s < n);
      });
    }

    function scrollChat() {
      chat.scrollTop = chat.scrollHeight;
    }

    function bubbleHtml(item) {
      const time = item.time ? `<span class="wa-time">${esc(item.time)}${item.from === 'client' ? ' <span class="wa-ticks">✓✓</span>' : ''}</span>` : '';
      if (item.type === 'voice') {
        const bars = Array.from({ length: 22 }, (_, i) => `<i style="height:${30 + ((i * 37) % 60)}%"></i>`).join('');
        return `<div class="wa-voice"><span class="wa-play" aria-hidden="true"></span><span class="wa-wave">${bars}</span><span class="wa-dur">${esc(item.dur)}</span></div>
          <div class="wa-transcript">${esc(item.transcript)}</div>${time}`;
      }
      const chips = item.chips ? `<div class="wa-chips">${item.chips.map((c) => `<span class="wa-chip" data-chip="${esc(c)}">${esc(c)}</span>`).join('')}</div>` : '';
      const btn = item.button ? `<span class="wa-pay">${esc(item.button)}</span>` : '';
      return `<div class="wa-text">${esc(item.text)}</div>${btn}${time}${chips}`;
    }

    function addNode(item) {
      if (item.step) setStep(item.step);
      if (item.type === 'day') {
        chat.insertAdjacentHTML('beforeend', `<div class="wa-day"><span>${esc(item.text)}</span></div>`);
      } else if (item.type === 'pick') {
        const chips = chat.querySelectorAll(`.wa-chip[data-chip="${CSS.escape(item.chip)}"]`);
        if (chips.length) chips[chips.length - 1].classList.add('is-picked');
      } else if (item.type === 'toast') {
        if (toast) toast.classList.add('is-visible');
      } else {
        chat.insertAdjacentHTML('beforeend', `<div class="wa-bubble is-${item.from}">${bubbleHtml(item)}</div>`);
      }
      scrollChat();
    }

    function reset() {
      clearTimers();
      chat.innerHTML = '';
      if (toast) toast.classList.remove('is-visible');
      if (replay) replay.hidden = true;
      if (status) status.textContent = 'en línea';
      setStep(0);
    }

    function showAll() {
      reset();
      SCRIPT.forEach(addNode);
      setStep(5);
      chat.scrollTop = 0;
    }

    function play() {
      reset();
      running = true;
      let t = 400;
      SCRIPT.forEach((item) => {
        if (item.from === 'bot') {
          later(() => {
            if (status) status.textContent = 'escribiendo…';
            chat.insertAdjacentHTML('beforeend', '<div class="wa-bubble is-bot wa-typing"><i></i><i></i><i></i></div>');
            scrollChat();
          }, t);
          t += 1100;
          later(() => {
            const typing = chat.querySelector('.wa-typing');
            if (typing) typing.remove();
            if (status) status.textContent = 'en línea';
            addNode(item);
          }, t);
          t += 1300;
        } else if (item.type === 'pick') {
          later(() => addNode(item), t);
          t += 650;
        } else if (item.type === 'day') {
          later(() => addNode(item), t);
          t += 900;
        } else if (item.type === 'toast') {
          later(() => addNode(item), t);
          t += 900;
        } else {
          later(() => addNode(item), t);
          t += 1200;
        }
      });
      later(() => {
        running = false;
        setStep(5);
        if (replay) replay.hidden = false;
      }, t + 400);
    }

    if (replay) replay.addEventListener('click', () => { if (!running) play(); });

    if (reduced || !('IntersectionObserver' in window)) {
      showAll();
      return;
    }

    // Muestra la conversación completa de inicio (por si no hay animación) y la
    // reproduce desde cero la primera vez que la sección se ve en pantalla.
    showAll();
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        play();
      }
    }, { threshold: 0.35 });
    io.observe(chat);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
