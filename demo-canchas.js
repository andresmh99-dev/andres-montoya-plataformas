/* Demo para canchas de fútbol (/demo-canchas). Todo es inventado y vive en este navegador: no se manda nada a ningún lado. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), KEY = 'demo-canchas-v2', TEL = '524431433732';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0'), $$ = n => '$' + Math.round(n).toLocaleString('es-MX');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const DN = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], DL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const hoy = new Date(), DIAS = Array.from({ length: 7 }, (_, i) => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i, 12));
  const horas = i => { const g = DIAS[i].getDay(), a = g === 0 || g === 6 ? 8 : 16; return Array.from({ length: 23 - a }, (_, k) => a + k); };
  const hr = h => (h > 12 ? h - 12 : h) + (h < 12 ? ' am' : ' pm'), diaT = i => i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + DL[DIAS[i].getDay()] + ' ' + DIAS[i].getDate();
  const pasada = (i, h) => i === 0 && h <= new Date().getHours();
  const EQ = ['Real Cuates', 'Atlético Sillón', 'Inter de la Esquina', 'Puro Domingo', 'La Oficina FC', 'Los Primos', 'Once Desvelados', 'Rayo Lento', 'Galácticos de la 5', 'Los Cuñados', 'Sporting Botana', 'Banda del Recreo', 'Los de Contabilidad', 'Tiro al Poste', 'Unión Chanclas', 'Barrio Alto', 'Los Suplentes', 'La Prórroga', 'Sin Portero FC', 'Los Zurdos', 'Pata de Palo', 'Los del Taller', 'Tercer Tiempo', 'Medio Pulmón', 'Los Ingenieros', 'La Vieja Guardia', 'Cascarita FC', 'Los Tocayos', 'Real Madrugada', 'Los Maestros', 'Fuera de Lugar', 'La Porra', 'Los Reservas', 'Balón Ponchado', 'Los de la Cuadra', 'Autogol FC', 'Los Contadores', 'Sudor y Tacos', 'Los Panaderos', 'Doble Turno'];
  // Grupos con hora fija: [día, hora, equipo, semanas]. Van en la cancha 1.
  const FIJOS = [[1, 21, 'Los Compadres', 9], [2, 21, 'Deportivo Retache', 6], [3, 20, 'Los Vecinos', 4], [5, 20, 'Dínamo del Barrio', 12], [6, 21, 'Los Veteranos', 7]], JUG = ['Abel', 'Beto', 'Chuy', 'Dany', 'Edgar', 'Fer', 'Gabo', 'Hugo', 'Iván', 'Javi', 'Kike', 'Lalo', 'Memo', 'Nacho'], NIV = [4, 3, 5, 2, 3, 4, 3, 5, 2, 4, 3, 3, 4, 2];
  const CUPO = 14;
  let st, vista = 'jug', jd = 0, cd = 0, llenando = 0;

  /* ---------- datos ---------- */
  const q = new URLSearchParams(location.search), num = (v, a, b, d) => { v = Math.round(+v); return v >= a && v <= b ? v : d; };
  const deUrl = () => ({ nom: (q.get('cancha') || '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Tu cancha', n: num(q.get('canchas'), 1, 5, 3), p: num(q.get('precio'), 100, 3000, 400) });
  const precio = h => h < 18 ? Math.round(st.p * .875 / 10) * 10 : st.p, K = (i, h, c) => iso(DIAS[i]) + '|' + h + '|' + c;
  const idx = k => { const [d, h, c] = k.split('|'); return { i: DIAS.findIndex(x => iso(x) === d), h: +h, c: +c }; };
  function semilla(cfg) {
    let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    st = { ...cfg, dia: iso(DIAS[0]), a: {}, g: null, pasos: {} };
    DIAS.forEach((_, i) => { const usados = new Set(); horas(i).forEach(h => {
      for (let c = 0; c < cfg.n; c++) {
        const finde = horas(i)[0] === 8, pr = h >= 19 && h <= 21 ? .74 : h === 18 || h === 22 ? .5 : finde && h < 13 ? .6 : .2, r = rnd(), e0 = Math.floor(rnd() * EQ.length); let e = e0;
        if (r > pr) continue;
        while (usados.has(e) && (e = (e + 1) % EQ.length) !== e0);
        usados.add(e); st.a[K(i, h, c)] = { e: EQ[e], f: 0, s: 'ok', pg: pasada(i, h) ? 2 : 1 };
      }
    }); });
    for (const [i, h, e, f] of FIJOS) st.a[K(i, h, 0)] = { e, f, s: 'ok', pg: 1 };
    st.a[K(1, 20, 0)] = { e: 'Talacha FC', f: 0, s: 'pend', pg: 0 };
    st.a[K(1, 21, 0)].m = 1;
    delete st.a[K(1, 21, 1)]; delete st.a[K(2, 20, cfg.n - 1)];
    st.a[K(2, horas(2)[0], 0)] = { e: 'Mantenimiento', s: 'blo' };
    st.g = { k: K(1, 21, 0), yo: '', j: JUG.slice(0, 10).map((_, n) => n), eq: null };
    guarda();
  }
  const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
  function carga() {
    const u = deUrl(); let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (o && o.dia === iso(DIAS[0]) && o.a && o.g && (!q.has('cancha') && !q.has('canchas') && !q.has('precio') || o.nom === u.nom && o.n === u.n && o.p === u.p)) st = o; else semilla(u);
  }
  const paso = n => { st.pasos[n] = 1; guarda(); };

  /* ---------- pantallas ---------- */
  const ocup = i => { const t = horas(i).length * st.n; let o = 0; for (const k in st.a) if (k.startsWith(iso(DIAS[i])) && st.a[k].s !== 'blo') o++; return Math.round(o / t * 100); };
  const dias = (sel, a, barra) => DIAS.map((d, i) => `<button type="button" data-a="${a}" data-i="${i}" aria-pressed="${i === sel}" aria-label="${DL[d.getDay()]} ${d.getDate()}${barra ? `, ${ocup(i)} por ciento ocupado` : ''}">${i ? DN[d.getDay()] : 'Hoy'}<b>${d.getDate()}</b>${barra ? `<u style="--o:${ocup(i)}%"></u>` : ''}</button>`).join('');
  function pintaDias(el, html) { const x = el.scrollLeft; el.innerHTML = html; el.scrollLeft = x; }
  function jugador() {
    pintaDias($('#jd'), dias(jd, 'jd'));
    const hs = horas(jd).filter(h => !pasada(jd, h));
    $('#jh').innerHTML = hs.length ? hs.map(h => `<div class="hora"><div><b>${hr(h)}</b><small>${$$(precio(h))}</small></div><div class="cs">${Array.from({ length: st.n }, (_, c) => {
      const o = st.a[K(jd, h, c)], n = `Cancha ${c + 1}`;
      return o ? o.m ? `<button type="button" class="mia" data-a="mia" data-k="${K(jd, h, c)}">${o.s === 'pend' ? 'Por confirmar' : 'Tu hora'}</button>` : `<button type="button" disabled aria-label="${n} ocupada">Ocupada</button>` : `<button type="button" data-a="apartar" data-k="${K(jd, h, c)}" aria-label="Apartar ${n} a las ${hr(h)}">${n}</button>`;
    }).join('')}</div></div>`).join('') : '<p class="vacio">Hoy ya no quedan horas. Elige otro día.</p>';
  }
  const sinEq = () => st.g.j.length + (st.g.yo === 'si' ? 1 : 0);
  function grupo() {
    const g = st.g, o = st.a[g.k], el = $('#gb');
    if (!o) { el.innerHTML = '<p class="vacio">La cancha canceló esta hora. Aparta otra para armar tu reta.</p><button class="btn p" type="button" data-v="jug">Apartar otra hora</button>'; return; }
    const { i, h, c } = idx(g.k), n = sinEq(), cu = precio(h) / Math.max(1, n), lista = [...(g.yo === 'si' ? [{ n: 'Tú', yo: 1 }] : []), ...g.j.map(x => ({ n: JUG[x] }))];
    el.innerHTML = `<div class="partido"><b>${esc(o.e)}</b><span>${diaT(i)[0].toUpperCase() + diaT(i).slice(1)}, ${hr(h)} · cancha ${c + 1}${o.f ? ' · hora fija' : ''}</span><div class="barra"><i style="--o:${Math.min(100, n / CUPO * 100)}%"></i></div><span>${n >= CUPO ? 'Lista llena' : `Van ${n} de ${CUPO}`} · ${n ? `les toca de ${$$(Math.ceil(cu))}` : 'todavía nadie'}</span></div>
<div class="seg"><button type="button" data-a="yo" data-x="si" aria-pressed="${g.yo === 'si'}">Voy</button><button type="button" data-a="yo" data-x="no" aria-pressed="${g.yo === 'no'}">Esta vez no</button></div>
${o.s === 'pend' ? '<p class="vacio">La cancha está revisando tu anticipo. Mientras, ve juntando gente.</p>' : ''}
<div class="bts">${n < CUPO ? '<button class="btn" type="button" data-a="llenar">Ver cómo se llena</button>' : ''}<button class="btn" type="button" data-a="invitar">Mandar al WhatsApp</button>${n >= 6 ? '<button class="btn p" type="button" data-a="equipos">Hacer equipos</button>' : ''}</div>
${g.eq ? `<h3>Equipos parejos</h3><div class="eqs">${g.eq.map((e, x) => `<div><b>${x ? 'Con casaca' : 'Sin casaca'}</b><ul>${e.map(n => `<li>${n}</li>`).join('')}</ul></div>`).join('')}</div>` : ''}
<h3>Quién va</h3><ul>${lista.map((p, x) => `<li class="fila"><span class="num" style="flex:none">${x + 1}</span><span><b>${p.n}</b></span></li>`).join('') || '<li class="vacio">Sé el primero: toca “Voy”.</li>'}</ul>`;
  }
  function cancha() {
    pintaDias($('#cd'), dias(cd, 'cd', 1));
    const pre = iso(DIAS[cd]) + '|', hs = horas(cd); let oc = 0, cob = 0, falta = 0, vac = 0;
    for (const h of hs) for (let c = 0; c < st.n; c++) { const o = st.a[K(cd, h, c)], p = precio(h); if (!o) { if (!pasada(cd, h)) vac += p; } else if (o.s !== 'blo') { oc++; const g = o.pg === 2 ? p : o.pg === 1 ? p / 2 : 0; cob += g; falta += p - g; } }
    const pend = Object.keys(st.a).filter(k => st.a[k].s === 'pend').sort(), fijos = {};
    for (const k in st.a) if (st.a[k].f && !fijos[st.a[k].e]) fijos[st.a[k].e] = { ...st.a[k], ...idx(k) };
    $('#nb').textContent = pend.length || '';
    $('#cb').innerHTML = `${pend.length ? `<h3>Anticipos por confirmar</h3><ul class="pend">${pend.map(k => { const o = st.a[k], { i, h, c } = idx(k); return `<li><b>${esc(o.e)}</b><p>${diaT(i)[0].toUpperCase() + diaT(i).slice(1)}, ${hr(h)} · cancha ${c + 1} · mandó ${$$(precio(h) / 2)}</p><div class="bts"><button class="btn p" type="button" data-a="conf" data-k="${k}">Sí me llegó</button><button class="btn" type="button" data-a="nolleg" data-k="${k}">No me llegó</button></div></li>`; }).join('')}</ul>` : ''}
<div class="nums"><div><b>${oc} de ${hs.length * st.n}</b><span>horas ocupadas</span></div><div><b>${$$(cob)}</b><span>ya cobrado</span></div><div><b>${$$(falta)}</b><span>por cobrar</span></div><div><b>${$$(vac)}</b><span>en horas vacías</span></div></div>
${vac ? '<div class="bts"><button class="btn" type="button" data-a="ofrecer">Ofrecer las horas vacías</button></div>' : ''}
<h3>Agenda ${cd < 2 ? 'de ' + diaT(cd) : 'del ' + diaT(cd).slice(3)}</h3><div class="tabla" style="--n:${st.n}"><table><thead><tr><th scope="col"><span aria-label="Hora"></span></th>${Array.from({ length: st.n }, (_, c) => `<th scope="col">Cancha ${c + 1}</th>`).join('')}</tr></thead><tbody>${hs.map(h => `<tr><th scope="row">${hr(h)}</th>${Array.from({ length: st.n }, (_, c) => { const o = st.a[pre + h + '|' + c], pa = pasada(cd, h); return `<td><button type="button" data-a="celda" data-k="${pre + h + '|' + c}" class="${!o ? 'L' : o.s === 'blo' ? 'B' : o.s === 'pend' ? 'P' : 'O'}${pa ? ' X' : ''}"${pa && !o ? ' disabled' : ''}><span>${o ? esc(o.e) : pa ? 'Vacía' : 'Libre'}</span></button></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
<div class="clave"><span style="--k:var(--pasto)">Confirmada</span><span style="--k:var(--casaca)">Por confirmar</span><span style="--k:#fff">Libre</span><span style="--k:#d2dbd5">Cerrada</span></div>
<h3>Grupos con hora fija</h3><ul>${Object.values(fijos).sort((a, b) => b.f - a.f).map(o => `<li class="fila"><span><b>${esc(o.e)}</b><small>${DL[DIAS[o.i].getDay()]}, ${hr(o.h)} · cancha ${o.c + 1}</small></span><em>${o.f === 1 ? 'nuevo' : o.f + ' semanas'}</em></li>`).join('') || '<li class="vacio">Todavía ninguno.</li>'}</ul>`;
  }
  function pinta() {
    $('#nom').textContent = st.nom; $('#lema').textContent = `${st.n === 1 ? '1 cancha' : st.n + ' canchas'} · desde ${$$(precio(16))} la hora`;
    const G = [['ap', 'jug', 'Aparta', ' una hora'], ['co', 'can', 'Confirma', ' el anticipo'], ['ll', 'gru', 'Llena', ' la reta']];
    $('#guia').innerHTML = G.map(([p, v, t, r], n) => `<li class="${st.pasos[p] ? 'ok' : ''}"><button type="button" data-v="${v}"><i>${st.pasos[p] ? '✓' : n + 1}</i><span>${t}<small>${r}</small></span></button></li>`).join('');
    jugador(); grupo(); cancha();
    document.querySelectorAll('nav [data-v]').forEach(b => b.setAttribute('aria-current', b.dataset.v === vista));
    for (const v of ['jug', 'gru', 'can']) $('#v-' + v).classList.toggle('on', v === vista);
    $('#wa').href = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent('Hola Andrés, vi el demo para canchas' + (st.nom !== 'Tu cancha' ? ' con el nombre de ' + st.nom : '') + ' y me interesa.');
  }
  function ir(v) { vista = v; pinta(); const s = $('#v-' + v), y = s.getBoundingClientRect().top + scrollY - 8; scrollTo({ top: matchMedia('(max-width:1079px)').matches ? Math.min(y, scrollY > y ? y : Math.max(scrollY, y)) : 0 }); }

  /* ---------- ventanas ---------- */
  const dlg = $('#dlg'); let tt;
  const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3200); };
  const abre = h => { dlg.innerHTML = '<button class="cerrar" type="button" data-a="x" aria-label="Cerrar">×</button>' + h; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
  const cierra = () => dlg.open && dlg.close();
  const cuando = k => { const { i, h, c } = idx(k), d = diaT(i); return `${d[0].toUpperCase() + d.slice(1)}, de ${hr(h)} a ${hr(h + 1)} · cancha ${c + 1}`; };
  const url = () => location.origin + location.pathname.replace(/\.html$/, '') + '?' + new URLSearchParams({ cancha: st.nom, canchas: st.n, precio: st.p });
  function mensaje(t, txt) { abre(`<div class="dd"><h2>${t}</h2><p>Así saldría el mensaje:</p><div class="msg" id="msg">${esc(txt)}</div><div class="bts"><button class="btn p" type="button" data-a="copiar">Copiar mensaje</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">Abrir WhatsApp</a></div></div>`); }
  async function copia(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { toast('No se pudo copiar. Selecciónalo con el dedo.'); } }
  function equipos() {
    const l = [...(st.g.yo === 'si' ? [{ n: 'Tú', v: 3 }] : []), ...st.g.j.map(x => ({ n: JUG[x], v: NIV[x] }))].sort((a, b) => b.v - a.v), e = [[], []], s = [0, 0], m = Math.ceil(l.length / 2);
    for (const p of l) { const x = e[0].length >= m ? 1 : e[1].length >= m ? 0 : s[0] <= s[1] ? 0 : 1; e[x].push(p.n); s[x] += p.v; }
    st.g.eq = e;
  }

  /* ---------- acciones ---------- */
  const A = {
    x: cierra, reset() { clearInterval(llenando); semilla({ nom: st.nom, n: st.n, p: st.p }); jd = primero(); cd = 0; vista = 'jug'; pinta(); scrollTo(0, 0); toast('Listo, el demo empezó de nuevo.'); },
    jd(b) { jd = +b.dataset.i; pinta(); }, cd(b) { cd = +b.dataset.i; pinta(); },
    apartar(b) {
      const k = b.dataset.k, p = precio(idx(k).h);
      abre(`<form id="fap" data-k="${k}"><h2>Apartar esta hora</h2><p>${cuando(k)}</p><label>¿Cómo se llama tu grupo?<input id="ap-n" maxlength="30" required autocomplete="off" placeholder="Los del miércoles" /></label><label class="chk"><input type="checkbox" id="ap-f" />Quiero esta hora cada semana</label><div class="cta"><div><span>Total</span><b>${$$(p)}</b></div><div><span>Anticipo por transferencia</span><b>${$$(p / 2)}</b></div><div><span>El resto, en la cancha</span><b>${$$(p / 2)}</b></div></div><p class="sub">En la versión real aquí sale tu cuenta y suben su comprobante. En el demo no se paga nada.</p><div class="bts"><button class="btn p">Ya mandé el anticipo</button></div></form>`);
      $('#ap-n').focus();
    },
    mia(b) { st.g.k === b.dataset.k ? ir('gru') : (st.g = { k: b.dataset.k, yo: 'si', j: [], eq: null }, guarda(), ir('gru')); },
    conf(b) { const o = st.a[b.dataset.k]; if (!o) return; o.s = 'ok'; o.pg = 1; cd = idx(b.dataset.k).i; paso('co'); cierra(); pinta(); toast(`Confirmado. A ${o.e} le llega su aviso.`); },
    nolleg(b) { const o = st.a[b.dataset.k]; if (!o) return; delete st.a[b.dataset.k]; guarda(); cierra(); pinta(); toast('La hora quedó libre otra vez.'); },
    celda(b) {
      const k = b.dataset.k, o = st.a[k], { i, h } = idx(k), p = precio(h);
      if (!o) return abre(`<form id="ftel" data-k="${k}"><h2>Hora libre</h2><p>${cuando(k)} · ${$$(p)}</p><label>¿Te llamaron para apartarla?<input id="te-n" maxlength="30" required autocomplete="off" placeholder="Nombre del grupo" /></label><div class="bts"><button class="btn p">Apartar a su nombre</button><button class="btn" type="button" data-a="cerrarh" data-k="${k}">Cerrar esta hora</button></div></form>`);
      if (o.s === 'blo') return abre(`<div class="dd"><h2>Hora cerrada</h2><p>${cuando(k)} · ${esc(o.e)}</p><div class="bts"><button class="btn p" type="button" data-a="libera" data-k="${k}">Volver a abrirla</button></div></div>`);
      abre(`<div class="dd"><h2>${esc(o.e)}</h2><p>${cuando(k)}</p><div class="cta"><div><span>Total</span><b>${$$(p)}</b></div><div><span>${o.pg === 2 ? 'Pagado' : o.pg === 1 ? 'Anticipo recibido' : 'Anticipo por confirmar'}</span><b>${$$(o.pg === 2 ? p : p / 2)}</b></div><div><span>Falta cobrar</span><b>${$$(o.pg === 2 ? 0 : o.pg === 1 ? p / 2 : p)}</b></div></div>${o.f ? `<p>Tiene esta hora fija${o.f > 1 ? ` desde hace ${o.f} semanas` : ''}.</p>` : ''}<div class="bts">${o.s === 'pend' ? `<button class="btn p" type="button" data-a="conf" data-k="${k}">Sí me llegó</button>` : o.pg < 2 ? `<button class="btn p" type="button" data-a="cobrar" data-k="${k}">Ya pagó el resto</button>` : ''}${pasada(i, h) ? '' : `<button class="btn m" type="button" data-a="cancela" data-k="${k}">Cancelar apartado</button>`}</div></div>`);
    },
    cobrar(b) { st.a[b.dataset.k].pg = 2; guarda(); cierra(); pinta(); toast('Cobro anotado.'); },
    cancela(b) { const o = st.a[b.dataset.k]; delete st.a[b.dataset.k]; guarda(); cierra(); pinta(); toast(`Se canceló la hora de ${o.e}.`); },
    libera(b) { delete st.a[b.dataset.k]; guarda(); cierra(); pinta(); toast('La hora ya se puede apartar.'); },
    cerrarh(b) { st.a[b.dataset.k] = { e: 'Cerrada', s: 'blo' }; guarda(); cierra(); pinta(); toast('Nadie podrá apartar esa hora.'); },
    ofrecer() {
      const l = horas(cd).filter(h => !pasada(cd, h)).map(h => { const c = Array.from({ length: st.n }, (_, c) => c).filter(c => !st.a[K(cd, h, c)]); return c.length ? `• ${hr(h)}, ${c.length === 1 ? 'cancha ' + (c[0] + 1) : c.length + ' canchas'} (${$$(precio(h))})` : ''; }).filter(Boolean);
      mensaje('Ofrecer las horas vacías', `Horas libres ${diaT(cd)} en ${st.nom}:\n${l.join('\n')}\n\nAparta la tuya aquí: ${url()}`);
    },
    yo(b) { st.g.yo = st.g.yo === b.dataset.x ? '' : b.dataset.x; st.g.eq = null; if (sinEq() > CUPO) st.g.j.pop(); guarda(); pinta(); },
    llenar() {
      clearInterval(llenando); st.g.eq = null;
      const mas = () => { const x = JUG.findIndex((_, n) => !st.g.j.includes(n)); if (x < 0 || sinEq() >= CUPO) { clearInterval(llenando); paso('ll'); pinta(); toast('Lista llena. Ya puedes hacer los equipos.'); return; } st.g.j.push(x); guarda(); grupo(); };
      mas(); llenando = setInterval(mas, matchMedia('(prefers-reduced-motion:reduce)').matches ? 60 : 320);
    },
    equipos() { clearInterval(llenando); equipos(); paso('ll'); pinta(); toast('Equipos listos, repartidos por nivel.'); },
    invitar() { const o = st.a[st.g.k], { i, h, c } = idx(st.g.k), f = CUPO - sinEq(); mensaje('Invitar al grupo', `Reta de ${o.e}: ${diaT(i)} a las ${hr(h)}, ${st.nom}, cancha ${c + 1}.\n${f > 0 ? (f === 1 ? 'Falta 1' : 'Faltan ' + f) + ' para llenar.' : 'Ya estamos completos.'}\n\nConfirma aquí: ${url()}`); },
    copiar() { copia($('#msg').textContent, 'Mensaje copiado.'); },
    enlace() { if (!leePrep()) return; copia(url(), 'Enlace copiado, ya trae el nombre de la cancha.'); }
  };
  function nueva(k, e, m, f) { if (st.a[k]) { cierra(); pinta(); toast('Esa hora se acaba de ocupar. Elige otra.'); return false; } st.a[k] = { e, f: f ? 1 : 0, s: m ? 'pend' : 'ok', pg: 0, ...(m ? { m: 1 } : {}) }; return true; }
  function leePrep() {
    const c = { nom: $('#p-n').value.replace(/\s+/g, ' ').trim().slice(0, 40) || 'Tu cancha', n: num($('#p-c').value, 1, 5, 3), p: num($('#p-p').value, 100, 3000, 400) };
    if (c.n !== st.n || c.p !== st.p) semilla(c); else { st.nom = c.nom; guarda(); }
    history.replaceState(null, '', url().replace(location.origin, '')); pinta(); return true;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a],[data-v]'); if (!b) { if (e.target === dlg) cierra(); return; }
    if (b.dataset.v) { cierra(); return ir(b.dataset.v); } A[b.dataset.a](b);
  });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, k = f.dataset.k, txt = s => $(s).value.replace(/\s+/g, ' ').trim();
    if (f.id === 'fap') {
      const n = txt('#ap-n'); if (!n) return $('#ap-n').focus(); if (!nueva(k, n, 1, $('#ap-f').checked)) return;
      clearInterval(llenando); st.g = { k, yo: 'si', j: [], eq: null }; cd = idx(k).i; paso('ap'); pinta();
      abre(`<div class="dd"><h2>Hora apartada</h2><p>${cuando(k)}</p><p>Nadie más la puede tomar. Falta que la cancha confirme tu anticipo.</p><div class="bts"><button class="btn p" type="button" data-v="can">Ver cómo le llega a la cancha</button><button class="btn" type="button" data-v="gru">Juntar a mi grupo</button></div></div>`);
    } else if (f.id === 'ftel') { const n = txt('#te-n'); if (!n) return $('#te-n').focus(); if (nueva(k, n, 0, 0)) { guarda(); cierra(); pinta(); toast('Apartada a nombre de ' + n + '.'); } }
    else if (f.id === 'fprep') { leePrep(); scrollTo({ top: 0 }); toast('Listo, el demo ya trae tu nombre.'); }
  });
  const primero = () => { for (let i = 0; i < 7; i++) if (horas(i).some(h => !pasada(i, h) && Array.from({ length: st.n }, (_, c) => c).some(c => !st.a[K(i, h, c)]))) return i; return 0; };
  carga(); jd = primero(); $('#p-n').value = st.nom === 'Tu cancha' ? '' : st.nom; $('#p-c').value = st.n; $('#p-p').value = st.p; pinta();
})();
