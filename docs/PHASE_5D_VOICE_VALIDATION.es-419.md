# Validación de voz de la fase 5D

[English](PHASE_5D_VOICE_VALIDATION.md)

Usa el [TSV por requisito](PHASE_5D_VOICE_COVERAGE.tsv) y el [resumen JSON](PHASE_5D_VOICE_COVERAGE.json) para revisar la cobertura. Cada requisito corresponde a un punto donde el estudiante puede usar la voz e incluye el hablante, el uso y la respuesta verificable que depende del estado. El recuento de archivos describe el tamaño y el origen de los recursos. Para aceptar la fase deben estar disponibles todos los audios necesarios, reproducirse desde la app habitual, pasar la revisión de calidad y funcionar sin conexión en un dispositivo.

## Integración y punto de partida

El PR [#38](https://github.com/togekk39/LingoQuest/pull/38) se integró en `7365271b41b9f544cba0f24e46e3147fa3df9953`. El PR [#37](https://github.com/togekk39/LingoQuest/pull/37) se integró después en `a18d66323b09fb97077e1affc4e4990782f02261`, el punto de partida de este trabajo. El catálogo v16 ya combina Lisboa revisión 21 con las cinco actualizaciones de voz de la revisión 20. El material base incluye los ID de vocabulario corregidos, el escenario de planificación, la separación entre Historia y Aprender y el refuerzo específico.

La vista previa del PR #37 en `8c10e59` tenía su propio catálogo v15 con contenido de Lisboa y estaba fijada a un commit. El catálogo v15 en main venía del PR #38 y conservaba la tarjeta anterior de Lisboa. El catálogo v16 en main sirve Lisboa revisión 21. GitHub registra `v2.1.0` y `v1.0.0` como versiones estables de la app. Los APK de desarrollo siguen pudiendo leer sus respectivos catálogos históricos en sus commits fijados. El catálogo v17 usa capítulos base de revisión 22 y manifiestos de voz de revisión 1 para las seis aventuras. Las otras 14 entradas conservan su contenido de v16. [Versiones estables](https://github.com/togekk39/LingoQuest/releases) · [Paquetes de capítulos](CHAPTER_PACKS.es-419.md)

Las filas iniciales de v16 describen las claves de audio integradas y el tamaño del paquete. Varias claves pueden apuntar a la misma grabación. La columna de personajes indica las claves de respuestas de Piper añadidas recientemente. El resto incluye Flite, grabaciones preparadas para el curso y otros clips ya empaquetados. La app inicial priorizaba la voz del sistema en algunos puntos de Historia y Aprender, incluso con grabaciones disponibles.

| Capítulo                    | Revisión | Bytes del paquete | Claves de audio integradas | Claves de respuesta de Piper |
| --------------------------- | -------: | ----------------: | -------------------------: | ---------------------------: |
| Mi lugar de origen (`home`) |       20 |         8,175,382 |                        341 |                            1 |
| Ciudad de México (`mexico`) |       20 |         4,475,580 |                        298 |                            7 |
| Cartagena (`colombia`)      |       20 |         6,533,072 |                        518 |                          281 |
| Cusco (`peru`)              |       20 |         3,830,612 |                        208 |                           28 |
| Salvador (`brazil`)         |       20 |         5,235,758 |                        416 |                          127 |
| Lisboa (`chile`)            |       21 |         4,631,019 |                        216 |                            0 |

La auditoría informa por separado de la existencia de un recurso, la disponibilidad de una grabación neuronal, su disponibilidad en los puntos de reproducción habituales, las respuestas dinámicas admitidas y los recursos que se pueden reproducir sin voz del sistema. Revisa las filas pendientes por capítulo y uso antes de aceptar la cobertura. Distingue las grabaciones de compatibilidad de las voces candidatas finales al leer los resultados. [Audio histórico de personajes](PHASE_5D_NPC_VOICE.es-419.md) · [Arquitectura de voz](PHASE_5D_UNIFIED_VOICE_ARCHITECTURE.es-419.md)

## Auditoría histórica del catálogo v17

El inventario estático incluye las 20 tarjetas de viaje publicadas, 32 lecciones de Aprender, Historia de los RPG, Repaso, la prueba de orientación y Pronunciación. Excluye las actividades de solo texto y el texto libre del estudiante. Los escenarios de equipo y planificación usan sus evaluadores reales sobre casos admitidos y acotados. Las 285 respuestas de equipo observadas siguen pendientes de aceptación en la app habitual.

| Medida de requisitos                                                            |      Base v16 |    Actual v17 |
| ------------------------------------------------------------------------------- | ------------: | ------------: |
| Seis capítulos RPG con recurso empaquetado                                      | 3,795 / 3,897 | 3,795 / 3,897 |
| Seis capítulos RPG con audio neuronal identificado                              |   653 / 3,897 |   653 / 3,897 |
| Seis capítulos RPG con audio neuronal del perfil asignado                       |     0 / 3,897 |     0 / 3,897 |
| Seis capítulos RPG en el recorrido con audio empaquetado y sin voz del sistema  | 2,713 / 3,897 | 3,795 / 3,897 |
| Respuestas dinámicas admitidas con audio                                        |     695 / 745 |     695 / 745 |
| Escucha formal con la grabación exacta en el recorrido de reproducción          |     277 / 284 |     284 / 284 |
| Inventario completo en el recorrido con audio empaquetado y sin voz del sistema | 3,072 / 4,386 | 4,284 / 4,386 |

Las 102 filas pendientes incluyen 40 ejercicios de pronunciación y 12 diálogos de misiones del curso original en Mi lugar de origen, y 50 combinaciones dinámicas de hablante y texto en Lisboa. Resuelve estos faltantes antes de aceptar el audio sin conexión como completo. El audio neuronal migrado contribuye a la disponibilidad de los recursos. Los perfiles de personajes candidatos y sus muestras están pendientes de aprobación y se conservan aparte del catálogo migrado. [Cobertura por actividad](PHASE_5D_VOICE_COVERAGE.tsv) · [Totales de cobertura](PHASE_5D_VOICE_COVERAGE.json)

## Tamaños de recursos del catálogo v17

| Capítulo           | Bytes del capítulo base | Bytes del manifiesto | Bytes de MP3 | MP3 distintos por paquete |
| ------------------ | ----------------------: | -------------------: | -----------: | ------------------------: |
| Mi lugar de origen |               5,446,887 |              231,010 |    1,968,508 |                       326 |
| Ciudad de México   |               1,145,689 |              173,194 |    2,479,576 |                       296 |
| Cartagena          |               1,464,611 |              309,146 |    3,780,196 |                       517 |
| Cusco              |               1,572,103 |              126,524 |    1,687,352 |                       208 |
| Salvador           |               1,491,635 |              244,824 |    2,768,134 |                       413 |
| Lisboa             |               1,463,043 |              132,557 |    2,369,208 |                       216 |

La migración a v17 copia los bytes de los audios publicados en archivos independientes. Los seis paquetes contienen 1,760 MP3 distintos que suman 13,873,129 bytes. Guardar los archivos de cada paquete por separado ocuparía 15,052,974 bytes de audio. La migración agrega cero grabaciones didácticas sintetizadas nuevas. La revisión base 22 conserva en `voicePack.materialRevision` el valor anterior, 20 o 21, para que avance la entrega de audio mientras la evidencia existente y los requisitos de los desafíos siguen usando la misma versión formal. [Catálogo v17](../apps/mobile/public/chapter-packs/catalog-v17.json)

## Pruebas iniciales y publicación de v17

Ejecuta este conjunto sobre la revisión candidata y registra el commit y los resultados observados. El comando de integridad comprueba el inventario y los audios. El comando estricto comprueba también la cobertura. Una ejecución de un PR anterior valida esa revisión anterior.

```sh
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run check
npm test
npm run build:web
npm run build:android
npm run build:apk
npm run test:e2e
```

Usa `npm run --silent voices:audit -- --requirements` para exportar los requisitos estructurados para la preparación de perfiles y audio.

Inicia `npm run preview` antes de Playwright y usa el origen predeterminado en localhost o el `E2E_BASE_URL` configurado. Registra los enlaces de Push CI, Pull Request CI y Android APK para los mismos cambios, la verificación de la firma y el SHA-256 del APK, y si el APK consulta el catálogo v17 y los audios correspondientes. Los perfiles candidatos y las muestras tienen su propio registro de revisión y publicación. [Recursos de voz de terceros](THIRD_PARTY_VOICE_RESOURCES.es-419.md)

La migración se reprodujo desde v16 y coincidió con los bytes del catálogo v17 entregado. Pasaron las verificaciones de currículo, publicación del curso, paquetes de capítulos, tipos, lint e integridad de voz. Pasaron 57 pruebas específicas de repaso, avance de escenarios, evidencia de aprendizaje y requisitos de desafíos. La verificación de voz comprobó los bytes de los 284 requisitos de escucha formal. La verificación estricta señaló las metas pendientes de audio y perfiles que se indican arriba.

Se completaron las exportaciones de Expo para Web y Android. La preparación nativa del APK comprobó la configuración independiente, el ajuste de respaldo sin conexión y el certificado de vista previa fijado. Las [comprobaciones de GitHub Actions](https://github.com/togekk39/LingoQuest/actions?query=branch%3Acodex%2Fphase-5d-unified-voice) del commit registran las pruebas completas y el APK firmado cuando la compilación termina correctamente.

## Revisión de voces candidatas

La comparación usa Kokoro v1.0 para las voces provisionales de EE. UU. y Reino Unido y la narración estadounidense, y el modelo publicado Piper LJSpeech medio como referencia. Kokoro ofrece varias voces de un mismo acento en un flujo de generación sin conexión con versiones fijadas. Compara cada pista con las mismas frases de diálogo y enseñanza. Confirma las voces de los personajes y de la enseñanza mediante escuchas y completa la revisión de fuentes antes de usar los perfiles en todo el currículo. [Escuchar la comparación](THIRD_PARTY_VOICE_RESOURCES.es-419.md) · [Registro de perfiles candidatos](../content/voice/profiles.v1.json)

## Aceptación auditiva y en dispositivos

| Área                     | Observaciones que se deben registrar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fuente y hablante        | Reproduce líneas fijas de Historia, respuestas a la presentación en Mi lugar de origen, vocabulario y gramática de Aprender, Repaso, Pronunciación, la prueba de orientación y los desafíos sin voz del sistema. Repite con la voz del sistema activada y comprueba la fuente real. Compara a Sam y Luz entre capítulos y entre líneas fijas y respuestas. Compara las mismas frases con distintos hablantes y con voces candidatas de EE. UU. y Reino Unido.                                                                                                        |
| Respuestas de escenarios | Comprueba el pedido actual, las cantidades, a quién corresponde cada plato, los ingredientes añadidos o retirados, las sustituciones y la cuenta final en Cartagena. Prueba el conocimiento y las dudas de testigos en Cusco y el reparto, disponibilidad, capacidad, avance y finalización de tareas en Salvador. Prueba los horarios confirmados y sin confirmar, las respuestas de disponibilidad, los lugares alternativos, los ofrecimientos y los avisos en Lisboa. Usa el estado real y comprueba toda la secuencia después de editar una respuesta anterior. |
| Evidencia de escucha     | Reproduce completo el audio exacto aprobado y envía una respuesta autónoma. Repite si falta el audio, se interrumpe o falla la reproducción, se consulta la transcripción, se usa una pista o se solicita una voz alternativa. Revisa la evidencia que genera cada caso. Tras instalar y retirar un paquete de voz, revisa la evidencia archivada, los requisitos de desafíos y los respaldos.                                                                                                                                                                       |
| Calidad de audio         | Escucha cada candidato con los mismos enunciados. Revisa los nombres de las letras, valores numéricos y horarios, nombres de personas y lugares, contracciones, `can` y `can't`, y las tres terminaciones regulares de `-ed`. Revisa volumen, silencios, saturación, encadenamiento y comprensión a velocidad normal y lenta. Registra la persona que revisó, el perfil, la muestra y la evaluación.                                                                                                                                                                 |
| Android físico           | Completa desde Mi lugar de origen hasta Lisboa con las descargas instaladas y sin voz del sistema en inglés. Reinicia en modo avión. Prueba la cancelación o corrupción de una transferencia, el reintento, la conservación de la versión compatible anterior y el retiro de un capítulo mientras otro usa audio compartido. Comprueba la cancelación al navegar, al pasar a segundo plano y al empezar a grabar, y luego reproduce el audio de otro personaje.                                                                                                      |
| Integración              | Prueba con una instalación y un respaldo anteriores, el material de Lisboa revisión 21 y la continuación desde un punto guardado, las respuestas dinámicas de las primeras cinco aventuras y los 20 capítulos y 83 objetivos canónicos. Comprueba que Miami siga abriendo la tarjeta existente.                                                                                                                                                                                                                                                                      |

La elección humana de las voces, la revisión de lengua y pronunciación y la aceptación en Android físico se registran por separado. La publicación de las voces en todo el material queda pendiente hasta aprobar las de cada papel y las muestras didácticas clave. [Estándar de capítulos](PHASE_5D_CHAPTER_STANDARD.es-419.md)

## Lote de producción y lectura de los informes

La aprobación del 4 de diciembre de 2026 abarca las cinco muestras de Kokoro y la selección general de voces para el lote de personajes. El registro indica la variedad, el ID de la voz, la velocidad de generación y el alcance para cada personaje. El lote usa Kokoro-82M 1.0 INT8 y los estilos fijados. Piper sigue como referencia histórica.

El informe de calidad enumera el inglés normalizado, los fonemas, la duración decodificada, el pico y nivel RMS en dBFS, la frecuencia de muestreo, las sumas y el estado de revisión. Las comprobaciones verifican señal audible, formato, duración y saturación. Los heterónimos aislados usan contextos de pronunciación explícitos. La aprobación de una voz y una comprobación automatizada mantienen pendiente la revisión auditiva de cada archivo.

Las 284 apariciones de escucha formal histórica conservan sus sumas de audio. Las excepciones del informe de calidad incluyen capítulo, actividad, fuente, grabación asignada y suma. Una evaluación nueva requeriría una grabación, identidad y suma revisadas por separado. El informe cuenta los audios exactos al medir la reproducción empaquetada e informa por separado la cobertura de Kokoro y la de producción o excepción histórica. Esta última corresponde a la meta aplicable. [Catálogo v18](../apps/mobile/public/chapter-packs/catalog-v18.json) · [Calidad y excepciones](PHASE_5D_VOICE_QUALITY.json) · [Perfiles de voz](../content/voice/profiles.v1.json)

### Regresiones en el navegador

| Recorrido               | Comprobación                                                                                                                                                                                          |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Progreso de la fase 5C  | La escucha guiada explica el estado de práctica. El registro verifica que escribir o reproducir un diálogo deje intacta la evidencia de escucha independiente.                                        |
| Salvador                | Avanza una vez que se muestra el paso de vocabulario esperado. Recorre la experiencia habitual del equipo y la descarga del capítulo dentro del límite de 360 segundos.                               |
| Brasil con catálogo v10 | Empieza con la escucha integrada original. Confirma que el envío se habilita al terminar el audio y verifica que la evidencia guiada persista después de actualizar.                                  |
| Reconocimiento          | Inicia sin reproducción activa, libera una referencia en reproducción antes de iniciar el reconocimiento, provoca un fallo al pausar y confirma que el error al preparar el audio permite reintentar. |
| Lugar de origen         | Completa la selección de origen y la entrada a la historia tras la inicialización del primer capítulo. Deja que el capítulo termine de descargar y guardar antes de desconectar el navegador.         |

Revisa el primer uso de Mi lugar de origen, el reemplazo del pedido y la cuenta final de Cartagena, y las respuestas de planificación de Lisboa a ambas velocidades. En Android físico, prueba el inicio sin voz del sistema en inglés, la reproducción en modo avión después de reiniciar, la grabación tras un audio activo y las interrupciones desde Mi lugar de origen hasta Lisboa. Los resultados del navegador, la compilación de Android, la revisión auditiva y las pruebas en dispositivos físicos se registran por separado.

## Cobertura de producción de v18

El inventario cubre 4 676 apariciones, incluidas 4 113 en las seis aventuras y 745 respuestas dinámicas. Las 4 392 apariciones de producción de Kokoro usan 2 340 MP3 distintos. Las 284 apariciones de escucha histórica conservan su grabación exacta. Se agregaron 290 ubicaciones de ejemplos de vocabulario de Aprender que ya existían en el currículo.

Los 2 786 MP3 distintos de los 20 manifiestos ocupan 28 427 440 bytes en total. En Mi lugar de origen, los 562 archivos se entregan en 4 solicitudes de bloque. La revisión 1 usaba hasta 326 solicitudes de MP3 al descargar desde cero. El registro por capítulo incluye el total de la descarga en frío y el tamaño del paquete de voz. [Datos por capítulo](PHASE_5D_VOICE_COVERAGE.json)

### Muestras de las grabaciones distribuidas

- Mi lugar de origen · Sam · Hi! My name is Sam. [MP3](../apps/mobile/public/chapter-packs/voice/assets/1b6eb39459ac72413088c27d0c2bebbd028d3cedfdcefb5b22431087f4dcc673.mp3)
- Mi lugar de origen · Luz · Hello! I’m Luz. Welcome! [MP3](../apps/mobile/public/chapter-packs/voice/assets/87ab11fbe938f01b5dfc43d6badd2fba007c218199405541fbaa0be62884fe2f.mp3)
- Mi lugar de origen · Luz · Nice to meet you, too! [MP3](../apps/mobile/public/chapter-packs/voice/assets/a90cf9f1642855274f56f7369cf96b5105b92bf8a68a7f75bc0dc2aca48ac4e7.mp3)
- Mi lugar de origen · narración · The ship is near the sheep. [MP3](../apps/mobile/public/chapter-packs/voice/assets/e940ab6de41d5ffa52f1707f9af6f9224863961dc9748f4e843f34ae26fc16f2.mp3)
- Cartagena · resumen del pedido de Alba · And a bottle of water. [MP3](../apps/mobile/public/chapter-packs/voice/assets/2e494142c2e313a7ec479735711f2810e4364d5acbeb1007a407f6a1df08765c.mp3)
- Cartagena · la cuenta de Alba · Your total is COP 31,000. [MP3](../apps/mobile/public/chapter-packs/voice/assets/1d3de1faa12f83e4875f7ceb359ba972349485fa68c6dd5d9a6ee77074ca3af0.mp3)
- Lisboa · respuesta de Inês a una propuesta · That works for us. I can check the venue. [MP3](../apps/mobile/public/chapter-packs/voice/assets/f21d2927c01c1409ebc0ee704adad5a66c7a7b7cf528b3d91a3569fdf2d85a43.mp3)

El catálogo v19 fija la revisión 3 del paquete de voz de Mi lugar de origen. Los dos saludos de Luz usan la nueva grabación de `af_bella`, con una /t/ final audible en «meet». La prueba de reproducción comprueba el MP3 exacto en ambos diálogos sin conexión. [Catálogo v19](../apps/mobile/public/chapter-packs/catalog-v19.json) · [Manifiesto de Mi lugar de origen](../apps/mobile/public/chapter-packs/voice/home/3.json)

## Auditoría de reproducción del catálogo v20

El ejercicio del número del bus de Mi lugar de origen reproducía un MP3 histórico. El botón «I am» de Luz reproducía una voz de narración de Kokoro. El catálogo v20 asigna al ejercicio una grabación versionada de Sam y usa la voz de Luz para el vocabulario que ella presenta. El manual de gramática usa la voz de la persona indicada para audios individuales y secuencias. El inventario ahora incluye las tres muestras de Configuración y 85 ejemplos de los cursos que las tarjetas de capítulo ya ofrecían para escuchar.

Dieciocho actividades de escucha de Mi lugar de origen seleccionan grabaciones versionadas de Sam o Luz por actividad y frase. Las 284 grabaciones de escucha originales conservan sus alias históricos y sus sumas de verificación. El inventario de cobertura registra el audio activo y el informe de calidad registra el original. El texto, las respuestas y la evidencia de aprendizaje mantienen sus revisiones de material.

Las pruebas del navegador verifican las sumas del audio reproducido para el número del bus, «I am» de Luz y un ejemplo de una tarjeta de capítulo, con la preferencia de voz del dispositivo habilitada y el navegador sin conexión. También comprueban que el motor de voz del dispositivo reciba cero llamadas. Quedan pendientes la reproducción en un Android físico y la revisión auditiva individual. [Catálogo v20](../apps/mobile/public/chapter-packs/catalog-v20.json) · [Inventario de cobertura](PHASE_5D_VOICE_COVERAGE.tsv) · [Calidad de grabaciones y sumas históricas](PHASE_5D_VOICE_QUALITY.json)

## Fase 5D-Voice D · Catálogo v20

La base actual es el catálogo v20 con la revisión 4 del paquete de voz de Mi lugar de origen. El inventario estricto cubre 4,764 entradas y 745 respuestas acotadas de personajes. Las 284 apariciones originales de escucha conservan sus sumas exactas. El control usa la grabación instalada y el perfil aprobado.

En 390 px, el control compacto abre cinco opciones y se cierra al seleccionar. La selección local se aplica al audio o secuencia actual y se reinicia al cambiar de actividad. Cambiar la velocidad durante un audio ajustable cancela la reproducción y vuelve a iniciar la grabación. La escala de reparación en Historia es 1.25 → 0.90, 1.00 o 0.90 → 0.75 y 0.75 o 0.60 → 0.60.

Al iniciar la reproducción con ayuda, la respuesta queda marcada como guiada. Si se cancela, solo las reproducciones anteriores que terminaron cuentan como evidencia de escucha para esa misma pregunta.

Las pruebas en Chromium observan la velocidad real del medio, la configuración de tono, la cancelación y la preferencia guardada. Verifican una respuesta con ayuda después de escuchar a 0.60×, sin crédito independiente, y una escucha independiente a 1.00×. En una prueba separada, Chromium reprodujo un MP3 de 24 segundos a 0.60× en 46.8 segundos de tiempo real, incluidos el inicio y la carga del navegador sin interfaz. La prueba del reproductor nativo simula los 40 segundos de reproducción esperados y confirma que un audio detenido se pausa al vencer el plazo. La verificación de sumas y las pruebas de evidencia se ejecutan junto con las regresiones del currículo y los desafíos.

[Control de velocidad en Historia](screenshots/phase-5d-d-speed-control.jpg) · [Escucha con ayuda](screenshots/phase-5d-d-supported-listening.jpg) · [Escucha independiente](screenshots/phase-5d-d-independent-listening.jpg)

### Aceptación en Android físico · Pendiente

| Comprobación | Qué observar |
| --- | --- |
| Personaje y tono | Comparar a Sam a 1.00× y 0.60× y a Luz a 0.75×. Escuchar contrastes vocálicos, consonantes finales, acento, contracciones, A–Z, `read` y la terminación regular `-ed`. |
| Secuencias y reparación | Pedir a un personaje que hable más despacio varias veces. Repetir un pedido modificado de Cartagena y una respuesta de planificación de Lisboa. Verificar personajes, orden, velocidad y cancelación entre audios. |
| Grabación y segundo plano | Iniciar una grabación local después de un audio lento, cambiar de actividad y enviar la app a segundo plano mientras suena. Confirmar que el audio se detenga y se pueda reintentar. |
| Actualización sin conexión | Reiniciar en modo avión tras instalar el paquete. Desactivar la voz del sistema en inglés y el respaldo. Completar la escucha con ayuda y comprobar que la siguiente actividad independiente use su grabación designada a velocidad normal. |
| Grabaciones largas | Reproducir la grabación más larga disponible a 0.60×. En el entorno de pruebas nativo usar también un audio de 24 segundos y comprobar que termine cerca de los 40 segundos. |

Quedan pendientes la reproducción en un Android físico y la revisión auditiva del tono, los acentos y la claridad. Las pruebas del navegador y la compilación del APK cubren sus propios entornos.
