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

## Resultados de la auditoría de cobertura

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

## Pruebas y datos de publicación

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
