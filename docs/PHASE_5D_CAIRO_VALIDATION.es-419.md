# Fase 5D-4D · RPG B1 de El Cairo

[English](PHASE_5D_CAIRO_VALIDATION.md) · [Registro por actividad](PHASE_5D_CAIRO_VALIDATION.items.tsv) · [Contrastes independientes](PHASE_5D_CAIRO_VALIDATION.contrasts.tsv) · [Calidad del audio](PHASE_5D_CAIRO_VOICE_QUALITY.json)

Doce de las veinte aventuras pasaron la revisión independiente. El Cairo es la **propuesta 13**. [Estambul #46](https://github.com/togekk39/LingoQuest/pull/46) se aceptó en `25db1fd62099478123fcc7e2c3ce67b19946817c` y se integró en `453c48ea226dfe2a11b198e24dd7cb38fc842cf8`. La ruta conserva 24 unidades y 83 lecciones. Singapur mantiene su ficha de referencia. La evaluación final de B1 corresponde a Tokio.

## El intercambio de fotografía

Con `istanbul-cairo-invitation` de Maya se abre una conversación sobre las fotos del Bósforo. Quienes llegan desde el mapa ven un letrero de bienvenida. Ambos recorridos llevan al mismo encuentro con Salma, Sam, Luz y Jules. La [ruta](../packages/offline-engine/src/travel-route.ts) y la [ficha original](../apps/mobile/public/chapter-packs/6/cairo.json) sitúan el capítulo en El Cairo, Egipto, e introducen el tema de los accesos. El [portal de la gobernación de El Cairo](https://www.cairo.gov.eg/en/Pages/default.aspx) no fue accesible desde el entorno de compilación (HTTP 403). Se evita atribuir estas indicaciones a un sitio, una política de acceso o una institución real. El evento, el recinto, el clima, los accesos, el personal, los horarios y las reglas son ficticios.

Las [misiones](../content/source/cairo-missions.ts) usan la unidad `lq-cairo-instructions`. La tabla muestra los sufijos de las lecciones y los pasos sin el prefijo `cairo-`. La última columna cuenta los pasos de enseñanza y los ejercicios de cada misión, incluidos los ensayos.

| Misión | Objetivo | Actividad | Enseñanza / ejercicios |
| --- | --- | --- | --- |
| `change` | `unless` | Leer `original-read`, escuchar `notice-listen` y explicar el motivo del cambio de lugar. | 5 / 3 |
| `exception` | `unless` | Contrastar la regla con los perfiles, producir `unless` y `both`, hacer tres preguntas e indicar las rutas a Sam y a Luz por separado. | 5 / 9 |
| `relay` | `relay` | Leer y escuchar, usar `request`, `relay`, `sequence` y `ban` y corregir la confusión de Jules que quedó guardada. | 6 / 9 |
| `audiences` | `adapt` | Ordenar las acciones, escribir `people` y `coordinator` en cualquier orden, escuchar una pregunta y aclarar la duda. | 7 / 6 |
| `briefing` | `adapt` y `relay` | Volver a escuchar, comparar los avisos, enviar `write` y completar `workshop-listen`, `online`, una redacción y una autoevaluación oral. | 11 / 6 |

### Enseñanza y requisitos

El [plan maestro](curriculum/curriculum-master-plan.es-419.md) establece los ocho vínculos. Las [lecciones](../content/source/cairo-lessons.ts) presentan 14 expresiones y asignan nueve repasos. El registro detalla ejemplos, enseñanza previa y formas exactas por actividad. La práctica ofrece la misma enseñanza local. Se puede viajar sin rendir un examen adicional.

| Lección | Nuevo | Repaso | Requisitos |
| --- | --- | --- | --- |
| `unless` | unless, exception, gate, shaded, proceed | entrance, ramp, forecast | `lq-london-disruptions.conditions:form`, `lq-toronto-signup.rules:form`, `lq-nyc-options.routes:r` |
| `relay` | tell, remind, meet up, instructions, bring along | gate, exception, equipment | `lq-cairo-instructions.unless:form`, `lq-london-disruptions.confirm-info:s` |
| `adapt` | in other words, check in, applies to, gathering point | instructions, shaded, requirement | `lq-cairo-instructions.relay:s`, `lq-cairo-instructions.unless:r`, `lq-rome-problems.followup:w` |

## ¿Qué indicación corresponde?

El [estado con versión](../packages/course-pack/src/briefing.ts) conserva por separado el boletín anterior y el aviso vigente. El cambio de Salma se activa al completar la escucha e interpretar correctamente el mensaje. El [motor](../packages/offline-engine/src/briefing.ts) evalúa la respuesta de cada visitante antes de registrar las indicaciones. La libreta se abre a pedido.

| Información disponible | Acción necesaria | Estado tras el acierto |
| --- | --- | --- |
| Solo el boletín original | Consultar el aviso nuevo. La cita original es en la entrada principal a las 14:00. | El boletín se conserva. Por el calor, el punto general pasa a un lugar con sombra. |
| Necesidad desconocida | Preguntar por nombre a cada visitante. Consultar por separado a Salma dónde los recibirá la guía. | Cada respuesta revela un dato. Repetir la pregunta no agrega evidencia. |
| Sin necesidad de rampa | Usar el acceso norte a las 14:00. | Solo esa persona confirma su ruta. |
| Con necesidad de rampa | Confirmar que la guía espera adentro. Usar la entrada principal a las 14:00. | La persona recibe la ruta alternativa a la misma hora. |
| Persona o entrada incorrecta | Volver a preguntar o corregir la indicación individual. | Las rutas confirmadas siguen vigentes. |
| Jules piensa que todos usan el acceso norte | Aclarar quién debe usar la entrada principal. | La corrección sigue a las indicaciones afirmativas y la prohibición. Un simple «sí» deja la duda pendiente. |

El mensaje breve indica a los participantes las dos rutas, la hora y dónde estará la guía. Coordinación necesita el cambio, la hora que se mantiene, la regla general, la excepción, la guía, el pase, el orden de registro, la prohibición y una pregunta de comprensión. Se separan los borradores y las confirmaciones. El grupo pregunta si puede entrar a la exposición. Hay que resolver la duda antes del mensaje final de Historia. El caso de Estudio está identificado como práctica y usa sus propios datos y conversaciones. No crea respuestas, sellos ni invitaciones en Historia.

El [mensaje final](../content/source/cairo-english.ts) exige la hora, ambos accesos y su condición, traer el pase, mostrarlo al registrarse, unirse al grupo, esperar el registro antes de entrar a la exposición y comprobar la comprensión. Otro taller comunitario cambia del salón cuatro al siete a las 09:30. Ana se inscribió en línea. Hay que explicar la participación a distancia, transmitir la solicitud de enviar el comprobante, simplificar las indicaciones para el enlace y exigir permiso de coordinación antes de empezar. La redacción de cinco a siete oraciones y las seis prácticas orales permiten autoevaluarse. Completar la actividad en silencio no demuestra dominio del habla ni de la escritura libre.

## Evidencia y pruebas reproducibles

- La [evaluación](../packages/offline-engine/src/briefing-assessment.ts) usa frases completas revisadas y opciones de cláusulas ordenadas. Conserva polaridad, destinatario, cronología y límites de preguntas. “Use the north gate unless you need the ramp” demuestra la forma. “If you don't need the ramp, use the north gate” comunica la regla y deja pendiente producir `unless`. Se exigen ambas rutas cuando la consigna lo pide.
- “Use the north gate if you need the ramp” invierte la condición y afecta la escritura. “Unless you needs” en una regla reconocible afecta la concordancia. `tell`, `ask` y `remind` distinguen funciones. Se puede compartir o repetir el infinitivo en la secuencia revisada. Un infinitivo separado puede comunicar la prohibición. Si falta `to`, se puede activar el refuerzo con `pass` o `event pass`.
- Una afirmación en duda, una contradicción o una respuesta imposible de verificar no acredita un logro sin sustento. Se guarda el texto original. Las [pruebas del motor](../packages/offline-engine/test/cairo.test.ts) revisan evidencia guardada, reintentos, escucha con apoyo, errores pendientes y recuperación. El acierto guiado deja pendiente la demostración independiente. Una confirmación nueva y otra transferencia ocho días simulados después usan el reloj habitual.
- De los 132 registros de evaluación auditados, 33 corresponden a misiones (27 actividades independientes, cinco ensayos y una redacción) y 99 a práctica y repaso. Hay 12 retos de gramática, 12 de completar y cinco lecturas. Rigen los requisitos de enseñanza y evidencia independiente. Completar un espacio solo acredita el fragmento pedido. Se conservan los 13 rangos comunes y las reglas del viaje normal.
- El [validador](../scripts/cairo-validation.mjs) reproduce 258 filas, 942 comprobaciones distintas de calificación y 206 pruebas adicionales de límites de preguntas. Los 160 contrastes independientes incluyen 40 logros del objetivo, 22 respuestas solo comunicativas, 42 errores de contexto, 20 de forma y 36 respuestas no calificables. Se prueban en la fuente y el paquete instalado. La verificación curricular revisa 34 huellas de enseñanza, 132 de evaluación, 29 retos y 616 casos de calificación.

## Entrega sin conexión y revisión

El [catálogo v35](CHAPTER_PACKS.es-419.md) solo cambia El Cairo. El núcleo 7 mantiene `referenceRevision: 6`. Voz 3 admite los núcleos 6 y 7. Se conservan las nueve identidades, los archivos, los alias y el bloque originales. Se comparten otros ocho archivos y se agregan 167 grabaciones. Las 348 solicitudes usan recursos empaquetados, incluidas 28 escuchas formales y 13 respuestas. Los 184 MP3 distintos suman 3 143 088 bytes. Los [controles de audio](PHASE_5D_VOICE_VALIDATION.es-419.md) comprueban decodificación completa, voz y huellas. Solo una reproducción completa para la actividad y el intento vigentes aporta evidencia de escucha. La transcripción se mantiene como práctica con apoyo.

Las [pruebas de navegador a 390 × 844](../tests/e2e/cairo.spec.ts) cubren descargas interrumpidas y dañadas, reintento, reinicio sin conexión, ambos órdenes de destinatarios, evidencia después del apoyo, exportación, restauración e invitación a Singapur. El [recorrido de Estambul](../tests/e2e/istanbul.spec.ts) entra con la invitación de Maya. La importación repetida conserva el registro del capítulo. La respuesta de la ficha del núcleo 6 sigue siendo guiada. En el entorno local pasaron las 413 pruebas de Node, las 11 pruebas de voz de Python y las validaciones anteriores de Toronto, Londres, París y Estambul. Las pruebas específicas de navegador confirmaron ambos órdenes, la actualización y la recuperación en Estudio. Consulta los resultados finales de CI y Android del commit en la PR en borrador.

Ejecuta `node scripts/cairo-validation.mjs --verify` después de `npm run voices:audit`. Regenera los registros con el mismo script sin `--verify` solo al revisar cambios. La [reproducción de paquetes](CHAPTER_PACKS.es-419.md) incluye los comandos de generación y publicación. Faltan la aceptación independiente, la escucha de naturalidad, las pruebas en Android físico y la evaluación humana del lenguaje espontáneo.
