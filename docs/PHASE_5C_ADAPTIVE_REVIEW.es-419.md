# Repaso adaptativo de la fase 5C

[English](PHASE_5C_ADAPTIVE_REVIEW.md)

La cola común calcula el estado a partir del historial por objetivo canónico y dimensión. La historia y las lecciones pueden abrir la misma cola de repaso. El diagnóstico sigue siendo una fuente de evidencia diagnóstica. Las respuestas elegibles de los desafíos aportan a las dimensiones correspondientes. La app también puede retomar un repaso que quedó en curso en una ruta anterior. [Modelo de evidencia](PHASE_5C_LEARNING_EVIDENCE.es-419.md) · [Cola y candidatos](../packages/offline-engine/src/unified-review.ts)

## Programación y selección de ejercicios

La cola da prioridad a los errores pendientes y al material cuya fecha de repaso llegó. Después usa la próxima fecha. Si hay empate, prioriza los objetivos con una proporción mayor de respuestas incorrectas, con apoyo o que solo alcanzan el fin comunicativo. Una respuesta autónoma correcta programa otra comprobación con intervalos de 1, 3, 7, 14 y 30 días. Para ampliar el intervalo, el estudiante responde bien después de una demora, con una consigna distinta y tras demostrar el dominio inicial. La transferencia en el mismo día se registra por separado. Una respuesta incorrecta adelanta el repaso. Una respuesta con apoyo o que solo alcanza el fin comunicativo también puede reducir la espera. Se conservan la etapa de desempeño y las verificaciones de retención y transferencia anteriores. [Programación](../packages/offline-engine/src/learning-evidence.ts)

Los ejercicios candidatos deben evaluar el objetivo y la dimensión seleccionados, estar disponibles en el dispositivo y cumplir los prerrequisitos de enseñanza y lección que apliquen. La comprobación usa las dependencias de la fase 5B de la pregunta, incluidas las acepciones y formas requeridas. Si está disponible la instrucción formal necesaria, el repaso puede mostrarla antes de la práctica y registrarla. Si falta instrucción, el ejercicio queda pendiente hasta que se puedan enseñar sus prerrequisitos. El orden favorece consignas nuevas, contextos diferentes y ejercicios que no se han intentado recientemente. La vista de habilidades puede mostrar por separado otras dimensiones elegibles que aún tienen poca evidencia. [Integración del repaso](../packages/offline-engine/src/index.ts) · [Prerrequisitos de enseñanza](PHASE_5C_LEARNING_ARCHITECTURE.es-419.md)

## Refuerzo

Cuando las reglas de evaluación identifican un error, la cola adelanta una explicación y una práctica guiada que lo aborda. Las categorías incluyen omisión, concordancia, tiempo verbal, preposiciones, artículos, orden de palabras y acepciones de vocabulario cuando hay una regla aplicable. Un error menos específico también puede adelantar el repaso. [Reglas de errores](../packages/offline-engine/src/travel-learning.ts) · [Banco de práctica de Casa](../packages/offline-engine/src/travel-review.ts)

1. Un acierto guiado en la forma objetivo registra el apoyo para ese error. Una respuesta incorrecta, solo comunicativa o no evaluable deja pendiente el paso guiado. **Intentar otra vez** abre otro intento con apoyo.
2. El ejercicio de confirmación comprueba el mismo objetivo, dimensión y error en otro contexto con una consigna nueva. Quedan fuera las consignas que originaron el error o dieron apoyo, así como las respuestas recientes cuya solución ya se mostró.
3. Un acierto autónomo en la forma objetivo durante la confirmación resuelve el error pendiente. Si el banco instalado carece de un ejercicio elegible, **Comprobación pendiente** indica que el error sigue pendiente y que se guardó el apoyo completado.

La consigna, el borrador y el apoyo completado comparten un punto guardado para ese objetivo y dimensión, desde cualquier acceso al repaso. **Probar otra escena** abre la práctica de confirmación disponible. En una misión, **Volver al viaje** puede guardar el siguiente ejercicio y retomar la historia. [Selección del refuerzo](../packages/offline-engine/src/unified-review.ts) · [Puntos guardados](../packages/offline-engine/src/index.ts)

## Diagnóstico y desafíos

El diagnóstico recomienda un punto de partida. El estudiante puede volver a abrir el material introductorio. Los 13 niveles del curso conservan el temporizador, las vidas y los bancos diferenciados por dificultad. El menú de Casa tiene tres niveles jugables. La app comprueba el avance exigido en el curso o las misiones de Casa y los prerrequisitos de la fase 5B de cada pregunta seleccionada para esa modalidad y nivel. Cada pregunta debe coincidir con el contenido revisado y contar con registros de enseñanza formal para sus acepciones, formas y construcciones requeridas. [Diseño de desafíos](PHASE_5B_CONTENT_AUDIT.es-419.md) · [Requisitos de las preguntas](../packages/offline-engine/src/challenge-learning.ts)

