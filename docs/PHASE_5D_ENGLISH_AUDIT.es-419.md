# 5D-5A.4 · Auditoría de la evaluación de inglés

[English](PHASE_5D_ENGLISH_AUDIT.md) · [Hoja de ruta](PHASE_5D_ROADMAP.es-419.md) · [Sídney](PHASE_5D_SYDNEY_VALIDATION.es-419.md)

## Reproducir la línea de base

La [PR 50](https://github.com/togekk39/LingoQuest/pull/50) en `codex/phase-5d-5a-sydney` coincidía con la revisión limpia `6205d6070262c9050edcb6ec9c43dff68fadc5a9` y la base de main `ef619b4a6a2664101441774f1da578708a724597`. El catálogo 44 selecciona Australia 23 y Voz 6. Usa Node 24, npm ci con el archivo de bloqueo v3 y la revisión de auditoría para los comandos siguientes. Los archivos de producción siguen iguales. Las pruebas nuevas exponen fallas en esa revisión.

```sh
npm run sydney:verify
npx tsx --test packages/offline-engine/test/sydney*.test.ts
npx tsx scripts/english-replay.ts --bench --verbose
sha256sum packages/offline-engine/test/sydney-foundation.tsv
```

Pasaron las 37 pruebas anteriores de Sídney. El [registro](PHASE_5D_SYDNEY_VALIDATION.contrasts.tsv) reprodujo 1322 casos y 830 transiciones sin discrepancias. La reproducción histórica con el motor, los contratos y el paquete de cada revisión dio estos resultados por separado.

| Revisión | Grupo                                                                            | Fallas históricas | En 6205d607 |
| -------- | -------------------------------------------------------------------------------- | ----------------: | ----------: |
| e81794c2 | [504 casos de revisión](../packages/offline-engine/test/sydney-recheck.test.ts)  |                97 |           0 |
| 85cd9cef | [1673 combinaciones](../packages/offline-engine/test/sydney-composition.test.ts) |                81 |           0 |
| 85cd9cef | 64 diagnósticos del mismo conjunto                                               |                24 |           0 |
| cd308421 | 988 pares posteriores del mismo conjunto                                         |               192 |           0 |

Los inventarios se superponen. La reproducción usó los textos y resultados previstos de cada revisión independiente. Las pruebas del repositorio conservan los generadores. No se pueden reconstruir las reproducciones de audio sin registro ni la comprensión humana.

## Alcance fijado

La [matriz](../packages/offline-engine/test/sydney-foundation.tsv) tiene SHA-256 `04f41c9293392ee023c322ce1cb2e0fd4e0296e3da64eb8493947a0aa4365967`. Separa por tabulaciones y decodifica el original JSON una vez. El [ejecutor](../packages/offline-engine/test/sydney-foundation.test.ts) solo usa el paquete para ubicar y preparar las tareas. Las [consignas](PHASE_5D_SYDNEY_VALIDATION.items.tsv), las [fuentes](PHASE_5D_SYDNEY_VALIDATION.sources.tsv) y las decisiones guardadas definen los datos previstos. M fija los 726 pares de revisión con 694 textos. P agrega 26 contrastes mínimos. H reserva 16 casos para la base y la revisión final. Hay 768 pares únicos de tarea y texto y 736 textos. Los casos principales se ejecutan en Historia y Estudio aislado. Los repasos verifican el resultado y las dimensiones acreditadas o afectadas. Las [pruebas de estado](../packages/offline-engine/test/sydney.test.ts) comprueban el dominio real y la programación. Un acierto guiado no acredita desempeño independiente.

M bloqueó 204 respuestas válidas y no dejó avanzar respuestas inválidas. Las comprobaciones de diagnóstico también detectaron 160 controles bloqueados sin diagnóstico. Falló P06. H tuvo nueve pares con fallas. Fallaron las seis pruebas nuevas de estado y el ejemplo del museo en la interfaz compartida. La comprobación de formato ya señalaba 88 archivos.

| Evidencia                                      | Causa y decisión                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M003, M065, M089, M090, P06                    | En Sídney, `withDetails` reduce una afirmación completa a una lista corta. La función compartida `matchMessageFrame` admite una frase por segmento, pero no una cláusula opcional completa. El ejemplo independiente del museo demuestra el límite de la interfaz. Agregar una cláusula acotada en límites declarados y vincular cada lugar con su dato. |
| M467–M530, incluidos M468, M484 y M510         | `stopped` nombra el servicio, pero la petición, la defensa, la excepción y la precaución forman subconjuntos distintos. Reutilizar los nombres locales. Comprobar una sustitución de diagnóstico contra la misma estructura aceptada. Conservar alternativas que solo acreditan escritura.                                                               |
| Exposición al modelo y registros del núcleo 23 | `hasRecentGradableAnswer` comprueba una tarea. `copiedSydneyExample` comprueba lecturas y transcripciones visibles, pero omite un modelo mostrado en otra tarea relacionada. Usar la exposición registrada entre tareas durante 24 horas.                                                                                                                |
| Agotamiento de first, gusts y unknown          | `unifiedReviewPlans` comprueba la disponibilidad para comprensión auditiva y un error de preguntas. Repaso rápido usa `planRemediation` en cada recuperación. Unificar los criterios de disponibilidad y vigencia.                                                                                                                                       |
| Borrador de evaluación revisada                | Repaso rápido elimina el espacio anterior antes de priorizar el reemplazo. Resolver la misma tarea en otra dimensión cambia la prioridad. Reanudar una tarea pendiente verificada antes de elegir otra. Nunca trasladar texto a otra consigna.                                                                                                           |

## Recorrido de la decisión y el guardado

`travel.ts` llama a `evaluateRisk` en Historia o Estudio. `assessRisk` llama a `judgeAnswer` con claves normalizadas por `exercisePhraseKey`. Comprueba por separado los párrafos originales. `diagnose` y `riskFailure` eligen el objetivo afectado y la orientación en español. `rpgAnswerTargets` y `storyReplyIndex` comparan las mismas claves. Solo `evaluateRisk` aplica una ruta permitida. `OfflineEngine` conserva la huella del intento original, el resultado, las ayudas y los objetivos. El repaso usa la misma evaluación. El registro determina el dominio y el seguimiento. `TravelFlow` registra la exposición antes de reproducir el modelo grabado.

- “There could be gusts at eleven. The ferry has not been confirmed.” permitió avanzar con un acierto independiente de escritura y servicio desconocido. Agregar “at Circular Quay” a la segunda oración generó un repaso erróneo de `risk_location`. Obtener una coincidencia al quitar un lugar no demostraba un error.
- Sustituir la segunda oración por “The ferry is definitely operating.” bloqueó correctamente el turno con `risk_inference` y cero aciertos. Ambas penalizaciones sobrevivieron a importaciones repetidas.
- Mostrar los modelos de closure, gusts y unknown marcó correctamente los reintentos de cada tarea como asistidos. Reunir los tres modelos en otro orden permitió avanzar en update y sumó un acierto independiente de escritura indebido. Los [registros del núcleo 23](../packages/offline-engine/test/sydney-core23.json) conservan las huellas y las horas de exposición originales.

Ciudad de México (A1) y Lisboa (A2) usan `judgeAnswer` y la asignación de objetivos para respuestas breves ordinarias. Londres usa `assessTransport` y `evaluateJourney`. Tokio usa `assessGallery`, sus propias correcciones y grupos de párrafos. Ambas ciudades B1 usan alternativas preparadas y claves comunes, con datos de cada ciudad. Las comparaciones incluyen respuestas breves, finales sin respaldo, dimensiones e índices de réplica. No hay evidencia para reemplazar las rúbricas, el normalizador básico ni el motor de decisiones. Mantener opcional la extensión compartida. Versionar aparte los cambios de contenido, conservar los paquetes históricos y su audio y reclasificar solo registros verificables sin otorgar avance retroactivo.
