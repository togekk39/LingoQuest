import type { ExitForm } from '@lingoquest/course-pack';

type Question = ExitForm['listening'][number];
const q = (
  prompt: string,
  correct: number,
  a: string,
  b: string,
  c: string,
  critical = true,
): Question => ({ prompt, options: [a, b, c], correct, critical });
const task = (prompt: string, ...conditions: string[]) => ({ prompt, conditions });

export const tokyoTransfer: ExitForm[] = [
  {
    id: 'tokyo-exit-market',
    stage: 'initial',
    setting: 'Una feria de libros',
    brief:
      'Coordinas el turno de bienvenida. Escucha el mensaje de la encargada y revisa los dos avisos antes de escribir al equipo.',
    audio:
      "Thanks for helping with the book market. We thought we could move all the tables into the school because of the rain. However, the school only has room for the children's books. Please leave the other boxes at the library until tomorrow. I've been trying to reach our organizer since nine. She's on a train without a phone signal, so I'll be making decisions this morning. I'd rather have two people at the door than one at each table.",
    listening: [
      q(
        '¿Cuál es el cambio principal?',
        1,
        'Se cancela la feria.',
        'Solo se traslada una parte de la feria.',
        'Todo pasa a la biblioteca.',
      ),
      q(
        '¿Qué deben hacer con las otras cajas?',
        2,
        'Abrirlas en la escuela.',
        'Llevarlas al tren.',
        'Dejarlas en la biblioteca hasta mañana.',
      ),
      q(
        '¿Quién puede decidir esta mañana?',
        0,
        'La persona que deja el mensaje.',
        'La organizadora que viaja.',
        'La primera persona que llegue.',
      ),
      q(
        '¿Qué prefiere la encargada?',
        1,
        'Una persona por mesa.',
        'Dos en la puerta.',
        'Una en la biblioteca.',
        false,
      ),
    ],
    reading:
      "Volunteer email, yesterday\nThe market started in the park five years ago. We planned to use the main school entrance if it rained. Families usually arrive around ten, but the teachers need time to set up. Please send them a list of the people who will be working at the door.\n\nSchool notice, this morning\nThe main entrance is under repair. Use the side door from eleven. Please wait outside until then. We asked for a space to leave wet coats. We haven't had an answer yet.",
    information: [
      q(
        '¿Para qué escribe el equipo de voluntariado?',
        2,
        'Para pedir abrigos.',
        'Para vender libros.',
        'Para coordinar quién recibe a las familias.',
        false,
      ),
      q('¿Qué entrada se debe usar?', 0, 'La lateral.', 'La principal.', 'La del parque.'),
      q(
        '¿Cuándo pueden entrar las familias?',
        1,
        'A las diez, como antes.',
        'Desde las once.',
        'Cuando lleguen los docentes.',
      ),
      q(
        '¿Qué sigue pendiente?',
        0,
        'Dónde dejar los abrigos.',
        'Qué entrada está en reparación.',
        'A quién enviar la lista.',
      ),
    ],
    writing: task(
      'Escribe a quienes llegan con las cajas y no recibieron el audio. Conecta el cambio y su motivo con lo que harán hoy y mañana. Cita el aviso actual y señala qué falta confirmar.',
      'Relaciona lluvia y capacidad limitada.',
      'Solo libros infantiles en la escuela.',
      'Demás cajas en la biblioteca hasta mañana.',
      'Puerta lateral desde las once.',
    ),
    mediation: task(
      'En ese mensaje, adapta la información de ambas fuentes para quienes transportan los libros.',
      'Conserva el límite de espacio y el plazo de las cajas.',
      'Distingue la decisión de la encargada del espacio para abrigos aún pendiente.',
      'Orienta al equipo con palabras propias.',
    ),
    interaction: task(
      'Pregunta por la disponibilidad de tu compañero de puerta. Resuelve el problema de cobertura y confirma quién recibirá a las familias.',
      'Pregunta por la disponibilidad.',
      'Responde a la llegada tardía y busca cobertura.',
      'Confirma a dos personas desde las once.',
    ),
    partner:
      'Espera la pregunta. Explica en inglés que llegas al mediodía. Si te piden ayuda, ofrece a dos docentes para el primer turno. Acuerda quién los contactará y pide que te repitan el plan.',
    explanation: task(
      'En alrededor de un minuto, pon al día a la organizadora cuando recupere la señal. Explica el cambio, el acuerdo y el próximo paso.',
      'Explica qué impidió el plan original.',
      'Describe el relevo acordado.',
      'Indica quién enviará la lista al personal docente.',
    ),
  },
  {
    id: 'tokyo-exit-appointment',
    stage: 'initial',
    setting: 'Una cita para el pase de transporte',
    brief:
      'Ayudas a un familiar con su pase de transporte. Él no puede escuchar el mensaje de la oficina. Necesita viajar mañana por la tarde.',
    audio:
      "I'm calling about your travel pass. We received your payment on Monday, but we still haven't received the photo you sent. The machine that checks pictures has been out of service since Friday. Please don't pay again. We can take a new picture at the office at no extra cost if you arrive before noon. Our afternoon team can only answer questions. I'd suggest bringing your old pass even if the date on it has passed.",
    listening: [
      q(
        '¿Qué impide preparar el pase?',
        0,
        'No llegó la foto.',
        'Falta el pago.',
        'Falta una consulta.',
      ),
      q(
        '¿Qué alternativa ofrece la oficina?',
        2,
        'Pagar otra vez.',
        'Llamar por la tarde.',
        'Tomar la foto gratis antes del mediodía.',
      ),
      q(
        '¿Qué recomienda llevar?',
        1,
        'Dinero para otra foto.',
        'El pase anterior.',
        'La máquina.',
        false,
      ),
      q(
        '¿Qué hace el equipo de la tarde?',
        0,
        'Solo atiende consultas.',
        'Toma fotos.',
        'Recibe pagos y entrega fotos.',
      ),
    ],
    reading:
      "Your appointment\nWe first opened this office for students. Today anyone can apply here. Your appointment is for tomorrow at two. Bring the original proof of address to the front desk. We usually finish in one visit.\n\nUpdate from the desk\nYour building manager told us the original letter isn't available. We can accept an email from the manager instead, but you must ask for a morning appointment today. We're still checking whether we can issue a pass on the same day.",
    information: [
      q(
        '¿Qué propósito tiene la actualización?',
        1,
        'Limitar la atención a estudiantes.',
        'Resolver la falta del comprobante original.',
        'Confirmar la entrega.',
        false,
      ),
      q(
        '¿Qué documento acepta la oficina?',
        2,
        'Una carta de un vecino.',
        'Una foto del edificio.',
        'Un correo de la administración.',
      ),
      q(
        '¿Qué se tiene que pedir hoy?',
        0,
        'Un turno de mañana.',
        'Una cita a las dos.',
        'Un pago en persona.',
      ),
      q(
        '¿Qué dato se desconoce?',
        2,
        'Si atienden a adultos.',
        'Dónde queda la recepción.',
        'Si entregan el pase ese mismo día.',
      ),
    ],
    writing: task(
      'Escribe a tu familiar. Explica qué falló y por qué su cita no sirve. Combina la llamada y la actualización en un plan para el viaje, con una opción si se retrasa la entrega.',
      'Reconoce el pago y la foto que falta.',
      'Pide hoy un turno antes del mediodía para la foto.',
      'Solicita el correo de la administración.',
      'Prevé que el pase podría tardar.',
    ),
    mediation: task(
      'Traduce la situación a pasos claros en inglés para quien no oyó la llamada.',
      'No vuelve a cobrar la foto.',
      'Distingue el pase viejo recomendado del correo necesario.',
      'Conserva la incertidumbre sobre la entrega.',
    ),
    interaction: task(
      'Consulta por turnos, negocia uno compatible con el viaje y confirma qué enviar y cuándo.',
      'Consulta por la mañana.',
      'Reacciona al cierre de la máquina.',
      'Confirma un turno viable y el correo.',
    ),
    partner:
      'Espera la consulta. Explica en inglés que la máquina de la oficina no estará lista hasta las diez. Ofrece las nueve o las once y pide que justifique su elección. Pide confirmar el documento.',
    explanation: task(
      'Cuéntale al conductor que te llevará a la cita qué pasó y cómo se organizarán. Habla alrededor de un minuto.',
      'Cuenta el problema previo.',
      'Explica por qué van a las once.',
      'Menciona una alternativa de viaje si no hay pase.',
    ),
  },
  {
    id: 'tokyo-exit-radio',
    stage: 'initial',
    setting: 'Un programa de radio escolar',
    brief:
      'Preparas un programa con tu grupo. Tu editor trabaja desde casa y solo tiene el primer correo. Escucha a la productora y revisa el permiso.',
    audio:
      "We finished the interviews for our program about the river. While I was checking the sound, I noticed that the last answer was missing. The guest has already left town, so we can't record it again this week. I asked Sam to prepare a short report from his notes instead. He's been working on it all morning. Please keep the music at the start. It gives the audience time to settle down before the first question.",
    listening: [
      q(
        '¿Qué pasó al revisar las entrevistas?',
        2,
        'Faltaba la música.',
        'El invitado canceló.',
        'Faltaba una respuesta.',
      ),
      q(
        '¿Qué solución se encargó?',
        0,
        'Un informe de Sam.',
        'Otra grabación esta semana.',
        'Una canción de cierre.',
      ),
      q('¿Cómo va esa tarea?', 1, 'Ya se emitió.', 'Está en curso.', 'Se rechazó.'),
      q(
        '¿Por qué dejar la música?',
        2,
        'El invitado lo exige.',
        'Para tapar el ruido.',
        'Para que el público se acomode.',
        false,
      ),
    ],
    reading:
      "From the editor\nLast year our river story won a prize. Let's put the full recording on the school website after Friday's show so parents can hear it too. Please send me the final order of the program by Thursday.\n\nGuest's reply\nYou may use my voice on the school radio on Friday only. Please keep the recording off the website. You can share a written summary there. I still need to check the spelling of the name of the river.",
    information: [
      q(
        '¿Qué solicita el editor para el jueves?',
        1,
        'Un premio.',
        'El orden definitivo.',
        'La dirección web.',
        false,
      ),
      q(
        '¿Qué uso de la voz se permite?',
        2,
        'Cualquier emisión.',
        'Solo en la web.',
        'Solo la radio escolar el viernes.',
      ),
      q(
        '¿Qué puede publicarse en la web?',
        0,
        'Un resumen escrito.',
        'La grabación completa.',
        'La última entrevista.',
      ),
      q(
        '¿Qué debe verificar el invitado?',
        1,
        'La fecha de emisión.',
        'Cómo se escribe el nombre del río.',
        'El premio del año pasado.',
      ),
    ],
    writing: task(
      'Escribe al editor. Sustituye su propuesta con un orden para el programa, justifica la solución con las dos fuentes y reparte el trabajo pendiente.',
      'Mantiene la música al principio.',
      'Sustituye la respuesta perdida con el informe de Sam en preparación.',
      'Respeta la emisión del viernes y el plazo del jueves.',
      'Propone un resumen escrito para la web.',
    ),
    mediation: task(
      'Explica al editor ausente qué parte del permiso cambia su propuesta.',
      'Conserva la prohibición en línea y el permiso limitado.',
      'Distingue lo perdido de lo pendiente de revisar.',
      'Indica quién comprobará el nombre.',
    ),
    interaction: task(
      'Averigua cuándo terminará Sam, acuerda una alternativa si llega tarde y confirma el orden con la productora.',
      'Pregunta por la entrega.',
      'Responde al retraso sin perder el plazo.',
      'Confirma una alternativa que respeta el permiso.',
    ),
    partner:
      'Como productora, explica en inglés cuando te pregunten que Sam terminará el viernes. Pide una forma de fijar el orden el jueves sin tener el informe. Si la propuesta es viable, confirma el espacio reservado.',
    explanation: task(
      'Explica al presentador en alrededor de un minuto cómo cambió el cierre del programa, por qué y qué debe anunciar.',
      'Narra la pérdida de la última respuesta.',
      'Presenta el reemplazo acordado.',
      'Distingue lo que se oye del resumen que se podrá leer.',
    ),
  },
  {
    id: 'tokyo-exit-garden',
    stage: 'delayed',
    setting: 'Una jornada en el jardín comunitario',
    brief:
      'Coordinas a personas voluntarias. Un grupo viene en autobús y no ha visto el aviso. Escucha a la responsable del jardín.',
    audio:
      "We've been getting the garden ready since Tuesday, and the paths are finally clear. However, the water hasn't been safe to use since last night's storm. Don't wash the vegetables here. The kitchen across the street has offered to help us, but they only have space for three volunteers at a time. Please send the first group over with the vegetables. I'd like everyone else to stay here and put the empty boxes away.",
    listening: [
      q(
        '¿Qué cambia con la tormenta?',
        0,
        'El lugar para lavar las verduras.',
        'La fecha de la jornada.',
        'El recorrido por los senderos.',
      ),
      q('¿Qué límite tiene la cocina?', 1, 'Tres cajas.', 'Tres personas a la vez.', 'Tres horas.'),
      q(
        '¿Qué hará el resto?',
        2,
        'Lavar en el jardín.',
        'Cruzar con las verduras.',
        'Guardar las cajas vacías.',
      ),
      q('¿Qué ya está listo?', 1, 'El agua.', 'Los senderos.', 'El almuerzo.', false),
    ],
    reading:
      "Bus group, earlier today\nSix of us will arrive together. We usually start by carrying everything through the back gate. Two of us have to leave early to work at the community lunch. We would rather do the first job together.\n\nGate notice\nA tree fell across the back entrance. Walk around to the front gate and wait for your group leader there. We don't know when the tree will be removed. Deliveries can wait until tomorrow.",
    information: [
      q(
        '¿Qué quiere organizar el grupo?',
        2,
        'Una entrega para mañana.',
        'La retirada del árbol.',
        'El primer turno para quienes salen temprano.',
        false,
      ),
      q('¿Dónde debe esperar?', 0, 'En la entrada principal.', 'En la trasera.', 'En el autobús.'),
      q(
        '¿Qué modifica la costumbre de llegada?',
        1,
        'El almuerzo.',
        'Un árbol bloquea el paso.',
        'Llegan por separado.',
      ),
      q(
        '¿Qué falta saber?',
        2,
        'Cuántas personas llegan.',
        'Quiénes prefieren salir antes.',
        'Cuándo quitarán el árbol.',
      ),
    ],
    writing: task(
      'Manda al grupo de seis un plan de dos turnos. Explica el cambio con las fuentes, atiende la preferencia y describe cómo entrar y dónde esperar.',
      'Usa la entrada principal por el árbol.',
      'Evita el agua del jardín.',
      'Organiza dos grupos de tres con la pareja en el primero.',
      'Asigna las cajas al segundo mientras espera.',
    ),
    mediation: task(
      'Adapta el aviso y el audio a las necesidades del grupo del autobús.',
      'Explica dónde se lava y por qué.',
      'Conserva el máximo simultáneo.',
      'Aclara que no hay hora para retirar el árbol.',
    ),
    interaction: task(
      'Consulta a la cocina por el acceso. Negocia una forma de trabajar con el espacio disponible y confirma el reparto.',
      'Averigua cuántas personas caben ahora.',
      'Adapta los turnos al nuevo máximo.',
      'Confirma el regreso de cada pareja.',
    ),
    partner:
      'Responde en inglés solo cuando te consulten. Hay una reparación y ahora caben dos personas por vez. Pregunta cómo atenderán a las seis. Acepta tres turnos y pide que cada pareja regrese al jardín.',
    explanation: task(
      'Deja un informe oral de alrededor de un minuto para el próximo coordinador. Relata los dos cambios y explica el nuevo orden.',
      'Relaciona tormenta y traslado.',
      'Contrasta la capacidad anterior y la vigente.',
      'Explica las tres rotaciones y la prioridad.',
    ),
  },
  {
    id: 'tokyo-exit-piano',
    stage: 'delayed',
    setting: 'La entrega de un teclado musical',
    brief:
      'Ayudas a una amiga que necesita un teclado para un concierto el sábado. No recibió el mensaje del taller. Revisa el pedido y el aviso del servicio de entrega.',
    audio:
      "The keys on your keyboard are working again. We found the problem while we were replacing the cover. The stand is another matter. We've been waiting for the right part for two weeks, and it still hasn't arrived. You can borrow our small stand for the weekend free of charge if you return it on Monday. Please call before we close at five today to tell us if you need it. There are no other stands left.",
    listening: [
      q(
        '¿Cuál es el estado de la reparación?',
        2,
        'Todo está listo.',
        'Falla la cubierta.',
        'Funcionan las teclas y falta reparar el soporte.',
      ),
      q(
        '¿Cuánto llevan esperando la pieza?',
        0,
        'Dos semanas.',
        'Desde el lunes.',
        'Todo el fin de semana.',
        false,
      ),
      q(
        '¿Cómo se reserva el préstamo?',
        1,
        'Con un pago el lunes.',
        'Llamando hoy antes de las cinco.',
        'Al recibir el pedido.',
      ),
      q(
        '¿Cuál es la condición para usarlo gratis?',
        0,
        'Devolverlo el lunes.',
        'Comprar una pieza.',
        'Retirarlo el sábado.',
      ),
    ],
    reading:
      'Order note\nWe offered home delivery on Saturday afternoon because the shop is far from your neighborhood. The concert starts at noon. You asked if a friend could collect the instrument instead.\n\nCollection desk, final notice\nThe driver is away, so there will be no weekend deliveries. A friend may collect your order on Friday with a signed note from you. We have asked the concert hall whether our small stand will fit on the stage and are waiting for a reply.',
    information: [
      q(
        '¿Por qué se ofreció la entrega a domicilio?',
        1,
        'Por el horario del concierto.',
        'Por la distancia.',
        'Por el tamaño del escenario.',
        false,
      ),
      q(
        '¿Qué opción sigue disponible?',
        2,
        'Entrega el sábado.',
        'Entrega el domingo.',
        'Retiro el viernes.',
      ),
      q(
        '¿Qué debe llevar quien retire el pedido?',
        0,
        'Una nota firmada por la dueña.',
        'El teclado anterior.',
        'La pieza nueva.',
      ),
      q(
        '¿Qué falta confirmar?',
        1,
        'Si habrá entregas el domingo.',
        'Si cabe el soporte en el escenario.',
        'Cuándo empieza el concierto.',
      ),
    ],
    writing: task(
      'Escribe a tu amiga. Reconstruye lo que pasó, propone cómo llegar al concierto con el equipo y explica qué debe hacer ella hoy, qué harás tú y qué falta averiguar.',
      'Distingue el teclado del soporte pendiente.',
      'Pide llamar hoy antes de las cinco.',
      'Plantea el retiro el viernes con autorización firmada.',
      'Incluye devolución el lunes y consulta por el espacio.',
    ),
    mediation: task(
      'Resume para la dueña las condiciones del taller y de la entrega.',
      'Explica por qué ya no sirve esperar al conductor.',
      'Mantiene los límites del préstamo gratuito.',
      'No garantiza que el soporte quepa.',
    ),
    interaction: task(
      'Pregunta a la sala por el espacio. Negocia una solución para el teclado y confirma qué llevarás.',
      'Pregunta por el soporte.',
      'Reacciona al problema de espacio.',
      'Confirma el uso de una mesa y la entrega del teclado.',
    ),
    partner:
      'Al recibir la pregunta, contesta en inglés que el soporte no cabe. Si buscan alternativas, ofrece una mesa segura que ya hay en la sala. Pide que confirmen qué llevarán y qué préstamo deben cancelar.',
    explanation: task(
      'Explica al grupo musical en alrededor de un minuto por qué cambió la entrega, cómo resolviste el problema del espacio y qué queda por hacer.',
      'Cuenta el cambio de entrega.',
      'Justifica la mesa de la sala.',
      'Señala quién cancela el préstamo y quién recoge el instrumento.',
    ),
  },
  {
    id: 'tokyo-exit-survey',
    stage: 'delayed',
    setting: 'Un estudio sobre el transporte',
    brief:
      'Tu grupo prepara un informe para el consejo estudiantil. Una compañera se perdió la reunión y solo tiene el plan original. Escucha la actualización del equipo.',
    audio:
      "At first we wanted to compare the cost of buses and trains. Then we realized that most people had answered the question about travel time but left the price blank. We've agreed to report on travel time only. Luz has finished checking the bus numbers. Sam was going to check the train numbers, but he's away until next week. I'd rather send a short report on time than wait for him. Please find someone to take over his part.",
    listening: [
      q(
        '¿En qué se centrará el informe?',
        1,
        'En los precios.',
        'En el tiempo de viaje.',
        'En el número de pasajeros.',
      ),
      q(
        '¿Qué motivó la decisión?',
        0,
        'Faltan datos sobre el precio.',
        'Subió el precio.',
        'Nadie viaja en tren.',
      ),
      q(
        '¿Qué queda por asignar?',
        2,
        'La revisión de autobuses.',
        'La encuesta de precios.',
        'La revisión de trenes.',
      ),
      q(
        '¿Qué prefiere quien habla?',
        0,
        'Cumplir el plazo con un informe corto.',
        'Esperar a Sam.',
        'Repetir la encuesta.',
        false,
      ),
    ],
    reading:
      "Original plan\nLast term we shared the whole project folder with the council. This time we planned to include a page of personal stories and send all the files on Wednesday.\n\nCouncil reply\nOur meeting has moved to Wednesday morning. Please send the main findings by Tuesday evening instead. We don't have permission to share names. Send a summary without personal details. We'll let you know later whether we need a speaker at the meeting.",
    information: [
      q(
        '¿Qué cambia el consejo?',
        2,
        'El tema de la encuesta.',
        'La persona a cargo del tren.',
        'El plazo y lo que se entrega.',
      ),
      q(
        '¿Qué se puede enviar?',
        0,
        'Un resumen sin datos personales.',
        'La carpeta completa.',
        'Historias con nombres.',
      ),
      q(
        '¿Cuándo debe llegar el material?',
        1,
        'El miércoles en la reunión.',
        'A más tardar el martes por la tarde o noche.',
        'La próxima semana.',
      ),
      q(
        '¿Qué sigue sin decidirse?',
        2,
        'Si pueden compartir nombres.',
        'Si habrá reunión.',
        'Si hace falta alguien que presente.',
      ),
    ],
    writing: task(
      'Escribe el traspaso para tu compañera. Razona el cambio de enfoque, indica qué está listo y propón quién podría encargarse de lo pendiente. Explica la nueva entrega según el consejo.',
      'Elige tiempos por los precios que faltan.',
      'Atribuye autobuses a Luz.',
      'Propone reemplazar a Sam para los trenes.',
      'Fija el martes por la tarde o noche y excluye datos personales.',
    ),
    mediation: task(
      'Dale la información que falta en el plan anterior sin copiar el correo.',
      'Distingue el trabajo terminado de la propuesta de relevo.',
      'Explica la restricción sobre nombres.',
      'Deja abierta la participación oral.',
    ),
    interaction: task(
      'Consulta a tu compañera qué puede hacer. Negocia el reparto del trabajo y confirma la entrega al consejo.',
      'Pregunta por la disponibilidad.',
      'Separa la revisión del envío.',
      'Acuerda quién envía un resumen anónimo a tiempo.',
    ),
    partner:
      'Espera la consulta. Explica en inglés que puedes revisar los datos de trenes el lunes pero el martes no tienes conexión. Pregunta quién enviará el informe. Confirma los nombres de las personas responsables.',
    explanation: task(
      'Cuando vuelva Sam, cuéntale en alrededor de un minuto qué se decidió durante su ausencia, por qué y qué falta confirmar.',
      'Relata el cambio de enfoque.',
      'Explica el acuerdo de revisión y envío.',
      'Distingue el plazo de la pregunta abierta sobre la presentación.',
    ),
  },
];