El desafío también requiere aciertos autónomos en la práctica habitual pertinente. Una pregunta de lectura usa evidencia de comprensión de un pasaje evaluado de forma autónoma. Si la habilidad principal del curso carece de un ejercicio de lectura habitual, se puede usar otra lectura prevista para ese pasaje. En particular, el texto que combina familia y rutinas exige tanto identificar a familiares en `u01_l02` como comprender rutinas en `u02_l01`. Las preguntas de lectura de Casa también exigen evidencia de comprensión de un pasaje. Por ejemplo, la lectura sobre indicaciones de `u03_l04` puede servir para las preguntas de Casa sobre cómo llegar a un lugar. [Acceso a lectura](../packages/offline-engine/src/challenge-learning.ts)

Una pregunta de producción usa prácticas válidas en las que el estudiante escribió su respuesta sin ayuda. Un acierto autónomo al completar o corregir un texto puede dar acceso a un desafío sobre la misma estructura, incluso si el ejercicio anterior registra `grammar_understanding`. El registro de evidencia conserva la dimensión original del ejercicio. Para producir vocabulario en los desafíos de Casa, se comprueba la forma enseñada exacta en la respuesta guardada. [Acceso a producción](../packages/offline-engine/src/challenge-learning.ts)

Las comprobaciones se aplican a cada partida nueva, incluso al volver a jugar. Se conservan los sellos, puntajes, niveles e historial de respuestas. La historia, las lecciones y el repaso habituales son práctica sin temporizador. [Acceso a desafíos](../packages/offline-engine/src/challenge-learning.ts)

## Cobertura sin conexión

Un paquete instalado ofrece práctica que depende de los recursos audiovisuales. El archivo de repaso conserva las preguntas de texto elegibles con su versión original, por lo que se pueden volver a practicar contenidos anteriores entre capítulos y después de cambios de paquetes. La app valida el paquete de reemplazo antes de usarlo. Si falta una grabación, la pregunta requiere una fuente de audio compatible para medir la comprensión auditiva autónoma. La pronunciación y la comunicación espontánea quedan sin verificar mediante la transcripción y la grabación local. [Archivo y migración](PHASE_5C_LEARNING_ARCHITECTURE.es-419.md) · [Validación](PHASE_5C_VALIDATION.es-419.md)

## Reevaluación independiente

La cola normal puede repetir la práctica. Nunca devuelvas una prueba de salida expuesta como trabajo independiente. Tras un fallo practica cada modalidad pendiente sin revelar material inédito. Elige otra versión de la misma etapa. `reviewDate(first.finishedAt, 2)` programa el banco diferido a los siete días completos. Los ensayos adicionales no acortan la espera. Un fallo diferido conserva el primer éxito. Si el banco se agota, ofrece práctica y permite continuar el viaje. [Pruebas A2](PHASE_5D_TORONTO_VALIDATION.es-419.md)

## Repasar solo lo que demuestra la respuesta

Elige el apoyo por objetivo, dimensión y error identificado. Usa las mismas combinaciones de la tarea original con datos nuevos y pertinentes. Un error de andén requiere interpretar otro aviso. Un error de pasiva requiere elegir la concordancia y el participio en otro informe. Una pregunta directa o con infinitivo no resuelve el orden de la interrogativa indirecta con verbo conjugado. Si durante la confirmación gramatical se pregunta por la entrada equivocada, conserva la forma pendiente y asigna el nuevo error de acceso a la dimensión de la tarea.

Exige práctica guiada, una respuesta sin ayuda en otro contexto y una oportunidad de transferencia diferida por error. La guía registra apoyo sin sumar aciertos independientes. Limita la confirmación al error elegido. Comprueba que persista otro error pendiente, que repetir un envío no dé crédito adicional y que interrumpir o restaurar la sesión conserve el apoyo previo. Verifica la evidencia efectiva, `pendingErrors`, `remediationSupport` y los conteos independientes en el motor instalado.

## Significado equivalente y formas de práctica omitidas

En todos los capítulos posteriores de B1 y B2, aplica la **equivalencia semántica** en la actividad inicial, el refuerzo guiado, la confirmación independiente y el repaso diferido. Reutiliza la regla revisada con los hechos de cada caso nuevo. Acepta el cambio de orden que conserve hechos, referentes, función y sentido. No genera errores ni práctica adicional. Respeta la secuencia restante y cada decisión guardada.

**No demostrar una forma no es un error gramatical.** Una alternativa gramatical y precisa solo acredita la comunicación demostrada. No programes refuerzo gramatical, reduzcas el dominio ni resuelvas un error anterior por ese motivo. Un turno obligatorio puede pedir la forma y permitir un reintento con apoyo. Ante un error observado, conserva el apoyo hasta que otro caso sin ayuda confirme el objetivo específico. Comprueba por separado el siguiente caso diferido.
