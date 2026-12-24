# Sídney · Revisión de la fase 5D-5A.12

[English](PHASE_5D_SYDNEY_VALIDATION.md) · [Hoja de ruta](PHASE_5D_ROADMAP.es-419.md) · [Publicación](CHAPTER_PACKS.es-419.md#sídney--catálogo-v51)

Sídney es la primera aventura de B2 y la propuesta para el capítulo 16. Se aceptaron de forma independiente quince capítulos hasta [Tokio #49](https://github.com/togekk39/LingoQuest/pull/49). El commit `ef619b4a6a2664101441774f1da578708a724597` de main incluye la versión aceptada `214a783955d0f340e5e8fd252237745f39e1f4e8`. La ruta conserva 20 destinos, 24 unidades y 83 lecciones. Las seis unidades de B2 abarcan 21 lecciones. Quedan pendientes Wellington, Nairobi, Ciudad del Cabo y la Antártida. La evaluación final independiente de B2 corresponde a la Antártida.

## Verificación de la fase 5D-5A.12

El [núcleo 29](https://github.com/togekk39/LingoQuest/commit/c6cfd911) reprodujo cinco defectos. El [commit de pruebas](https://github.com/togekk39/LingoQuest/commit/6e63408) fija los casos antes de [la implementación](https://github.com/togekk39/LingoQuest/commit/898da6b). Ejecuta los [303 contrastes](../packages/offline-engine/test/sydney-core29-review.json) con las pruebas de estabilización de Sídney. Los 165 casos principales se ejecutan en Historia y Estudio. Los demás cubren la práctica guiada, la confirmación y el repaso posterior.

| Comprobación                    | Núcleo 29 | Núcleo 30 |
| ------------------------------- | --------- | --------- |
| Respuestas válidas aceptadas    | 99/152    | 152/152   |
| Respuestas inválidas bloqueadas | 151/151   | 151/151   |
| Diagnósticos esperados          | 69/79     | 79/79     |
| Avances válidos                 | 96/172    | 172/172   |
| Avances inválidos               | 0/158     | 0/158     |

1. Las [confirmaciones guardadas](../packages/offline-engine/test/sydney-core29-history.json) pueden partir de un error en el núcleo 24 y práctica guiada en el 24 o el 25. Si se verifica una copia del 27 con el mismo borrador con pista, se mantienen cero aciertos independientes y queda pendiente `risk_location`. El control sin ayuda conserva un acierto. Dos importaciones conservan el texto, el identificador, los intentos y la experiencia. Un contraste incompleto del núcleo 29 sigue editable. Una respuesta correcta rechazada se puede volver a enviar sin recibir crédito retroactivo.
2. Al reabrir los comentarios visibles de comprensión auditiva, se registra de nuevo la transcripción. El navegador sin conexión comprueba una copia literal al volver después de 25 horas. La escucha conserva su independencia y la copia recibe `answer_shown`. Consultar en segundo plano o reproducir solo el audio no renueva la exposición. No se pueden reconstruir visualizaciones anteriores sin registro.
3. La condición del plan alternativo usa los mismos nombres de servicios y predicados negativos que el condicional independiente. La concesión conserva la salida confirmada.
4. Los lugares se vinculan con su sujeto en comparaciones y concesiones. Cualquiera de los hechos puede iniciar una cláusula con _whereas_. La defensa conserva la duración del cierre confirmado. El lector admite hasta 128 alternativas por segmento para conservar los índices de las decisiones y grabaciones.
5. Las propuestas para el taller conservan el plazo de reserva. Los contrastes de cupo admiten _holds_ y _can take_. Una cantidad incorrecta sigue generando `risk_access`.

Las 7118 comparaciones previas y los 30 controles de México, Lisboa, Londres, Tokio y Sídney conservaron sus resultados. Ocho contrastes nuevos con _whereas_ al principio pasaron de no evaluables a válidos frente a ambas versiones anteriores de Sídney. Las 24 simulaciones avanzaron 864 veces y bloquearon 336 decisiones incorrectas. El validador histórico no encontró discrepancias en 1322 casos y 830 transiciones.

El catálogo v51 conserva los 12 bloques y las 425 grabaciones para 662 solicitudes. Si se pausa la distribución, mantén las instalaciones nuevas en v50, conserva los lectores del núcleo 30 y los borradores y publica las correcciones en una revisión posterior. Quedan pendientes las pruebas en un dispositivo Android físico, la escucha humana y la aceptación independiente. Wellington sigue en pausa.

## Verificación de la fase 5D-5A.11

El [núcleo 28](https://github.com/togekk39/LingoQuest/commit/f935df4b) reprodujo los cinco problemas. El [primer commit de pruebas](https://github.com/togekk39/LingoQuest/commit/a5bc60d) conserva [495 entradas distintas](../packages/offline-engine/test/sydney-core28-review.json) y [registros y borradores](../packages/offline-engine/test/sydney-core28-history.json). La [prueba de regresión](../packages/offline-engine/test/sydney-stabilization.test.ts) comprueba la huella del conjunto y ejecuta las 297 entradas principales en Historia y Estudio con las decisiones previas correspondientes. Las otras 198 cubren práctica guiada, confirmación y repaso posterior.

| Comprobación                    | Núcleo 28 | Núcleo 29 |
| ------------------------------- | --------: | --------: |
| Respuestas válidas aceptadas    |   184/274 |   274/274 |
| Respuestas inválidas bloqueadas |   221/221 |   221/221 |
| Diagnósticos esperados          |    81/125 |   125/125 |
| Avances válidos                 |   230/356 |   356/356 |
| Avances indebidos               |     0/238 |     0/238 |

1. **Fuentes y lugares.** El dato pendiente carecía de un espacio para la fuente. Ahora cada dato del informe conserva su propia fuente, estado y lugar. El evaluador compartido admite el lugar antes de _remains_ o _yet_. El máximo de 13 espacios permite tres datos con esos elementos y cuatro límites para detalles opcionales. Siguen vigentes los controles de fuente, lugar, hora y certeza.
2. **Decisiones y taller.** Las preguntas, recomendaciones y avisos combinan los datos disponibles en cada rama. Solo se puede mencionar la salida confirmada de las diez. El aforo por sesión, el acceso, el plazo y la preferencia de Leo dependen del caso. Se ampliaron tres explicaciones previas. Se conservan los 162 identificadores y sus respuestas modelo.
3. **Exposición al texto.** La interfaz registra la transcripción automática después de evaluar la comprensión auditiva. Si se copia una oración completa de apoyo de una lectura visible, transcripción o respuesta mostrada durante las 24 horas siguientes, la escritura recibe la marca `answer_shown`. Se conserva el crédito auditivo. Escuchar sin ver el texto, coincidir en algunas palabras o consultar solo un ejemplo léxico incidental no basta. No se infiere visibilidad de registros antiguos de audio.
4. **Confirmación duplicada.** En la secuencia 25 → 26 → 27, una copia enviada podía borrar `risk_location` pese a la pista del borrador guardado. La corrección exige el error y la práctica guiada verificables, la pista del mismo ejercicio, lección y objetivo y la primera confirmación correspondiente. Se conservan texto, token, pista, intentos, XP e identidad previa. Al importar dos veces, el caso con pista sigue pendiente con cero aciertos autónomos y el control sin pista conserva uno. Las copias sin enviar recuperan el borrador original.
5. **Diagnósticos.** Las reparaciones ahora evalúan el mensaje completo con los mismos límites de oración y reglas de atribución que la calificación. El sujeto de una condición puede incluir varias palabras. Una corrección hipotética debe validar el mensaje entero antes de asignar el error.

Las pruebas del navegador esperan que Estudio guarde la tarea actual antes de consultar su registro. Al cerrar Repaso rápido, esperan que desaparezcan los comentarios y comprueban que se haya retirado la confirmación anterior antes de recargar. Al escribir el memorando, cada cambio contiene el borrador completo. Una escritura iniciada termina normalmente. Si ya hay una versión más reciente, se omite la copia que todavía espera para guardarse. Enviar o salir sigue esperando a que se guarde el texto final. Ambas rutas comparan los tres párrafos exactos en el editor, en el almacenamiento y tras recargar, con el tiempo de espera original.

La comparación entre capítulos conservó los 4 915 resultados y 30 controles. La simulación de rutas confirmó 864 avances previstos y bloqueó 336 elecciones incorrectas. Otras 88 variantes avanzaron por la rama prevista. Con Node 24, tras una ronda de calentamiento y tres alternadas por versión (1 485 evaluaciones por versión), la mediana pasó de 3,00 a 3,13 ms y el percentil 95 de 12,88 a 11,60 ms. En 80 repeticiones por entrada, el percentil 95 de P25 pasó de 8,42 a 9,52 ms y el de P26 se mantuvo por debajo de 0,01 ms. Son mediciones locales. Falta medir en un teléfono y escuchar el ejemplo nuevo.

Si se detiene la distribución, mantén las nuevas instalaciones en v49. Conserva los lectores del núcleo 29 y los datos guardados. Publica las correcciones en una revisión posterior. La aceptación independiente sigue pendiente y Wellington continúa en pausa.

## Verificación de la fase 5D-5A.10

El [núcleo 27](https://github.com/togekk39/LingoQuest/commit/9793dcbd) reprodujo los cinco problemas. El [primer commit de pruebas](https://github.com/togekk39/LingoQuest/commit/d0c54b9) fija [199 textos distintos](../packages/offline-engine/test/sydney-core27-review.json). El [segundo](https://github.com/togekk39/LingoQuest/commit/5cdfb2c) conserva [los registros y borradores históricos](../packages/offline-engine/test/sydney-core27-history.json). La [prueba](../packages/offline-engine/test/sydney-stabilization.test.ts) comprueba la huella de los datos, los resultados y las dimensiones. Repite 73 pares principales por separado en Historia y Estudio. Los otros 126 cubren la práctica guiada, la confirmación y el repaso posterior.

| Comprobación              | Núcleo 27 | Núcleo 28 |
| ------------------------- | --------: | --------: |
| Pares válidos aceptados   |    68/116 |   116/116 |
| Pares inválidos detenidos |     83/83 |     83/83 |
| Diagnósticos esperados    |     38/54 |     54/54 |
| Avances válidos           |     52/88 |     88/88 |
| Avances inválidos         |      0/58 |      0/58 |

1. El informe perdía el lugar cuando este aparecía antes de la fuente (C031). El [evaluador compartido](../packages/contracts/src/answer-grading.ts) ahora reconoce el lugar una sola vez dentro del mismo dato. Un [ejemplo de museo](../packages/offline-engine/test/answer-grading.test.ts) comprueba esa regla fuera de Sídney. Las [estructuras de Sídney](../content/source/sydney-english.ts) vinculan a la guía, la radio, el pronóstico y el aviso local con los datos que cada fuente puede respaldar (C025, C044, C053).
2. Algunas expresiones enseñadas funcionaban por separado y fallaban al combinarse. Las estructuras de estado, servicio y condición conservan la pasiva en presente perfecto (C003), una condición explícita, ambos requisitos de acceso, el cansancio y un antecedente para «it» (Minimal002, Minimal005, Minimal008, Minimal011). Las [lecciones](../content/source/sydney-lessons.ts) reutilizan seis ejemplos grabados en tres fichas de repaso. Se conservan los 162 identificadores de evaluación, las respuestas modelo y las réplicas asociadas.
3. Una lectura inconclusa, una condición copiada dentro del mensaje final y los comentarios reutilizados entre un dato y un informe podían otorgar crédito independiente. El [registro de exposición](../packages/offline-engine/src/sydney-history.ts) guarda las lecturas visibles antes del envío, verifica los comentarios con los registros guardados y reconoce enunciados completos entre modos. Una cita correcta permite avanzar con ayuda. Una redacción propia sigue siendo independiente. Las consultas en segundo plano respetan el vencimiento de 24 horas.
4. Una corrección de ubicación podía dejar un borrador guiado o de confirmación en la práctica tras una actualización por etapas. Las [pruebas de restauración](../packages/offline-engine/test/sydney.test.ts) comprueban el error pendiente, el intento guardado y la etapa antes de mover el borrador. Una edición más reciente queda activa y se conserva el texto original. Las pistas se mantienen. Las importaciones repetidas conservan los intentos y la XP. Solo se corrigen los errores o el crédito excesivo que se pueden demostrar. Un borrador anterior nunca otorga un acierto.
5. Las fórmulas de cortesía y las condiciones en orden inverso seguían vías distintas para el reconocimiento y la corrección (D009, D017, D019). Las mismas estructuras ahora admiten ambos órdenes y rechazan un servicio equivocado o un pronombre sin referente. Los [comentarios](../packages/offline-engine/src/risk-assessment.ts) conservan «should» en la recomendación, incluso en la práctica guiada. Las [pruebas en el navegador](../tests/e2e/sydney.spec.ts) cubren texto copiado, respuestas guardadas y actualizaciones interrumpidas.

En una actualización del núcleo 20 al 27 y luego al 28, la preparación anterior bloqueaba la nueva explicación de cortesía. [El identificador del registro](../packages/offline-engine/src/learning-prerequisites.ts) distingue ahora la revisión del material cuando se vuelve a preparar el mismo borrador. Las dos [pruebas por etapas](https://github.com/togekk39/LingoQuest/commit/28d67b7) conservan el texto, el identificador del intento y las dos explicaciones en Estudio y Repaso rápido. Repetir la preparación y la importación no duplica los registros. La respuesta posterior sigue contando como guiada.

Un control adicional de Repaso rápido detectó que «The bulletin confirms the beach is closed» solo se reconocía con «that». El evaluador permite omitir «that» después de «says» o «confirms» cuando la parte siguiente ya contiene un enunciado completo. Se mantienen los controles de fuente, sujeto, negación y contradicciones en las cuatro etapas. Agregar una fuente a un dato copiado no lo convierte en producción independiente. En las solicitudes de verificación, «is operating» da crédito de escritura. La práctica gramatical también exige «is running».

Los informes ya evaluados en los núcleos 20 y 21 pueden reenviarse sin cambios tras corregir una penalización. Se cotejan el intento guardado, su huella, el texto y los requisitos léxicos. Los ejemplos opcionales que no se usaron no bloquean el reintento con ayuda. Una edición que menciona a la guía aún requiere preparación. No se registra como estudiado un ejemplo que no se mostró.

Los 385 pares y las 434 transiciones anteriores siguen cumpliendo las expectativas. Hay casos comunes entre las pruebas. En Ciudad de México, Lisboa, Londres, Tokio y Sídney, los 4 117 resultados de la muestra y los 30 controles conservaron el resultado, el diagnóstico, los objetivos y el índice de la réplica. La exposición histórica sin registros verificables sigue sin conocerse. Quedan pendientes las pruebas en un dispositivo Android físico, la escucha humana y la aceptación independiente.

Si hay que pausar la distribución, mantén las instalaciones nuevas en el catálogo 48. Conserva los lectores del núcleo 28 y los registros en los dispositivos actualizados. Publica cualquier reversión en una revisión posterior y vuelve a comprobar la exportación, la restauración repetida y el reinicio sin conexión.

## Verificación de la fase 5D-5A.9

El [núcleo 26](https://github.com/togekk39/LingoQuest/commit/606c7ef1) reprodujo los cinco problemas. El [commit con las pruebas fallidas](https://github.com/togekk39/LingoQuest/commit/cbf0a11) fijó los [385 pares de ejercicio y respuesta](../packages/offline-engine/test/sydney-reports.json) antes de los cambios de producción. La [prueba](../packages/offline-engine/test/sydney-stabilization.test.ts) verifica 281 textos distintos y evalúa por separado Historia y Estudio en 217 pares principales. Los otros 168 pares cubren práctica guiada, confirmación independiente y repaso diferido. Las pruebas históricas se conservan por separado.

| Comprobación               | Núcleo 26 | Núcleo 27 |
| -------------------------- | --------: | --------: |
| Pares válidos aceptados    |   148/217 |   217/217 |
| Pares inválidos bloqueados |   144/168 |   168/168 |
| Diagnósticos esperados     |     54/78 |     78/78 |
| Avances válidos            |   164/230 |   230/230 |
| Avances inválidos          |    48/204 |     0/204 |

1. El [evaluador compartido](../packages/contracts/src/answer-grading.ts) conserva las líneas en blanco como límites entre datos en ejercicios con información complementaria. Se mantienen los saltos de línea simples. Un lugar puede preceder a una duración prevista. La prueba del museo comprueba el mismo límite fuera de Sídney. En Q020, ubicar el cierre en Circular Quay sigue siendo incorrecto aunque el párrafo siguiente mencione el ferry.
2. El [registro de transcripciones](../packages/offline-engine/src/sydney-history.ts) guarda la apertura real antes del envío, con hora, huella y sin objetivos de aprendizaje. Una cita literal en las siguientes 24 horas cuenta como práctica con ayuda aunque se cambie de modo. Escuchar solamente permite escribir de forma independiente. Los indicadores históricos sin hora de apertura no permiten determinar cuándo se vio la transcripción.
3. Tras un error documentado de orden en una pregunta indirecta, una confirmación correcta resuelve la corrección pendiente. Una pregunta directa posterior puede demostrar escritura. Solo una indirecta puede verificar la transferencia de esa estructura desde cualquier cola de repaso. Las preguntas directas anteriores a ese error conservan su crédito original.
4. Los [marcos de los informes](../content/source/sydney-english.ts) aceptan las expresiones oficiales sobre la ruta resguardada y el operador. Q028 admite “closed at Bondi until further notice” y conserva el lugar. La misma afirmación sobre Circular Quay recibe una explicación sobre la ubicación.
5. Las propuestas, excepciones y defensas comparten los nombres y pronombres del servicio de cada situación. Los contrastes admiten “is still”. El motivo para revisar el plan y el aviso al equipo usan las mismas referencias al servicio. Se mantienen la primera respuesta, la réplica grabada y los identificadores de los ejercicios.

Las [pruebas de actualización](../packages/offline-engine/test/sydney.test.ts) vuelven a importar los [registros de informes](../packages/offline-engine/test/sydney-core26-reports.json) y las [preguntas indirectas](../packages/offline-engine/test/sydney-core26-follow.json). Solo se recupera un error de lugar eliminado si coinciden la respuesta original, el diagnóstico original y la evaluación vigente. Se retira el crédito indebido comprobado y se conservan el intento original, la atribución anterior, los puntos de experiencia, las decisiones y los borradores editados. Un borrador nunca recibe un acierto retroactivo. Las [pruebas sin conexión](../tests/e2e/sydney.spec.ts) comprueban los resultados guardados al recargar.

La comparación con versiones anteriores conservó los resultados, errores, dimensiones de crédito e índices de réplica en las 2810 evaluaciones de Ciudad de México, Lisboa, Londres, Tokio y Sídney, además de 30 controles. Quedan pendientes la escucha humana, el uso en un dispositivo Android físico y la aceptación independiente.

Si hay que pausar la distribución, mantén las instalaciones nuevas en el catálogo 47. Conserva los lectores del núcleo 27 y los registros en los dispositivos actualizados. Publica una corrección posterior y comprueba la exportación, la restauración repetida y el reinicio sin conexión antes de reanudar.

## Verificación de la fase 5D-5A.8

Los fallos se reprodujeron en el [núcleo 25](https://github.com/togekk39/LingoQuest/commit/6ce899709578c0ceb6b689af314e9e457ea88dd2). El [commit 85a1e49](https://github.com/togekk39/LingoQuest/commit/85a1e49) agregó las pruebas que fallaban antes de las correcciones. Los [298 casos independientes](../packages/offline-engine/test/sydney-boundaries.json) cubren 256 textos distintos. La [prueba](../packages/offline-engine/test/sydney-stabilization.test.ts) comprueba la huella original y evalúa 154 pares de tarea y texto tanto en Historia como en Estudio. Los 60 diagnósticos forman un subconjunto. Los 624 pares anteriores, los 768 pares congelados y los 1 322 contrastes publicados se mantienen por separado.

| Comprobación                    | Núcleo 25 | Núcleo 26 |
| ------------------------------- | --------: | --------: |
| Respuestas válidas aceptadas    |   109/149 |   149/149 |
| Respuestas inválidas bloqueadas |   129/149 |   149/149 |
| Diagnósticos esperados          |     24/60 |     60/60 |
| Avances válidos                 |   128/154 |   154/154 |
| Avances indebidos               |    40/154 |     0/154 |

1. La cola de repaso determinaba la exigencia gramatical. Al cambiar a Escritura, dos preguntas directas podían resolver `question_order` y comprobar la gramática indirecta. El [registro de evidencias](../packages/offline-engine/src/index.ts) ahora consulta el error pendiente en todas las colas. “Is the beach still closed?” puede dar crédito de escritura. “Could you tell me if the beach is still closed?” puede confirmar la corrección. Con ocho días de intervalo, dos preguntas directas dan dos aciertos independientes de escritura y ninguno de gramática.
2. El [comparador de oraciones](../packages/contracts/src/answer-grading.ts) quitaba la puntuación antes de asignar cada lugar. En “The ferry might still be running. At Circular Quay, the exposed section is closed.” el lugar corresponde a la segunda afirmación. Solo los ejercicios con datos completos de apoyo conservan los separadores hasta verificar el dato. El lugar incorrecto bloquea el avance y genera comentarios de escritura.
3. El mismo comparador reiniciaba el conjunto de datos usados en cada límite. Cada ruta conserva ahora ese conjunto durante todo el informe. El sendero resguardado puede aparecer una vez antes o después de los datos principales. Repetirlo bloquea el avance. Los ejemplos del museo y de la guía comprueban la regla fuera de Sídney.
4. Los [marcos de Sídney](../content/source/sydney-english.ts) omitían la duración indicada en el aviso. “The exposed section is closed until further notice.” permite avanzar y cuenta como práctica con apoyo al copiarse de la lectura mostrada. Una paráfrasis distinta puede aportar evidencia independiente.
5. Las preguntas de seguimiento combinan las solicitudes revisadas con _if_ y _whether_. Los nombres breves y completos del servicio comparten las condiciones con _unless_ e _in case_. La defensa admite ambos órdenes de condición y acción antes o después de la concesión. Se mantienen los índices de las respuestas, los modelos y el audio.
6. Los [diagnósticos](../packages/offline-engine/src/risk-assessment.ts) validan todo el mensaje corregido antes de identificar el orden invertido, la excepción invertida o una precaución expresada como condición. Solo el error de orden afecta la producción gramatical. Los otros dos afectan la escritura.

La [migración](../packages/offline-engine/src/sydney-history.ts) verifica el intento y la lección originales antes de corregir la evidencia. Los [intentos guardados](../packages/offline-engine/test/sydney-core25.json) conservan el crédito de escritura. Un informe verificado del núcleo 25 que dependía de un lugar incorrecto o de un dato repetido conserva el resultado y la identidad anteriores. Se excluye el dominio sin respaldo. Si falta el intento, el registro queda intacto. No se otorgan aciertos, XP ni decisiones retroactivas. Las [pruebas del motor](../packages/offline-engine/test/sydney.test.ts) cubren importaciones repetidas y borradores simultáneos de repaso guiado y diario, incluidos los espacios, identificadores, historial de riesgos y XP. Las [pruebas del navegador](../tests/e2e/sydney.spec.ts) comprueban el cambio de cola, la lectura, los errores de lugar y las actualizaciones interrumpidas.

La comparación de cinco capítulos conservó 2 184 resultados con sus errores, objetivos e índices de respuesta y 30 controles adicionales. Los casos nuevos cubren vacíos de esa muestra.

Cuatro recorridos completos de Historia conservaron 36 turnos y una entrada de diario de 1 492 caracteres cada uno. Se probaron ambos órdenes de consulta, las tres salidas del ferry y el aplazamiento voluntario. Veintiocho envíos guardados de Historia y Estudio conservaron su evaluación tras la importación. Dieciocho comprobaciones cubrieron los borradores de los núcleos 20 a 25 al actualizar, tras importar dos veces el respaldo anterior y tras importar dos veces el actualizado. En los núcleos 20 y 21 fue necesario usar la pregunta anterior con _whether_ para reproducir el error original de orden.

La medición detectó normalizaciones repetidas y variantes de lugar innecesarias. Cada comparación ahora reutiliza las frases normalizadas y solo genera posiciones de los lugares presentes en la respuesta. Todavía debe coincidir la cláusula completa. En Linux x64 con Node 24.22.1, alterna las versiones anterior y nueva de `assessRisk` para cada entrada después de una pasada de calentamiento. Tres pasadas por los 298 casos dieron 894 llamadas por versión. La mediana y el percentil 95 del tiempo transcurrido en milisegundos pasaron de 0,92 y 9,90 a 0,91 y 7,97. En 60 pasadas por P25 y P26, las 120 entradas largas o mal formadas pasaron de 0,05 y 11,45 a 0,09 y 5,17. Estas mediciones excluyen los dispositivos Android físicos.

Para revertir la distribución, mantén v46 en los dispositivos que esperan la actualización. En los ya actualizados conserva el lector del núcleo 26, los intentos originales, los borradores y los archivos de voz compatibles. Publica la corrección en una versión posterior y comprueba el reinicio sin conexión y la importación repetida. Sídney sigue pendiente de revisión independiente.

## Verificación de la fase 5D-5A.7

Los [casos de la revisión independiente](../packages/offline-engine/test/sydney-stabilization.test.ts) proceden de `66224f62`. El commit `5ddcb2f` reprodujo los cinco problemas antes de aplicar las correcciones. El generador comprueba la huella del JSON original `de20fd5875037e78b08e1f40035a648a09bd102b765bfcb349d7a3bd6eb01e07`. Sus 320 textos forman 624 pares de tarea y respuesta. Los 768 pares anteriores se conservan en una prueba aparte.

| Comprobación                                          | Núcleo 24 | Núcleo 25 |
| ----------------------------------------------------- | --------: | --------: |
| Respuestas válidas aceptadas                          |   190/322 |   322/322 |
| Controles negativos bloqueados                        |   302/302 |   302/302 |
| Avances válidos en Historia y Estudio                 |   296/500 |   500/500 |
| Avances indebidos en Historia y Estudio               |     0/466 |     0/466 |
| Diagnósticos de precaución con el nombre del servicio |       0/8 |       8/8 |

1. Se registra la exposición tanto al ejemplo visible en el comentario como al modelo solicitado. Tras un error de certeza, vuelve a intentarlo con otras palabras e incluye la oración mostrada en un informe nuevo. El informe permite avanzar y cuenta como escritura con ayuda. Una redacción distinta y el audio sin transcripción siguen permitiendo crédito independiente. Para reconstruir una exposición automática anterior se exigen el ejemplo registrado y un reintento verificable marcado con esa ayuda.
2. Una pregunta directa sigue comunicando la idea. Cuando la comprobación exige _if_ o _whether_, “Is the beach still closed?” da crédito de escritura y mantiene pendiente el orden de palabras. Una pregunta indirecta completa y válida puede confirmar la gramática. Los [intentos anteriores](../packages/offline-engine/test/sydney-core24.json) incluyen el repaso a los ocho días. La corrección conserva la identidad original de la evidencia, los intentos y la XP.
3. Se admiten datos de apoyo completos en cualquier orden en el mismo límite entre cláusulas. Cada tipo se utiliza una sola vez en ese límite. El paquete admite hasta ocho tipos. Colocar el dato correcto del sendero resguardado junto al estado del ferry ya permite informar el cierre. Un dato contradictorio sigue impidiendo avanzar.
4. Las tareas sobre incertidumbre y los avisos de dos párrafos usan los mismos nombres completos y abreviados de servicios que las solicitudes. El segmento más grande contiene 67 alternativas. El lector admite hasta 80. Se siguen comprobando el acuerdo, el estado actual y la agrupación en párrafos.
5. El diagnóstico de precaución sustituye solo el conector y valida el mensaje completo con los mismos marcos. El nombre del servicio y el pronombre reciben la misma corrección de escritura cuando se usa _if_ en lugar de _in case_.

La comparación de cinco capítulos conservó los 2184 registros de resultados, errores, objetivos y réplicas. Las [pruebas sin conexión](../packages/offline-engine/test/sydney.test.ts) cubren reintentos, el plazo de 24 horas, evidencia histórica incompleta e importaciones repetidas. Las 32 comprobaciones de borradores de los núcleos 20 a 24 conservaron el texto, el identificador, los intentos y la XP. Las [pruebas de navegador](../tests/e2e/sydney.spec.ts) verifican el comentario visible, la confirmación, el repaso posterior y las actualizaciones interrumpidas.

En Linux con Node 24 se alternaron los mismos casos entre versiones tras el calentamiento. En 2256 llamadas a `assessRisk` por versión, la mediana y el percentil 95 de tiempo de CPU del hilo pasaron de 4,26 y 22,17 ms a 4,00 y 14,09 ms. En 120 llamadas con P25 y P26, el percentil 95 pasó de 14,39 a 12,93 ms. La normalización se reutiliza durante una sola comparación. Queda pendiente medir el rendimiento en un teléfono.

Para revertir la distribución, pausa la entrega y mantén el catálogo 45 en las instalaciones sin actualizar. En los dispositivos con núcleo 25 conserva el lector, los registros de modelos y la evidencia original. Publica una actualización correctiva y comprueba la exportación, la importación repetida y el reinicio sin conexión. Sídney sigue pendiente de aceptación independiente.

## Verificación de la fase 5D-5A.6

El [PR 50](https://github.com/togekk39/LingoQuest/pull/50) mantiene a Sídney como propuesta 16. La [matriz fijada](../packages/offline-engine/test/sydney-foundation.tsv) y el [programa de prueba](../packages/offline-engine/test/sydney-foundation.test.ts) siguen sin cambios desde la [auditoría](PHASE_5D_ENGLISH_AUDIT.es-419.md). Los grupos de revisión, contraste y reserva tienen 736 textos distintos en 768 pares de actividad y texto. Los 567 pares principales se ejecutan en Historia y Estudio. Con los 201 pares de repaso de una sola etapa suman 1,335 evaluaciones.

| Grupo | Pares | Pares con diferencias, 23 → 24 | Comprobaciones, 23 → 24 | Avances, 23 → 24 | Bloqueos, 23 → 24 |
| ----- | ----: | -----------------------------: | ----------------------: | ---------------: | ----------------: |
| M     |   726 |                        364 → 0 |         10,203 → 12,095 |        374 → 674 |         688 → 388 |
| P     |    26 |                          1 → 0 |               464 → 474 |          18 → 20 |           34 → 32 |
| H     |    16 |                          9 → 0 |               191 → 234 |           4 → 10 |           16 → 10 |

El programa cuenta los campos comparados, incluidas las comprobaciones adicionales de cada objetivo acreditado y cambio de estado exitoso. Una diferencia en el resultado, error, dimensión o transición marca el par una sola vez. Se mantuvieron los 1,134 intentos de transición. En el núcleo 24 avanzan 704 y se bloquean 430. Los inventarios anteriores descritos más adelante se ejecutan por separado. La [prueba de Historia](../packages/offline-engine/test/sydney-routes.test.ts) recorre 96 rutas de 36 decisiones cada una y rechaza 528 cambios incompatibles sin alterar el historial. También comprueba los tres modelos históricos de informes y las 75 consignas de repaso con respuesta breve de cada núcleo del 20 al 23.

La [comparación entre capítulos](../scripts/english-replay.ts) arroja filas idénticas para Ciudad de México (784), Lisboa (257), Londres (377), Tokio (251) y Sídney (515). Compara resultados, errores, objetivos e índices de réplicas. Los casos nuevos cubren omisiones de esa muestra. Por ejemplo, ahora se puede informar que el ferry de Circular Quay sigue sin confirmarse junto con un pronóstico de ráfagas sin recibir una penalización de lugar. Afirmar que saldrá sigue bloqueando el avance. Combinar ejemplos revelados cuenta como práctica con ayuda. Una pregunta indirecta sobre el servicio del ferry acredita escritura y gramática cuando se usa la forma enseñada.

Las [pruebas de persistencia](../packages/offline-engine/test/sydney.test.ts) cubren registros de ejemplos, práctica agotada, borradores entre habilidades e importaciones repetidas. Durante la verificación, abrir ambas habilidades tras actualizar el núcleo 20 borraba un borrador sobre el aforo. El núcleo 20 agrupaba esa consigna con el plan del taller. El commit `f0a7a8e` mueve el repaso sin terminar a la habilidad corregida y conserva ambos borradores, los intentos y los puntos de experiencia. Las [pruebas de navegador](../tests/e2e/sydney.spec.ts) comprueban actualizaciones interrumpidas desde los núcleos 19–23, huellas de voz, reinicios sin conexión y la pantalla de comprobación pendiente. La emulación en Chromium no verifica el funcionamiento en un teléfono Android ni la calidad de la escucha.

En el mismo equipo Linux con Node 24, `assessRisk` tardó 4.590/28.855 ms antes y 3.066/15.515 ms después (mediana y percentil 95, 2,256 llamadas tras el calentamiento). P25 y P26 por sí solos tardaron 0.061/7.799 y 0.144/9.587 ms (120 llamadas). Una medición aparte de CPU de 100 llamadas por caso atribuyó el aumento del percentil alto a la comprobación de cláusulas completas al diagnosticar el final largo sin coincidencia de P25. La mediana de la evaluación inicial se mantuvo cerca de 3.9 ms. Si solo hay puntuación, el proceso sigue terminando de inmediato. Se midió en una computadora de escritorio.

Ejecuta los comandos de auditoría y las comprobaciones de abajo. Compara el formato con las 88 advertencias originales. Consulta los [trabajos de CI](https://github.com/togekk39/LingoQuest/actions/workflows/ci.yml) y los [de Android](https://github.com/togekk39/LingoQuest/actions/workflows/android-apk.yml) del mismo commit para ver los resultados completos y el APK de desarrollo. Registra la revisión humana por separado.

### Reversión

Detén la distribución de la compilación afectada y fija el catálogo 44 para instalaciones nuevas. Para dispositivos que ya tengan el núcleo 24 o registros nuevos, distribuye una actualización de mantenimiento que conserve el lector de paquetes, la huella opcional del ejemplo y el historial guardado. Desactiva la evaluación nueva solo con contenido anterior compatible. Vuelve a probar la exportación, la importación repetida y el reinicio antes de distribuirla. Nunca sobrescribas versiones publicadas, borres borradores ni deduzcas del audio que se mostró un texto.

## Cambios de la fase 5D-5A.5

La [auditoría](PHASE_5D_ENGLISH_AUDIT.es-419.md) en `f2065b7` fijó la matriz y los registros antes de los cambios de producción. El núcleo 24 conserva los ejemplos grabados. La lista opcional `messageDetails` declara estructuras completas de apoyo. Cada segmento `['']` admite como máximo una de ellas. No hay recursión. Un segmento contiguo con una opción vacía y lugares introducidos por _at_, _from_, _in_ u _on_ permite ubicar el lugar tras el sujeto, antes de la hora final o al final de esa misma afirmación. Cada lugar se consume una sola vez. Las estructuras anteriores conservan su interpretación.

Las peticiones, condiciones, excepciones, precauciones y defensas reutilizan los nombres de servicio de cada etapa. La evaluación y los diagnósticos comprueban todo el mensaje. En la recuperación de preguntas, _is running_ sigue siendo obligatorio para acreditar la forma. La pantalla de habilidades y el repaso aplican la misma vigencia de 24 horas. Se conserva el borrador si coinciden tarea, lección y objetivo revisados. La reproducción explícita registra la huella del ejemplo. La migración solo reconstruye ejemplos previos de respuesta fija con exposición e intento comprobados. No otorga aciertos.

## Correcciones de la fase 5D-5A.3

Los [casos independientes de cd308421](../packages/offline-engine/test/sydney-composition.test.ts) agregan 988 pares de tarea y respuesta con 956 textos, incluidos 500 controles. Historia y Estudio prueban 712 transiciones cada uno con los mismos resultados previstos. Solo deben avanzar las 392 respuestas válidas. Cada una registra el texto original una sola vez y mantiene sin confirmar el estado del ferry.

1. El evaluador vincula cada lugar con su dato cuando aparece antes del verbo o de la hora. El informe acepta los seis órdenes de los datos. El sendero resguardado de Bondi puede estar abierto mientras el tramo expuesto sigue cerrado. Las tres etapas de repaso aceptan _bus service_, _train service_ y _lift service_ con la condición al principio o al final.
2. La práctica oral del evento sigue el plan actualizado. Si se aplaza el evento, la propuesta grabada sirve para empezar a defender la decisión. Si se reserva la biblioteca, la grabación explica la condición de acceso por la rampa. Las [pruebas sin conexión](../tests/e2e/sydney.spec.ts) comparan el ejemplo visible con la huella del audio reproducido en ambas rutas.
3. Una respuesta copiada de una lectura o transcripción visible sigue contando como práctica con ayuda aunque se le agreguen otros datos o párrafos. Se mantiene el límite de 24 horas. Escuchar solo el audio o usar una paráfrasis propia permite obtener crédito independiente.
4. Una pregunta distinta puede comunicar el mensaje y recibir crédito de escritura. Para confirmar la gramática se necesita la estructura solicitada. Si hay otra pregunta disponible, el repaso rápido la ofrece. De lo contrario, la lista muestra una comprobación pendiente hasta que se pueda volver a usar una pregunta.
5. Los [borradores](../packages/offline-engine/test/sydney-drafts.json) de los núcleos 20 a 22 y las [respuestas copiadas](../packages/offline-engine/test/sydney-copies.json) del núcleo 22 permiten probar la [migración](../packages/offline-engine/test/sydney.test.ts). Se eliminan las penalizaciones falsas verificadas sin otorgar aciertos automáticos. Abre la misma habilidad de escritura para terminar un borrador anterior como práctica con ayuda. La actualización directa y las importaciones repetidas conservan el texto, las consignas originales, los intentos, la XP, las decisiones y las correcciones válidas.

## Correcciones de la fase 5D-5A.2

Las [pruebas de composición](../packages/offline-engine/test/sydney-composition.test.ts) abarcan 1673 casos con 1649 respuestas distintas, incluidos 1069 controles negativos. También verifican 64 diagnósticos en la tarea inicial, la práctica guiada, la confirmación y el repaso diferido. Los 504 casos anteriores y el registro original se ejecutan por separado.

1. Vincula cada lugar con su dato. El cierre, el pronóstico y el servicio sin confirmar pueden aparecer en cualquier orden. Un dato adicional como la apertura del sendero protegido es compatible con el cierre del tramo expuesto. Los lugares incorrectos, los estados contradictorios y la certeza sin respaldo siguen bloqueando el avance.
2. Detecta la inversión en las preguntas indirectas con _if_ o _whether_. Revisa las afirmaciones sobre el servicio tanto con _operating_ como con _running_. Indica cómo corregir cada forma interrogativa solicitada.
3. Ajusta el aviso oral al acuerdo del grupo. La ruta del ferry usa el aviso grabado del ferry. La ruta de aplazamiento conserva su propio aviso. Las [pruebas de navegador](../tests/e2e/sydney.spec.ts) comparan el texto visible y la huella del audio reproducido sin conexión.
4. Durante 24 horas, identifica las oraciones copiadas de una lectura o transcripción visible, incluso al cambiar entre Estudio e Historia o restaurar la sesión. Escuchar el audio por sí solo no implica haber visto la transcripción. Una paráfrasis propia puede recibir crédito independiente.
5. Permite editar el repaso guiado de gramática si una solicitud breve u otra pregunta comunica el mensaje. Conserva el crédito de escritura y el error gramatical pendiente. Prueba otro intento tras recargar, una confirmación independiente y el repaso diferido tanto con _is running_ como con _Does … have_.

[Nueve intentos adicionales](../packages/offline-engine/test/sydney-upgrade.json) de los núcleos 20 y 21 comprueban la actualización al núcleo 22. Se retira la penalización de un error falso comprobado y una copia verificada pasa a contar como práctica con ayuda. Se conservan el envío y el resultado originales, el crédito ganado, los errores reales, las decisiones y la XP tras varias importaciones. Una respuesta pendiente se vuelve a abrir para editarla sin otorgar un acierto automático. Los registros ambiguos quedan intactos.

## Correcciones de la fase 5D-5A.1

La [matriz independiente](../packages/offline-engine/test/sydney-recheck.test.ts) reproduce los 504 casos de la revisión sobre 501 textos distintos. En el núcleo 20 fallaban 97 casos. La matriz se ejecuta con `npm test` y complementa los 1322 controles del registro. También comprueba los seis órdenes del informe y sus contradicciones en las cuatro etapas.

1. Las atribuciones y la hora se combinan con el cierre correcto. Un dato adicional desconocido queda sin evaluar. Una contradicción comprobable sigue bloqueando el avance.
2. Cada modelo de revisión, defensa, aviso al equipo, objeción y anuncio respeta el estado de la partida. Las [pruebas de navegador](../tests/e2e/sydney.spec.ts) comparan las huellas de las grabaciones reproducidas después de respuestas sin evaluar con las esperadas para la ruta de aplazamiento.
3. Al pedir el modelo se guarda la hora de exposición. En las 24 horas siguientes, repetir la tarea en Estudio o Historia cuenta como práctica con ayuda, incluso tras reiniciar o restaurar. Copiar un ejemplo visto en la lección o lectura también cuenta como ayuda. Una respuesta sin evaluar por sí sola no marca el modelo como visto.
4. Las solicitudes breves reciben crédito de escritura. Solo las preguntas que usan la forma solicitada aportan evidencia de producción gramatical para _is running_ o _Does … have_. El cálculo del cupo y la propuesta de sede tienen objetivos distintos.
5. Se admiten combinaciones de modales, preguntas directas e indirectas, _please_ al final, ambos órdenes de concesión y de la condición de respaldo y el cierre de la entrada sur. Una condición habitual sin _will_ comunica la idea. Una recomendación basada en el acceso anterior recibe una explicación sobre el cambio de condiciones.

Las [pruebas de actualización](../packages/offline-engine/test/sydney.test.ts) usan [15 registros del núcleo 20](../packages/offline-engine/test/sydney-core20.json) capturados en `e81794c2`. El motor comprueba el envío, el resultado, la actividad y la versión antes de corregir la evidencia. Conserva el intento original y el criterio anterior. Retira penalizaciones erróneas y crédito sin sustento, mantiene los errores reales y permite reenviar el borrador con ayuda. No completa turnos ni otorga puntos por la migración. Los registros antiguos no permiten determinar si se escuchó un modelo sin dejar constancia.

## Material para la revisión

El [registro de actividades](PHASE_5D_SYDNEY_VALIDATION.items.tsv) identifica la lección, la habilidad, las formas requeridas, la fuente, la consigna, los ejemplos, los comentarios y la huella digital. El campo `criteria_json` conserva los textos, las estructuras alternativas y las comprobaciones de cada ejercicio. El [registro de fuentes](PHASE_5D_SYDNEY_VALIDATION.sources.tsv) reúne 27 afirmaciones. El [registro de contrastes](PHASE_5D_SYDNEY_VALIDATION.contrasts.tsv) relaciona cada entrega con la evidencia y el avance esperados. Consulta el [inventario para la escucha](PHASE_5D_SYDNEY_VALIDATION.voice.tsv) junto con el [informe de señales](PHASE_5D_SYDNEY_VOICE_QUALITY.json).

### Currículo

Se mantiene la ficha de Sídney de la revisión 19 de Australia, con los textos originales de la radio, la guía, Sam y Luz. El identificador estable de la unidad de `australia` es `lq-hobart-risk`, «Interpret risk and defend a decision». La interfaz muestra Sídney.

| Lección canónica                | Práctica independiente                                                                             | Tres requisitos previos                                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `lq-hobart-risk.certainty`      | Matizar una afirmación, comparar fuentes y redactar un informe                                     | `lq-london-disruptions.conditions:form`, `lq-london-disruptions.confirm-info:l`, `lq-london-disruptions.notices:r` |
| `lq-hobart-risk.concede`        | Reconocer una objeción, comparar opciones, preguntar y distinguir condiciones reales e imaginarias | `lq-hobart-risk.certainty:form`, `lq-paris-recommendations.agree-view:s`, `lq-cairo-instructions.unless:form`      |
| `lq-hobart-risk.recommend-risk` | Justificar y ajustar la propuesta, responder a una objeción y explicar cuándo reconsiderarla       | `lq-hobart-risk.certainty:r`, `lq-hobart-risk.concede:s`, `lq-cairo-instructions.adapt:w`                          |

Cada misión tiene una introducción, secciones breves de enseñanza y práctica guiada de comprensión y producción. Se puede entrar directamente en cualquier misión desde Estudio. Cada una incluye el vocabulario, los ejemplos y las referencias gramaticales necesarios. El validador revisa cada ruta independiente e introduce 56 cambios de prueba que omiten o retrasan la enseñanza, quitan vocabulario o modifican sentidos, explicaciones, formas, traducciones y ejemplos. Otra comprobación recorre las palabras de cada segmento de respuesta. El validador curricular ejecuta 744 comprobaciones de evaluación para Sídney.

| Misión           | Enseñanza | Escucha | Lectura | Escritura | Autoevaluación oral |
| ---------------- | --------: | ------: | ------: | --------: | ------------------: |
| Pronóstico       |         3 |       1 |       1 |         1 |                   1 |
| Aviso            |         5 |       1 |       2 |         6 |                   1 |
| Puntos de vista  |         6 |       2 |       1 |         5 |                   1 |
| Alternativas     |         6 |       1 |       2 |         2 |                   1 |
| Cambio de planes |         6 |       0 |       1 |         8 |                   1 |
| Defensa          |         9 |       1 |       2 |         6 |                   2 |
| Taller           |         6 |       1 |       2 |         8 |                   1 |
| **Total**        |    **41** |   **7** |  **11** |    **36** |               **8** |

Los 54 ejercicios principales incluyen 14 tareas guiadas, 36 decisiones o respuestas obligatorias y cuatro textos abiertos. Cada intervención obligatoria cuenta con práctica guiada, confirmación y repaso posterior. Se suman 21 ejercicios de escucha, 12 de lectura y 75 de escritura. En total hay 162 ejercicios y 247 entradas en el registro al incluir diálogos, enseñanza, práctica oral y 29 desafíos opcionales. El destino conserva el formato de una etapa por capítulo, con 12 ejercicios de gramática, 12 para completar y cinco lecturas, entre ellas un pronóstico que invita a escuchar primero. Se mantienen los 13 rangos compartidos, los corazones y los tiempos. El aprendizaje ordinario no tiene cronómetro.

## Registro de decisiones ficticias

Todas las fechas y condiciones de servicio pertenecen al ejercicio. La libreta muestra las fuentes consultadas, sus autores y las horas. Permite ver por separado las versiones anteriores y compara las condiciones para el momento de la actividad. Consultar un servicio, expresar una impresión y confirmar un dato oficialmente tienen efectos diferentes. Las expresiones de probabilidad carecen de una escala numérica fija.

1. **16 de mayo de 2042, 07:00.** El plan inicial es fotografiar la costa de Bondi después de las nueve. La radio prevé viento leve y chubascos probables después del mediodía. Se clasifica una previsión antes de ver los datos registrados.
2. **08:00.** La guía transmite un aviso del parque. Podría haber ráfagas a las once. El tramo expuesto está cerrado, el sendero resguardado sigue abierto y falta la respuesta del operador. El pronóstico general sigue vigente. Se redacta un informe con tres afirmaciones.
3. **08:10–08:15.** A Sam le preocupa el viento. Luz prefiere viajar con asientos si es posible. La guía responde una pregunta de seguimiento. Se distinguen una concesión sobre un hecho, un contraste y una concesión hipotética.
4. **08:20–08:22.** Se puede consultar primero al grupo o el plano. La entrada sur ofrece ocho minutos a pie, rampa y asientos. Se permiten fotos sin trípode. El acceso norte requiere quince minutos. El grupo necesita asientos, acceso sin escalones y una caminata de diez minutos como máximo. Se puede proponer el sendero resguardado, el ferry condicionado a su confirmación o aplazar la salida por cansancio.
5. **08:35–08:40.** La solicitud deja el servicio sin confirmar. Se elige una salida. Solo la respuesta del operador confirma la de las 10:00 con rampa y asientos, informa la suspensión de las 11:00 o deja pendiente la del mediodía. Las dos últimas respuestas impiden tomar ese ferry. Se practican ambos órdenes del condicional, el registro formal de _If I were_, _unless_ e _in case_.
6. **08:45–09:00.** A las 08:50 la guía comunica un aviso del parque vigente desde las nueve. Se cierra la entrada sur. El acceso norte excede el límite. Que Sam vea el cielo despejado no reabre el tramo expuesto. Se recomienda el ferry confirmado o se aplaza la salida por cansancio. Sam pregunta por un plan de respaldo o por el sendero corto según la decisión. La respuesta debe abordar esa objeción. Luz confirma el acuerdo tras proponer una revisión si cambia el servicio. Dos párrafos separan la razón de la medida y la condición de revisión.
7. **17 de mayo.** Podría llover. Mia necesita acceso sin escalones para veinte personas y Leo prefiere un solo grupo. El aviso de las 09:00 cierra el patio por obras desde las 13:00. Se consulta la rampa a las 09:20. Se puede dividir al grupo en dos turnos de diez en un salón para doce o aplazar el taller para mantener al grupo unido. Tras una objeción, el aviso de las 10:00 elimina un turno. Se reserva la biblioteca accesible para veinte antes del mediodía o se aplaza el taller. Se avisa a las familias y se guarda la invitación para registrar observaciones y proponer mejoras con el voluntariado de conservación de Wellington. Se mantienen la ficha `new-zealand` y `lq-wellington-reporting`.

El motor guarda cada respuesta original, la réplica, las fuentes recibidas, la propuesta, su pérdida de vigencia, la revisión, la objeción, la defensa, el acuerdo, la condición de revisión, el mensaje y el desenlace del taller. Solo una fuente con autoridad sobre el mismo tema y lugar puede sustituir información anterior. El operador resuelve la consulta de una salida específica. Las pruebas cambian hora de vigencia, tema, lugar, tipo, autor y alcance. También bloquean consultas prematuras y repetidas. Estudio usa una simulación independiente con la salida confirmada de las 10:00 para la misión de defensa.

## Lengua y evidencia

Los siete audios conectados contienen 39, 40, 37, 39, 34, 80 y 78 palabras separadas por espacios. Los dos puntos de vista tienen voces distintas. Las cuatro lecturas independientes combinan avisos con horario, plano, restricciones del grupo e información de la sede. Se comparan fuentes en voz alta, se defiende una decisión durante uno o dos minutos aproximadamente y se adapta el mensaje para alguien ausente. Omitir la práctica oral o ensayar con un modelo no certifica la expresión espontánea.

Los textos abiertos abarcan un informe de riesgos, una comparación, un memorando de tres párrafos y una carta a las familias. El memorando pide fuentes e incertidumbre, acción y objeción, y luego una alternativa, una contingencia y una condición para revisar la decisión. El editor permite corregir antes de entregar y conserva borradores hasta el límite vigente de 2000 caracteres. Los textos abiertos quedan como `ungradable` con una guía de autoevaluación. El motor comprueba hechos y organización específicos solo en tareas delimitadas. Las formulaciones libres desconocidas pueden quedar sin verificar. Completar el capítulo no mide el dominio global de B2 ni otorga una certificación del MCER.

Los [casos independientes](../packages/offline-engine/test/sydney-probes.ts) establecen por separado las expectativas de gramática, hechos, alternativas comunicativas y transiciones bloqueadas. El generador de respuestas de producción no define los resultados esperados. Los 894 textos originales distintos tienen 912 relaciones con actividades y rutas. Hay 410 casos principales, cinco con suspensión y cinco sin confirmar, además de 164 por etapa de repaso. Repetir los 410 casos principales en Estudio da 1322 comprobaciones, con 830 transiciones en Historia o Estudio y 492 comprobaciones de repaso.

| Resultado esperado          | Antes de repetir en Estudio | Con Estudio |
| --------------------------- | --------------------------: | ----------: |
| Objetivo cumplido           |                         515 |         742 |
| Solo comunicación           |                          24 |          33 |
| Incompatibilidad contextual |                         301 |         439 |
| Forma incorrecta            |                          70 |         104 |
| Sin verificar               |                           2 |           4 |

Los 543 controles de hechos y forma incluyen fuentes, horas, lugares, certeza, condiciones, consecuencias y estados incorrectos, además de finales contradictorios. Otros cuatro controles sin verificar bloquean el avance. Separa cada línea del TSV por tabulaciones literales y decodifica `original_json` como JSON una sola vez. El validador compara el texto original, repite la evaluación y comprueba resultado, error, identificadores, dimensiones y estado. Hay 44 casos de varios párrafos con 28 textos distintos, incluidos saltos CRLF, tabulaciones y Unicode. Todas las comparaciones deben tener cero discrepancias.

Las [pruebas del motor](../packages/offline-engine/test/sydney.test.ts) revisan los intentos y el dominio guardados. Presentar como seguro un dato pendiente o como dudoso un cierre confirmado afecta la escritura. Los errores de condicional y la doble conjunción afectan la producción gramatical. La práctica guiada mantiene pendiente el error. La confirmación independiente lo resuelve y un repaso distinto ocho días simulados después registra el segundo acierto independiente. La transcripción y la escucha asistida cuentan como ayuda. Repetir el envío, reiniciar e importar varias veces conserva un único registro. Las pruebas de A2 en Toronto y B1 en Tokio mantienen sus propias comprobaciones de intentos, intervalos, escritura sellada y exposición. No se incluye material protegido de B2.

## Paquete y voces

| Archivo                   |     Bytes | SHA-256                                                            |
| ------------------------- | --------: | ------------------------------------------------------------------ |
| `catalog-v50.json`        |     7 747 | `a197559bb355c91384cfc2d96a8a498727385ac98ba33a6baeeed4ed0a8894a6` |
| `29/australia.json`       | 1 618 698 | `0e65afc3daf1e4a9eb0c936aed8112468e1aeea8edba43514806deed11d43fdf` |
| `voice/australia/12.json` |   327 352 | `4ffc1f558e4ced5043685ddaaa588f4118c78b0c7e989c563f638ac751c8cc14` |

Todas las demás entradas coinciden con v49. Voz 12 admite los núcleos 19 a 29. Las 660 solicitudes, incluidas 28 de evaluación, se resuelven localmente con 427 identidades y 425 archivos en 12 bloques de 9 575 136 bytes en total. Una instalación nueva descarga 11 521 186 bytes. La actualización desde el núcleo 28 con Voz 11 descarga 1 964 194 bytes. Reutiliza los 11 bloques anteriores y agrega uno de 18 144 bytes. Las cifras excluyen el catálogo y los datos de transporte.

La versión fijada de Kokoro mantiene las voces en inglés británico de la guía y la radio, y en inglés estadounidense del narrador, Sam y Luz. Las comprobaciones automáticas cubren fonemas, MP3 de 24 kHz y 48 kbps, duración, pico, RMS, huellas, alias y reproducción sin la voz del sistema. La señal más larga dura 26,28 segundos. Todas las velocidades usan la misma grabación. Queda pendiente la escucha humana.

## Reproducción y revisión independiente

En una copia limpia con Node 24, ejecuta los siguientes comandos. Para regenerar los cuatro registros tras un cambio intencional, ejecuta `npx tsx scripts/sydney-validation.ts` antes de verificar. Para las pruebas del navegador, inicia `PORT=3000 npm run preview` en otra terminal. El flujo de Android prepara las herramientas nativas fijadas, ejecuta las pruebas nativas, compila y verifica la firma.

```sh
npm ci
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
git diff --exit-code -- docs/PHASE_5D_VOICE_COVERAGE.json docs/PHASE_5D_VOICE_COVERAGE.tsv
npm run voices:verify-integrity
npm run voices:verify
python3 -B -m unittest discover -s tests/voice
for city in toronto london paris istanbul cairo; do node "scripts/$city-validation.mjs" --verify; done
npx tsx scripts/singapore-validation.ts --verify
npm run check
npm test
npm run test:sql
npm run format:check
npm run build:web
npm run build:android
npm run test:e2e -- --workers=2
npm run build:apk
```

- [ ] Repite ambas rutas móviles completas en 390 × 844 y 360 × 740. Revisa ambos órdenes de consulta, la afirmación infundada, la corrección guiada, la reproducción sin conexión, el memorando restaurado, el taller y la invitación guardada. Prueba aparte la tercera respuesta del operador.
- [ ] Revisa la ficha archivada de v13 y las actualizaciones desde Núcleo 19 con Voz 2, Núcleo 20 con Voz 3, Núcleo 21 con Voz 4, Núcleo 22 con Voz 5, Núcleo 23 con Voz 6, Núcleo 24 con Voz 7, Núcleo 25 con Voz 8, Núcleo 26 con Voz 9, Núcleo 27 con Voz 10 y Núcleo 28 con Voz 11. Interrumpe la instalación, altera el núcleo y el último bloque, comprueba la reproducción y el registro anteriores y vuelve a intentarlo. Verifica la invitación de Tokio y los registros previos de Singapur, Toronto y Tokio al restaurar el respaldo.
- [ ] Escucha cada fila del inventario con altavoces y audífonos. Revisa Bondi, Sydney, Circular Quay, las consonantes finales de _gusts_, las contracciones, la acentuación, la continuidad de voces, el ritmo, las pausas y el tono en cada velocidad.
- [ ] En un teléfono Android ARM, prueba el paso a segundo plano, el almacenamiento limitado, el reinicio sin conexión, el espacio del teclado, los borradores largos, el desplazamiento, las etiquetas del lector de pantalla, la omisión del habla y el audio sin voz del sistema.
- [ ] Revisa de forma independiente la autoridad de las fuentes, ambas decisiones justificables, las alternativas accesibles, los comentarios y la calidad oral y escrita sin observar. Registra por separado la aceptación.
