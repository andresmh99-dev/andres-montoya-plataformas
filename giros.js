/* ==========================================================================
   Nombre y giro del enlace /calle?negocio=Estética+Lupita
   Lo usan la calle (calle.js), el creador de enlaces (enlaces.html) y el Worker que
   dibuja la vista previa de WhatsApp (worker/index.js). Un solo lugar para las reglas:
   así la vista previa y la página siempre muestran el mismo local.
   ========================================================================== */
(function (g) {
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
  const IDS = ['estetica', 'consultorio', 'pizzeria', 'club', 'barberia', 'cafeteria', 'dentista', 'transportes', 'otro'];
  // Hasta 48 letras, sin cortar palabras a la mitad
  function nombre(crudo) {
    const s = String(crudo || '').normalize('NFC').replace(/\s+/g, ' ').trim();
    return s.length > 48 ? s.slice(0, 49).replace(/\s+\S*$/, '').slice(0, 48) : s;
  }
  const adivina = (n) => (GIROS.find(([, re]) => re.test(n.toLowerCase())) || ['otro'])[0];
  // Giro pedido a mano, o el que se adivina por el nombre
  const giro = (n, pedido) => (IDS.includes(pedido) ? pedido : n ? adivina(n) : '');
  // Dónde partir un nombre largo en dos renglones parejos
  function dosRenglones(txt) {
    const p = txt.split(' ');
    let mejor = [txt];
    for (let i = 1; i < p.length; i++) {
      const par = [p.slice(0, i).join(' '), p.slice(i).join(' ')];
      if (Math.max(par[0].length, par[1].length) < Math.max(...mejor.map((x) => x.length))) mejor = par;
    }
    return mejor;
  }
  g.AMKGiros = { IDS, nombre, adivina, giro, dosRenglones };
})(globalThis);
