// Conversaciones de ejemplo de la sección "Son las 11:48 de la noche" de /calle, una por giro.
// Cada una muestra SOLO lo que ese sistema ya hace (ver PLATFORMS en app.js): el asistente que contesta
// WhatsApp es de Nail Room; en los demás el cliente se atiende en la página, la app o el tablero.
//   m: [tipo, texto, puntos que se cumplen]   tipos: d = momento y lugar, v = nota de voz, c = la persona, n = el sistema
const nail = (corte, con, nombre) => [
  ['d', 'Martes, 11:48 p.m., por WhatsApp'],
  ['v', `“Hola, ¿tienen lugar el viernes para ${corte}?”`],
  ['n', `¡Hola, ${nombre}! El viernes tengo libre a las 10:00, 12:30 y 5:00 p.m.`, [0, 1]],
  ['c', '12:30'],
  ['n', `${corte[0].toUpperCase()}${corte.slice(1)} con ${con}, viernes 12:30 p.m. ¿La agendo?`],
  ['c', 'Sí, agendar'],
  ['n', 'Listo, tu cita quedó agendada. ¡Te esperamos!', [2]],
  ['d', 'Jueves, 9:00 a.m.'],
  ['n', 'Te recordamos tu cita mañana viernes a las 12:30 p.m. ¿Nos confirmas?', [3]],
  ['c', 'Confirmar']
];
const PASOS_CITA = [['Contesta a cualquier hora', 'Aunque sea de noche y aunque te manden nota de voz.'], ['Ofrece solo horarios libres', 'Nada de "déjame checo y te aviso" ni citas encimadas.'], ['Agenda solo', 'La cita cae en tu agenda sin que tú escribas nada.'], ['Recuerda la cita un día antes', 'Tu cliente confirma o cancela con un toque.']];
const consulta = (que) => [
  ['d', 'Martes, 11:48 p.m., en tu página'],
  ['c', `Quiero una ${que}`],
  ['n', 'Estos son los horarios libres: miércoles 10:00 a.m., jueves 5:00 p.m. y viernes 12:00 p.m.', [0]],
  ['c', 'Jueves, 5:00 p.m.'],
  ['n', 'Recibimos tu solicitud. Te avisamos en cuanto quede confirmada.'],
  ['d', 'Miércoles, 8:10 a.m., en tu celular'],
  ['n', `Nueva solicitud: Mariana, ${que}, jueves 5:00 p.m.`],
  ['c', 'Aprobar', [1]],
  ['d', 'Un día antes'],
  ['n', 'Hola, Mariana. Te recordamos tu cita mañana jueves a las 5:00 p.m.', [2]],
  ['d', 'Al terminar la consulta'],
  ['n', 'Nota guardada en su expediente.', [3]]
];
const PASOS_CONSULTA = [['Tus horarios siempre a la vista', 'El paciente pide su cita en tu página, sin llamarte.'], ['Tú decides con un toque', 'Te llega la solicitud y la apruebas desde el celular.'], ['Avisa antes de la cita', 'Recordatorios 48 y 24 horas antes, para que no falten.'], ['Guarda el expediente', 'Con formatos listos para llenar en un minuto.']];
const comida = (menu, detalle, pedido, abre) => [
  ['d', 'Martes, 11:48 p.m., en tu menú digital'],
  ['c', 'Ver el menú'],
  ['n', `Ahorita está cerrado. Abre mañana a las ${abre}`, [1]],
  ['c', menu],
  ['n', detalle, [0]],
  ['d', 'Miércoles, ya abierto, en tu WhatsApp'],
  ['c', `Hola, quiero ${pedido} para llevar`, [2]],
  ['n', 'Claro, ¿a qué hora pasas? (Aquí ya contestas tú)'],
  ['c', '¿Y dónde están?'],
  ['n', 'Tu página le abre el mapa hasta tu puerta.', [3]]
];
const PASOS_COMIDA = [['Tu menú abierto toda la noche', 'Con fotos, ingredientes y precio de cada platillo.'], ['Dice si estás abierto', 'Y a qué hora abres, según la sucursal.'], ['El pedido llega a tu WhatsApp', 'Directo contigo, sin comisión por pedido.'], ['Los lleva hasta tu puerta', 'Con el mapa y el teléfono de cada sucursal.']];

