import type { Scene } from './wellington-lessons';

type Pair = [string, string];
const delivery: Pair[] = [
  [
    'The coordinator sent a message with instructions for the side entrance.',
    'La coordinadora envió un mensaje con instrucciones para la entrada lateral.',
  ],
  [
    'The driver arrived at the original entrance. It was locked.',
    'El conductor llegó a la entrada original. Estaba cerrada con llave.',
  ],
  [
    'Check the dispatch log against the delivery log.',
    'Compara el registro de envío con el de entrega.',
  ],
  [
    'We do not know when the note reached the team.',
    'Desconocemos cuándo le llegó la nota al equipo.',
  ],
  ['Did they read it?', '¿Lo leyeron?'],
];
const count: Pair[] = [
  [
    'Count sets of footprints after each walk for a week.',
    'Cuenta los grupos de huellas después de cada caminata durante una semana.',
  ],
  [
    'Compare the photos with the baseline.',
    'Compara las fotos con el punto de referencia inicial.',
  ],
  [
    'Rain could affect the outcome of the trial.',
    'La lluvia podría afectar el resultado de la prueba.',
  ],
];
const venue: Pair[] = [
  [
    'The venue coordinator moved the opening to four today.',
    'La coordinadora de la sede cambió la apertura para las cuatro de hoy.',
  ],
  [
    'The exhibition hall has room for twenty people.',
    'La sala de exposiciones tiene espacio para veinte personas.',
  ],
  [
    'We can send photos to anyone who cannot come.',
    'Podemos enviar fotos a quienes no puedan venir.',
  ],
  ['The cause of the delay is still unknown.', 'Todavía se desconoce la causa del retraso.'],
];
export const phrases: Record<Scene, Pair[]> = {
  arrival: [
    ['She found a wrapper at nine.', 'Encontró un envoltorio a las nueve.'],
    ['He noticed it after I took a photo.', 'Lo notó después de que tomé una foto.'],
    [
      'We had taken a photo before the walk started.',
      'Habíamos tomado una foto antes de que empezara la caminata.',
    ],
    ['I had not called yet.', 'Aún no había llamado.'],
  ],
  timeline: [
    ...delivery,
    ['The walk started at eight ten.', 'La caminata empezó a las ocho y diez.'],
    [
      'It was nine thirty-five, not ten fifty.',
      'Eran las nueve treinta y cinco, no las diez cincuenta.',
    ],
    ['Has the team called yet?', '¿Ya llamó el equipo?'],
  ],
  accounts: [
    ...delivery,
    [
      'In the interview, I explained what I saw and heard.',
      'En la entrevista expliqué lo que vi y escuché.',
    ],
    [
      'Review the time before you confirm delivery.',
      'Revisa la hora antes de confirmar la entrega.',
    ],
    [
      'I can confirm the time, but I cannot confirm the cause.',
      'Puedo confirmar la hora, pero no la causa.',
    ],
    [
      'He confirmed the time, so we told the driver.',
      'Confirmó la hora, así que le avisamos al conductor.',
    ],
    ['I think they might have missed the message.', 'Creo que quizá no vieron el mensaje.'],
    ['His explanation was only a possibility.', 'Su explicación era solo una posibilidad.'],
    ['She could have heard about them.', 'Es posible que se haya enterado de ellos.'],
    ['Did you see the gate?', '¿Viste la puerta?'],
  ],
  field: [
    ...count,
    ...venue,
    [
      "It's nine fifteen. Let's meet at the lookout before the exhibition.",
      'Son las nueve y cuarto. Reunámonos en el mirador antes de la muestra.',
    ],
    ['What do our field notes really tell us?', '¿Qué nos dicen realmente las notas de campo?'],
    [
      'This simple question could help us decide what to try next.',
      'Esta pregunta sencilla podría ayudarnos a decidir qué probar después.',
    ],
    [
      'Would clearer signage at the fork help visitors stay on the path?',
      '¿Ayudaría una señalización más clara en la bifurcación a que las visitas no se salgan del sendero?',
    ],
    [
      "I think there's a difference between a good idea and something that works.",
      'Creo que hay una diferencia entre una buena idea y algo que funciona.',
    ],
    ['Is a longer trial worth our time?', '¿Vale la pena dedicarle tiempo a una prueba más larga?'],
    [
      'Let me start with a photo I took this morning.',
      'Déjame empezar con una foto que tomé esta mañana.',
    ],
    [
      'The first group arrived and then went beyond the rope.',
      'El primer grupo llegó y luego pasó al otro lado de la cuerda.',
    ],
    ['We saw marks in the sand at the same spot.', 'Vimos marcas en la arena en el mismo lugar.'],
    ['One person can leave several marks.', 'Una persona puede dejar varias marcas.'],
    [
      'That gave me an example, but it doesn’t give us proof.',
      'Eso me dio un ejemplo, pero no nos da pruebas.',
    ],
    [
      "Here's another comment from a visitor about her walk.",
      'Aquí hay otro comentario de una visitante sobre su caminata.',
    ],
    [
      "She told me she hadn't noticed the sign until she was on her way back.",
      'Me dijo que no había notado el letrero hasta que iba de regreso.',
    ],
    ['She never said she crossed the rope.', 'Nunca dijo que cruzó la cuerda.'],
    [
      "A small sample can't establish a trend.",
      'Una muestra pequeña no permite establecer una tendencia.',
    ],
    ["I'd call that finding preliminary.", 'Diría que ese hallazgo es preliminar.'],
    ['Compare walks under similar conditions.', 'Compara caminatas en condiciones similares.'],
    ['Keep the length of the route the same.', 'Mantén la misma distancia de la ruta.'],
    [
      'Record the weather before you move the sign.',
      'Anota el estado del tiempo antes de mover el letrero.',
    ],
    [
      'The driver thinks we may have missed part of the delivery.',
      'El conductor cree que quizá nos faltó una parte de la entrega.',
    ],
    ["We're waiting for a second witness.", 'Esperamos a un segundo testigo.'],
    [
      'I heard that too, but it came from the same group.',
      'También lo escuché, pero venía del mismo grupo.',
    ],
    [
      "If we change both, we won't know which change made a difference.",
      'Si cambiamos ambos, no sabremos qué cambio influyó.',
    ],
    [
      "We don't know who read the message when it arrived.",
      'No sabemos quién leyó el mensaje cuando llegó.',
    ],
    [
      'The dispatch log shows when the note was sent.',
      'El registro de envío indica cuándo se envió la nota.',
    ],
    [
      'The entrance was locked before the delivery attempt.',
      'La entrada estaba cerrada con llave antes del intento de entrega.',
    ],
    ['Neither record lets us assign blame.', 'Ninguno de los registros permite atribuir la culpa.'],
    [
      'Replace the draft caption if it calls the result final.',
      'Reemplaza el borrador del pie de foto si indica que el resultado es definitivo.',
    ],
    [
      'The view from the new path suggests a problem.',
      'La vista desde el nuevo sendero sugiere un problema.',
    ],
    [
      'We should check whether the number goes down.',
      'Deberíamos comprobar si la cantidad disminuye.',
    ],
    [
      'A lower count might support my recommendation.',
      'Un conteo menor podría respaldar mi recomendación.',
    ],
    ['But the counts alone cannot prove it.', 'Pero los conteos por sí solos no lo demuestran.'],
    ['Can you see what the first count gives us?', '¿Ves qué nos aporta el primer conteo?'],
    ['The method counts marks, not visitors.', 'El método cuenta marcas, no visitantes.'],
    [
      'Please check the updated notice or the written update.',
      'Por favor, revisa el aviso actualizado o el comunicado por escrito.',
    ],
    [
      "I haven't heard whether we can open as planned.",
      'No me han dicho si podemos abrir según lo planeado.',
    ],
    ["I'd like to show you the photos at ten.", 'Me gustaría mostrarte las fotos a las diez.'],
    [
      'They proposed a trial, so remember to invite the team.',
      'Propusieron una prueba, así que recuerda invitar al equipo.',
    ],
    [
      'These three reports suggest a change might be useful.',
      'Estos tres informes sugieren que un cambio podría servir.',
    ],
    ['A lower count may look like good news.', 'Un conteo menor puede parecer una buena noticia.'],
    ['We had no rain at all last week.', 'La semana pasada no llovió nada.'],
    [
      'One more thing. Can you explain the last line?',
      'Una cosa más. ¿Puedes explicar la última línea?',
    ],
  ],
  exhibition: [
    ...count,
    ...delivery,
    ...venue,
    [
      'Check the booking options before you confirm the final limits.',
      'Consulta las opciones de reserva antes de confirmar los cupos definitivos.',
    ],
    [
      'A preview would give us early feedback.',
      'Un adelanto nos permitiría recibir comentarios pronto.',
    ],
    [
      'A full opening would include the whole group.',
      'Una apertura completa incluiría a todo el grupo.',
    ],
    ['We can now take only twelve people.', 'Ahora solo podemos recibir a doce personas.'],
    [
      'Some visitors leave tonight, but thirty can come tomorrow.',
      'Algunas personas se van esta noche, pero treinta pueden venir mañana.',
    ],
    ['The hall closes at six both days.', 'La sala cierra a las seis ambos días.'],
    [
      'If the count stays high, try a new sign at the fork.',
      'Si el conteo sigue alto, prueba un letrero nuevo en la bifurcación.',
    ],
    ['The logs show a change in the time.', 'Los registros muestran un cambio de horario.'],
  ],
  transfer: [
    [
      'The team counted four wrappers near the lookout.',
      'El equipo contó cuatro envoltorios cerca del mirador.',
    ],
    [
      'The park log lists the nearest bin at the end of the path.',
      'El registro del parque indica que el bote más cercano está al final del sendero.',
    ],
    ['She noted that moving it might help.', 'Señaló que moverlo podría ayudar.'],
    ['We did not see who left them.', 'No vimos quién los dejó.'],
    ['We do not know where the bin was.', 'No sabemos dónde estaba el bote.'],
    [
      'We have one count and need a baseline.',
      'Tenemos un conteo y necesitamos un punto de referencia.',
    ],
    ['The count went down from six to two.', 'El conteo bajó de seis a dos.'],
    [
      'Count again after each walk and aim for fewer than three.',
      'Vuelve a contar después de cada caminata e intenta bajar de tres.',
    ],
    ['A bin helps if people can see it.', 'Un bote ayuda si la gente lo puede ver.'],
  ],
};
