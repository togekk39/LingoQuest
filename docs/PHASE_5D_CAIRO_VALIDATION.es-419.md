# Fase 5D-4D.1 · RPG B1 de El Cairo

[English](PHASE_5D_CAIRO_VALIDATION.md) · [Registro por actividad](PHASE_5D_CAIRO_VALIDATION.items.tsv) · [Contrastes independientes](PHASE_5D_CAIRO_VALIDATION.contrasts.tsv) · [Calidad del audio](PHASE_5D_CAIRO_VOICE_QUALITY.json) · [Antes y después](PHASE_5D_CAIRO_VALIDATION.corrections.tsv)

Trece de las veinte aventuras pasaron la revisión independiente hasta [El Cairo #47](https://github.com/togekk39/LingoQuest/pull/47). El commit `3899a8e649d0f7299e602829c15942c94aae16c9` se integró en `b67cee6595863922d89e695ba78943025f156ff9`. [Estambul #46](https://github.com/togekk39/LingoQuest/pull/46) se aceptó en `25db1fd62099478123fcc7e2c3ce67b19946817c` y se integró en `453c48ea226dfe2a11b198e24dd7cb38fc842cf8`. La ruta conserva 24 unidades y 83 lecciones. Singapur mantiene su ficha de referencia. La evaluación final de B1 corresponde a Tokio.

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
- El [validador](../scripts/cairo-validation.mjs) comprueba 258 filas, 1448 casos de calificación y 206 límites de preguntas adicionales. La verificación curricular revisa 34 huellas de enseñanza, 132 evaluaciones, 29 retos y 686 casos de calificación. Una prueba de compatibilidad compara el resultado y las dimensiones de 709 modelos y variantes de cláusulas del núcleo 7. Los controles se superponen y sus totales se informan por separado.

## Correcciones respecto al núcleo 7

La [comparación de 19 filas](PHASE_5D_CAIRO_VALIDATION.corrections.tsv) conserva respuestas observadas en `c030960b7f042cfb2aae561ffcad5776fc0f5982`. Cada fila incluye actividad, etapa, texto, resultado anterior y actual, errores, dimensiones, efecto en el dominio y prueba de regresión. Una corrección de diagnóstico nunca sustituye la respuesta ni la calificación de la persona.

| Hallazgo | Núcleo 7 | Núcleo 8 |
| --- | --- | --- |
| P2-1 · `both` | Los bloques correctos en orden inverso quedaban sin calificar en confirmación y transferencia. | Cada consecuencia conserva su condición en ambos órdenes. Dos cláusulas con *if* acreditan escritura y forma. *Otherwise* acredita comunicación. El acceso diferido es el sur. Invertir la regla afecta la escritura mediante `route_condition`. |
| P2-1 · `sequence` | La confirmación rechazaba repetir *to* y usar *wait outside after checking in*. | Compartir o repetir *to*, usar *afterward* y reformular la cronología funcionan en cada etapa. Invertir el orden activa `relay_order`. |
| P2-2 · `pattern.cairo.sequence` | *Join the group after checking in* se acreditaba bajo una definición específica de *and then*. | La opción A acredita una sola habilidad, transmitir acciones en orden. No se infiere otro logro por un conector específico. |
| P3-1 · `ban` | Agregar *the exhibition area* podía invalidar *to not*. Una indicación afirmativa podía señalar erróneamente a Jules como destinatario incorrecto. | *Remind … not to* acredita la forma. El discurso directo, otros verbos revisados y *to not* comunican. Omitir el límite activa `briefing_detail`, invertir el momento `relay_order`, dar permiso `relay_prohibition`, cambiar el destinatario `relay_recipient` y transmitir mal la forma negativa `reported_negative`. |

Los [marcos compartidos](../content/source/instruction-frames.ts) guardan opciones por cláusula y un ejemplo por marco. Los [datos del caso](../content/source/cairo-instructions.ts) varían en Historia, Estudio y las dos rutas de repaso. La respuesta completa debe coincidir con un solo marco. El taller acepta *start the workshop* con permiso de coordinación y acredita solo escritura. Las expresiones de la exposición no pueden sustituir las del taller.

### Por qué hay un solo objetivo para las instrucciones en orden

El currículo pide transmitir una secuencia a otra persona. La definición, la explicación en español, los ejemplos, la tarea y la pista enseñan *tell + persona + to* con acciones coordinadas (incluso repitiendo *to*), *before + -ing* o *after + -ing*. La primera acción sigue ocurriendo primero, aunque aparezca después en la oración. Una indicación directa comunica sin demostrar la transmisión. Omitir la marca del infinitivo en una indicación reconocible puede activar `reported_form`. Una transmisión correcta acredita un objetivo de escritura y uno de gramática. La práctica, la confirmación, la transferencia con otros datos y los dos requisitos de retos correspondientes usan la misma definición. La puntuación de fragmentos opcionales sigue separada.

**No se migra la evidencia.** Todos los aciertos revisados del núcleo 7 ya demuestran esta habilidad general. Se conservan la versión del material, la respuesta, el contexto y las ayudas originales. No se infiere qué conector se usó, no se premia retroactivamente una respuesta sin calificar ni se crea otro acierto. Una habilidad futura más específica requerirá nueva evidencia independiente. Se reabre en el núcleo 8 una Historia completada en el núcleo 7 con *after checking in* y se importa dos veces. Se conservan evidencia, historial de escucha y lectura, dominio, finalización, XP y sellos. Las respuestas de la ficha de los núcleos 6, 7 y 8 siguen siendo guiadas con `cairo:6`.

### Auditoría de los 15 objetivos

Los primeros tres identificadores llevan el prefijo `lq-cairo-instructions.` y los demás `pattern.cairo.`. Las actividades omiten `cairo-`. W indica escritura independiente, G producción gramatical, R lectura y L escucha con reproducción verificada. P indica práctica guiada de lectura. La acreditación independiente exige un intento nuevo sin ayuda. Cada actividad principal calificada también tiene versiones guiadas, de confirmación nueva y diferidas. Las seis familias W+G tienen repasos adicionales `-facts-` solo para escritura. El [registro por actividad](PHASE_5D_CAIRO_VALIDATION.items.tsv) especifica etapa, fuente, requisitos y objetivos por respuesta y error de cada versión.

| Objetivo | Actividades y dimensiones | Dato o desempeño comprobado |
| --- | --- | --- |
| `unless` | time, sort, profiles (P), policy-read (R), unless (W+G) | Regla general y caso excluido con *unless*. |
| `relay` | transform (P), reference-read (R), relay-listen, jules-listen (L), relay (W+G) | Indicar una acción a una persona identificada con *tell*. |
| `adapt` | simple (P), compare-read (R), final-listen (L), write (W) | Transmitir el aviso vigente y comprobar la comprensión. |
| `negative` | both (W+G) | Asociar las dos rutas con *if* afirmativo y negativo. |
| `ask` | ask (W) | Consultar por separado a cada visitante y a la guía. |
| `route` | profiles-listen (L), route-sam, route-luz (W) | Orientar según la necesidad confirmada de cada persona. |
| `change` | original-read (R), notice-listen (L) | Identificar qué datos del encuentro cambiaron. |
| `request` | request (W+G) | Pedir al destinatario correcto que actúe con *ask*. |
| `ban` | ban (W+G) | Recordar la prohibición antes del límite con *remind* y *not to*. |
| `sequence` | sequence (W+G) | Transmitir al grupo ambas acciones en orden cronológico. |
| `correction` | correction (W) | Corregir la suposición de Jules sobre la entrada. |
| `check` | clarification-listen (L), clarify (W) | Responder la pregunta y comprobar la comprensión. |
| `audience` | order, people (W) | Mantener la secuencia y explicar los accesos. |
| `coordinator` | coordinator (W) | Informar al equipo sobre el cambio y los detalles operativos. |
| `transfer` | workshop-listen (L), online (W), journal-free (autoevaluación) | Adaptar la indicación a la participación remota y al permiso explícito. |

Las otras 14 definiciones conservan su alcance. Una estructura enseñada como referencia para comprensión o escritura no genera evidencia gramatical. El crédito solo comunicativo deja pendiente la forma solicitada y no completa un turno obligatorio con un personaje.

## Reproducción de la evidencia

Los [casos independientes](../packages/offline-engine/test/cairo-stage-probes.ts) cubren 12 relaciones. A intercambia reglas completas, B mueve el resultado, C desarrolla una contracción, D repite *to*, E cambia *before* por un *after* equivalente, F compara prohibiciones directas y transmitidas, G agrega el objeto, H conserva un error de forma visible, I invierte la condición, J invierte la cronología, K cambia el destinatario y L convierte un dato obligatorio en pregunta. Hay omisiones, rutas contradictorias, accesos anteriores y objetos incorrectos.

Hay **492 pares únicos de actividad y respuesta**. Los 160 casos anteriores y los 337 por etapa comparten cinco pares. Dos diagnósticos anteriores ahora distinguen el permiso y la omisión del momento. Los casos por etapa cubren 58 respuestas principales, 92 guiadas, 92 de confirmación y 95 diferidas. El conjunto incluye 153 logros del objetivo, 93 respuestas solo comunicativas, 135 errores de contexto, 41 de forma y 70 respuestas no calificables. Los resultados esperados se redactan sin consultar el evaluador. Se usan los mismos casos en la fuente y el paquete instalado. Las pruebas del motor restauran un intento común antes de cada variante y revisan texto original, dimensiones, contadores y errores pendientes guardados. Repetir un identificador de intento conserva los registros, el estado de los personajes y los premios.

## Entrega sin conexión y revisión

El [catálogo v36](CHAPTER_PACKS.es-419.md) solo cambia El Cairo. Del núcleo 7 al 8 el tamaño pasa de 1 006 372 a 1 068 216 bytes. La lista canónica en UTF-8 de 132 objetos de ejercicio pasa de 141 901 a 175 868 bytes. Con los pasos que los contienen pasa de 350 653 a 397 215 bytes. Voz 4 mantiene las 190 identidades, los 184 archivos, los alias y los cuatro bloques de Voz 3. Ocho grabaciones didácticas adicionales cubren 14 solicitudes nuevas. Las 362 solicitudes tienen cobertura, incluidas 28 escuchas formales y 13 respuestas de personajes. Consulta la [verificación de voz](PHASE_5D_VOICE_VALIDATION.es-419.md).

Los [casos de navegador de 390 × 844](../tests/e2e/cairo.spec.ts) cubren instalación limpia, actualizaciones interrumpidas y dañadas desde 6/2 y 7/3, reintento, reinicio sin conexión, ambos órdenes de consulta y de destinatarios, explicación en español vinculada al intento, Estudio directo, repaso, exportación y restauración. [Estambul](../tests/e2e/istanbul.spec.ts) aporta la invitación de entrada. Consulta los resultados y el APK de desarrollo del commit probado en la [PR en borrador](https://github.com/togekk39/LingoQuest/pull/47).

Ejecuta `npm run voices:audit` seguido de `node scripts/cairo-validation.mjs --verify`. Omite `--verify` solo al regenerar los registros revisados. Faltan la aceptación independiente, las pruebas en Android físico, la escucha humana, la evaluación del lenguaje espontáneo y la retención a largo plazo.
