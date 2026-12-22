// Página /enlaces: arma el enlace de la calle y el mensaje de WhatsApp para cada negocio.
(function () {
  const $ = (id) => document.getElementById(id);
  const { nombre: recorta, adivina } = window.AMKGiros;
  // Lo que cada giro vería resuelto. Solo cosas que el sistema de ese giro ya hace.
  const QUE = {
    estetica: 'se contestarían y agendarían solas las citas que te piden cuando ya cerraste',
    barberia: 'se agendarían solos los cortes que te piden por WhatsApp mientras trabajas',
    consultorio: 'tus pacientes pedirían su consulta en línea y recibirían su recordatorio, sin llamarte',
    dentista: 'tus pacientes pedirían su cita en línea y recibirían su recordatorio, sin llamarte',
    pizzeria: 'tus clientes verían tu menú con fotos y te pedirían directo por WhatsApp, sin comisión',
    cafeteria: 'tus clientes verían tu menú con fotos y te pedirían directo por WhatsApp, sin comisión',
    club: 'tus jugadores registrarían sus partidos y la tabla de posiciones se calcularía sola',
    transportes: 'tus clientes verían dónde va su embarque sin tener que llamarte',
    otro: 'se atenderían los clientes que te buscan cuando ya cerraste'
  };
  const CLAVE = 'amk-enlaces';
  let aMano = false;

  const liga = (n, g) => {
    const q = new URLSearchParams();
    if (n) q.set('negocio', n);
    // El giro solo se agrega si el nombre no lo dice
    if (!n || adivina(n) !== g) q.set('giro', g);
    return `https://amkortex.com/calle?${q}`;
  };
  const texto = (n, g) => `Hola, soy Andrés Montoya, de Morelia. ${n ? `Le puse el nombre de ${n} a esta calle` : 'Hice esta calle'} para que veas cómo ${QUE[g]}:\n\n${liga(n, g)}\n\nSi te interesa, te lo enseño funcionando en 15 minutos. Es gratis y sin compromiso.`;

  let espera;
  function pinta() {
    const n = recorta($('negocio').value);
    if (!aMano) $('giro').value = n ? adivina(n) : 'estetica';
    const g = $('giro').value, u = liga(n, g);
    $('nota').textContent = n && !aMano ? (g === 'otro' ? '(no lo adiviné: elígelo tú)' : '(lo adiviné por el nombre)') : '';
    $('mensaje').value = texto(n, g);
    $('tit').textContent = n ? `${n} ya cerró. Sus clientes siguen escribiendo.` : 'Que ningún cliente se te escape | AM Kortex';
    $('enlace').textContent = $('enlace').href = u;
    // "Ver la página" abre este mismo sitio, para poder probarla antes de publicar
    $('abrir').href = u.replace('https://amkortex.com', '');
    clearTimeout(espera);
    espera = setTimeout(() => {
      $('img').src = n ? `/og/calle.png?${new URLSearchParams({ negocio: n, giro: g })}&v=1` : '/assets/og-calle.jpg?v=2';
      $('img').alt = n ? `La calle con el letrero de ${n}` : 'La calle de AM Kortex';
    }, 350);
  }

  const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { return []; } };
  function guarda(l) { try { localStorage.setItem(CLAVE, JSON.stringify(l.slice(0, 100))); } catch (e) {} lista(); }
  function apunta() {
    const n = recorta($('negocio').value), g = $('giro').value;
    if (n) guarda([{ n, g, f: Date.now() }, ...lee().filter((x) => x.n !== n)]);
  }
  function lista() {
    const l = lee();
    $('lista').hidden = !l.length;
    const ul = $('lista').querySelector('ul');
    ul.textContent = '';
    l.forEach((x) => {
      const li = document.createElement('li'), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
      b.textContent = x.n;
      s.textContent = new Date(x.f).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });
      d.append(b, s);
      const usar = document.createElement('button'), quitar = document.createElement('button');
      usar.textContent = 'Usar'; quitar.textContent = 'Quitar';
      usar.setAttribute('aria-label', `Usar ${x.n}`); quitar.setAttribute('aria-label', `Quitar ${x.n}`);
      usar.onclick = () => { $('negocio').value = x.n; aMano = true; $('giro').value = x.g; pinta(); scrollTo({ top: 0 }); };
      quitar.onclick = () => guarda(lee().filter((y) => y.n !== x.n));
      li.append(d, usar, quitar);
      ul.appendChild(li);
    });
  }

  const avisa = (t) => { $('aviso').textContent = t; };
  async function copia(t, ok) {
    try { await navigator.clipboard.writeText(t); avisa(ok); apunta(); }
    catch (e) { $('mensaje').focus(); $('mensaje').select(); avisa('No pude copiar. Mantén presionado el texto y cópialo.'); }
  }
  $('negocio').addEventListener('input', () => { aMano = false; avisa(''); pinta(); });
  $('giro').addEventListener('change', () => { aMano = true; pinta(); });
  $('copiaMsj').onclick = () => copia($('mensaje').value, 'Mensaje copiado.');
  $('copiaLiga').onclick = () => copia($('enlace').href, 'Enlace copiado.');
  $('f').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = $('tel').value.replace(/\D/g, '');
    if (t && t.length !== 10 && !(t.length === 12 && t.startsWith('52'))) { avisa('Revisa el teléfono: deben ser 10 dígitos.'); $('tel').focus(); return; }
    avisa('');
    apunta();
    window.open(`https://wa.me/${t ? (t.length === 10 ? '52' + t : t) : ''}?text=${encodeURIComponent($('mensaje').value)}`, '_blank', 'noopener');
  });
  pinta();
  lista();
})();
