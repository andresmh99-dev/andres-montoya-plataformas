/* ==========================================================================
   Tres portadas, un solo sitio: / (original), /calle y /agenda.
   Quien entra por una portada ve las páginas internas con ese mismo estilo, y sus
   mensajes de WhatsApp dicen de qué diseño vienen. También funciona con un enlace
   directo: /sistemas-de-citas-y-agendas?estilo=agenda
   Va en <head> sin defer para que la página no parpadee con otro color.
   ========================================================================== */
(function () {
  var ESTILOS = {
    calle: 'family=Gabarito:wght@500;600;700;800&family=Figtree:wght@400;500;600;700',
    agenda: 'family=Besley:wght@500;600;700&family=Libre+Franklin:wght@400;500;600;700'
  };
  var root = document.documentElement;
  var portada = root.getAttribute('data-portada');
  var pedido = new URLSearchParams(location.search).get('estilo');
  var estilo = portada || pedido;
  // La sesión solo recuerda el estilo; si está bloqueada, lo lleva el enlace (?estilo=)
  try {
    if (estilo) sessionStorage.setItem('amk-estilo', estilo);
    else estilo = sessionStorage.getItem('amk-estilo');
  } catch (e) {}
  if (!Object.prototype.hasOwnProperty.call(ESTILOS, estilo)) return;

  window.AMK_ORIGEN = ' · diseño ' + estilo;
  if (!portada) {
    root.setAttribute('data-estilo', estilo);
    var f = document.createElement('link');
    f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?' + ESTILOS[estilo] + '&display=swap';
    document.head.appendChild(f);
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.content = '#ffffff';
  }

  function ajustar(a) {
    var href = a.getAttribute('href');
    if (!href) return;
    if (href.indexOf('https://wa.me/') === 0) {
      var u = new URL(href);
      var t = u.searchParams.get('text') || '';
      if (t.indexOf('· diseño') < 0) {
        t = t.replace(/\[Desde: ([^\]]*)\]/, '[Desde: $1' + window.AMK_ORIGEN + ']');
        a.href = 'https://wa.me' + u.pathname + '?text=' + encodeURIComponent(t);
      }
      return;
    }
    if (href.charAt(0) === '#' || a.origin !== location.origin) return;
    if (a.pathname === '/' || a.pathname === '/index.html') {
      a.href = '/' + estilo + a.search + a.hash;
    } else if (/^\/(sistemas-|renders-|recorrido-360|cual-me-conviene|aviso-de-privacidad)/.test(a.pathname) && a.search.indexOf('estilo=') < 0) {
      a.href = a.pathname + '?estilo=' + estilo + a.hash;
    }
  }
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('a[href]').forEach(ajustar);
  });
  // Enlaces que aparecen después (cuestionario, calculadora, visor)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a) ajustar(a);
  }, true);
})();
