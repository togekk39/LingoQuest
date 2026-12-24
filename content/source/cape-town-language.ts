import type { Scene } from './cape-town-lessons';
export const phrases: Record<Scene, [string, string][]> = {
  quay: [
    [
      'Look at the departure board for the scheduled time of the harbor ferry.',
      'Busca la hora programada del ferry del puerto en el tablero de salidas.',
    ],
    [
      'The schedule listed the train at three thirty in the afternoon.',
      'El horario indicaba que el tren salía a las tres y media de la tarde.',
    ],
    [
      'I thought I saw a ferry leave early, but I was too far from the dock to see it clearly.',
      'Creí ver salir un ferry antes, pero estaba demasiado lejos del muelle para verlo bien.',
    ],
    [
      'Actually, I watched passengers board before the boat pulled away.',
      'En realidad, vi subir a los pasajeros antes de que zarpara el barco.',
    ],
    [
      'The station staff are currently checking the log.',
      'El personal de la estación está revisando la bitácora.',
    ],
    [
      'Until we see the record, I can only confirm the price.',
      'Hasta ver el registro, solo puedo confirmar el precio.',
    ],
    [
      'Then let’s report what each of us saw and say what hasn’t been confirmed.',
      'Entonces contemos lo que vio cada quien y digamos qué falta por confirmar.',
    ],
    ['I left the terminal before noon.', 'Salí de la terminal antes del mediodía.'],
  ],
  inquiry: [
    [
      'How far were you from the dock? Did you see passengers boarding?',
      '¿A qué distancia estabas del muelle? ¿Viste subir a los pasajeros?',
    ],
    [
      'The ticket confirms the schedule but it cannot confirm arrival.',
      'El boleto confirma el horario, pero no la llegada.',
    ],
    ['She saw the ferry but did not see it leave.', 'Vio el ferry, pero no lo vio salir.'],
    [
      'The scheduled departure is at noon. The actual time is still unknown.',
      'La salida está programada para el mediodía. La hora real aún se desconoce.',
    ],
    [
      'Terminal staff are currently checking a notice. The log is missing.',
      'El personal de la terminal revisa un aviso en este momento. Falta la bitácora.',
    ],
    [
      'The board shows three thirty. Is that a possible early arrival?',
      'El tablero indica las tres y media. ¿Podría ser una llegada anticipada?',
    ],
    [
      'Direct observation from a distance can be uncertain. Check the available record.',
      'Una observación directa a distancia puede generar dudas. Revisa el registro disponible.',
    ],
  ],
  accounts: [
    [
      'They both mention the scheduled departure of the ferry at three thirty.',
      'Ambos mencionan la salida del ferry programada para las tres y media.',
    ],
    [
      'She was nearby, but he was far from the dock.',
      'Ella estaba cerca, pero él estaba lejos del muelle.',
    ],
    [
      'I saw people boarding. She was still watching passengers board.',
      'Vi gente abordando. Ella seguía viendo subir a los pasajeros.',
    ],
    [
      'Neither can give us the actual time. The boat pulled away before I left.',
      'Ninguno puede darnos la hora real. El barco zarpó antes de que me fuera.',
    ],
    [
      'Both witnesses thought the train might have left early.',
      'Ambos testigos creyeron que el tren podía haber salido antes.',
    ],
    [
      'According to the terminal notice, staff are checking tickets. Ask at the information desk for the result.',
      'Según el aviso de la terminal, el personal revisa los boletos. Pide el resultado en el módulo de información.',
    ],
    [
      'Witness note. I thought the show had started, while she reported open doors and a pause.',
      'Nota de un testigo. Creí que la función había empezado, mientras que ella informó de puertas abiertas y una pausa.',
    ],
    ['It was over because of a problem with the log.', 'Terminó por un problema con la bitácora.'],
  ],
  press: [
    [
      'Editorial by a traveler. Just imagine the crowd! Surely travelers deserve an answer.',
      'Artículo de opinión de un viajero. ¡Imagínate la multitud! Sin duda los viajeros merecen una respuesta.',
    ],
    [
      'Apparently, staff ignored everyone. The crowd was reportedly small.',
      'Al parecer, el personal ignoró a todos. Según los informes, había poca gente.',
    ],
    [
      'An explainer checks a claim. A headline leaves out the evidence behind it.',
      'Un texto informativo verifica una afirmación. Un titular omite la evidencia que la respalda.',
    ],
    [
      'Ferry passengers are currently reviewing the schedule. Readers are checking the report.',
      'Los pasajeros del ferry revisan el horario ahora. Los lectores están revisando el informe.',
    ],
    [
      'The terminal is checking the notice. The actual departure time remains unconfirmed.',
      'La terminal revisa el aviso. La hora real de salida sigue sin confirmarse.',
    ],
    [
      'Actually, the log has not yet been confirmed. It was too early.',
      'En realidad, aún no se ha confirmado la bitácora. Era demasiado pronto.',
    ],
    [
      'The doors should be open. A warning might be better supported by facts.',
      'Las puertas deberían estar abiertas. Los hechos podrían respaldar mejor una advertencia.',
    ],
    [
      'A headline implies blame but describes only a review.',
      'Un titular insinúa culpa, pero solo describe una revisión.',
    ],
  ],
  desk: [
    [
      'A witness saw passengers boarding at three thirty. The board only shows the scheduled departure.',
      'Un testigo vio a pasajeros abordar a las tres y media. El tablero solo da la salida programada.',
    ],
    [
      'I would share a short update now because the delay was observed.',
      'Compartiría un aviso breve ahora porque se observó el retraso.',
    ],
    [
      'Hold the message and request the schedule. The time is still unconfirmed.',
      'Retén el mensaje y pide el horario. La hora sigue sin confirmarse.',
    ],
    [
      'Although readers might worry, we can report what she saw.',
      'Aunque los lectores podrían preocuparse, podemos contar lo que vio.',
    ],
    [
      'You might say a quick answer could confuse people. Are we taking an unnecessary risk? That is a real risk.',
      'Tal vez digas que una respuesta rápida podría confundir a la gente. ¿Corremos un riesgo innecesario? Es un riesgo real.',
    ],
    [
      'Travelers need news, but we should check the log. We can say exactly how it happened.',
      'Los viajeros necesitan noticias, pero debemos revisar la bitácora. Podemos decir exactamente cómo ocurrió.',
    ],
    [
      'Speed matters although we need evidence and a record.',
      'La rapidez importa aunque necesitamos evidencia y un registro.',
    ],
    [
      'Leave the doors open. We cannot confirm the start of the show.',
      'Deja las puertas abiertas. No podemos confirmar el inicio de la función.',
    ],
  ],
  edition: [
    [
      'A verified terminal log lists the scheduled departure and the actual time of the harbor ferry.',
      'Una bitácora verificada indica la salida programada y la hora real del ferry del puerto.',
    ],
    [
      'According to the first report, the bus left at three thirty-eight.',
      'Según el primer informe, el autobús salió a las tres y treinta y ocho.',
    ],
    [
      'We shared a cautious notice because a witness saw people boarding at three thirty.',
      'Compartimos un aviso prudente porque un testigo vio abordar a personas a las tres y media.',
    ],
    [
      'Although readers might worry, we did not claim an early arrival.',
      'Aunque a los lectores les preocupe, no afirmamos que hubiera una llegada anticipada.',
    ],
    [
      'This update replaces our earlier statement. We do not know why. The cause remains unknown.',
      'Esta actualización sustituye el comunicado anterior. No sabemos por qué. La causa sigue sin conocerse.',
    ],
    [
      'We waited because the board only showed the schedule. Travelers needed news.',
      'Esperamos porque el tablero solo mostraba el horario. Los viajeros necesitaban noticias.',
    ],
    [
      'They thought it might have started, but the record shows otherwise. We can now publish.',
      'Creyeron que podía haber empezado, pero el registro indica lo contrario. Ya podemos publicar.',
    ],
    [
      'She could not confirm the start time. It has not been confirmed.',
      'No pudo confirmar la hora de inicio. Sigue sin confirmarse.',
    ],
    [
      'Poster. Community screening at seven. A volunteer opened the doors before I arrived.',
      'Cartel. Proyección comunitaria a las siete. Una persona voluntaria abrió las puertas antes de que llegara.',
    ],
    [
      'The film was delayed. We still need to explain the uncertainty.',
      'Se retrasó la película. Aún debemos explicar la incertidumbre.',
    ],
  ],
};