export const DEMOS = {
  estetica: { sub: 'Tú ya estás descansando, como debe ser. Mira lo que pasa cuando alguien te escribe por WhatsApp para pedir una cita.', p: PASOS_CITA, m: nail('uñas en gel', 'Karla', 'Mariana'), de: 'el asistente de Nail Room' },
  barberia: { sub: 'Tú ya estás descansando, como debe ser. Mira lo que pasa cuando alguien te escribe por WhatsApp para apartar su corte.', p: PASOS_CITA, m: nail('corte y barba', 'Luis', 'Jorge'), de: 'el asistente de Nail Room' },
  consultorio: { sub: 'Tú ya estás descansando, como debe ser. Mira lo que pasa cuando un paciente entra a tu página para pedir consulta.', p: PASOS_CONSULTA, m: consulta('primera consulta'), de: 'Psicoterapia Conductual' },
  dentista: { sub: 'Tú ya estás descansando, como debe ser. Mira lo que pasa cuando un paciente entra a tu página para pedir cita.', p: PASOS_CONSULTA, m: consulta('limpieza dental'), de: 'Psicoterapia Conductual' },
  pizzeria: { sub: 'La cocina ya se apagó, pero el antojo no. Mira lo que pasa cuando alguien encuentra tu menú.', p: PASOS_COMIDA, m: comida('Las más pedidas', 'Aquí están, con foto, ingredientes y precio. Toca un platillo para verlo en grande.', '2 órdenes de las más pedidas', '1:00 p.m.'), de: 'Lievitum Pizza LAB' },
  cafeteria: { sub: 'La máquina ya se apagó, pero el antojo no. Mira lo que pasa cuando alguien encuentra tu menú.', p: PASOS_COMIDA, m: comida('Bebidas calientes', 'Aquí están, con foto, ingredientes y precio. Toca una para verla en grande.', '2 capuchinos y un pan', '8:00 a.m.'), de: 'Lievitum Pizza LAB' },
  club: { sub: 'Mira lo que pasa cuando dos jugadores terminan su partido y tú ya te fuiste.', p: [['Registran su marcador solos', 'Desde la cancha, en 30 segundos.'], ['El rival lo confirma', 'Con un toque, para que no haya discusiones.'], ['La tabla se mueve sola', 'Puntos y posiciones al instante, sin Excel.'], ['Calcula quién sube y quién baja', 'Al cerrar el mes, sin que hagas cuentas.']], m: [
    ['d', 'Martes, 11:48 p.m., en la app del club'],
    ['c', 'Le gané a Luis 6-4, 6-3', [0]],
    ['n', 'Marcador guardado. Ya le avisamos a Luis para que lo confirme.'],
    ['d', '11:52 p.m., en el celular de Luis'],
    ['n', 'Jorge registró 6-4, 6-3. ¿Es correcto?'],
    ['c', 'Confirmar', [1]],
    ['n', 'Listo. Jorge sube al lugar 2 de su grupo.', [2]],
    ['d', 'Fin de mes'],
    ['n', 'Se cerró el mes: ya puedes ver quién sube y quién baja de grupo.', [3]]
  ], de: 'Escalera Britania' },
  transportes: { sub: 'Mira lo que pasa cuando tu cliente quiere saber dónde va su carga y tú ya te dormiste.', p: [['Tu cliente ve su embarque solo', 'Con un enlace, desde el celular y sin llamarte.'], ['Lee los documentos por ti', 'Y te avisa si algo no coincide.'], ['Te dice qué urge', 'Qué sale hoy, qué va tarde y qué papeles faltan.'], ['Cuida tu ganancia', 'Te avisa si un viaje deja muy poco.']], m: [
    ['d', 'Martes, 11:48 p.m., en el enlace de rastreo'],
    ['c', '¿Dónde va mi embarque?'],
    ['n', 'En ruta. Salió de Morelia y va hacia Laredo.', [0]],
    ['d', 'Miércoles, 8:00 a.m., en tu tablero'],
    ['n', 'Factura leída: el peso no coincide con la carta de instrucciones.', [1]],
    ['c', 'Corregir documento'],
    ['n', 'Hoy salen 3 embarques, 1 va tarde y falta 1 papel.', [2]],
    ['n', 'Este viaje te deja poca ganancia. Revisa el costo antes de cerrarlo.', [3]]
  ], de: 'InLog' }
};
