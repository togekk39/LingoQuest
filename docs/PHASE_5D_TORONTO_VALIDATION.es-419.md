# Fase 5D-3D · Validación de Toronto A2

[English](PHASE_5D_TORONTO_VALIDATION.md) · [Registro de 268 elementos](PHASE_5D_TORONTO_VALIDATION.items.tsv) · [PR en borrador y registro de compilación](https://github.com/togekk39/LingoQuest/pull/43)

Toronto sigue en la parada 9 de 20 en `[-79, 44]`. El punto de partida es `d05dd3175755704c37051781558714aab6d992b4`, la integración de la PR n.º 42. El capítulo está implementado y pendiente de aceptación independiente. Los lugares, las políticas, los horarios y los precios de las misiones son ficticios.

## Rutas de aprendizaje

Abre Toronto desde el mapa y elige `Explorar aventura de este capítulo`. También puedes abrir `Aprender → Cursos A1–A2 → Practicar las misiones de Toronto` y después `Practicar las misiones`. Historia y Estudio guardan por separado el punto de avance, los borradores y los acuerdos. Comparten las tareas revisadas. Las fichas de vocabulario y los ejemplos aparecen antes de las preguntas independientes. En la primera escena Taylor solo revela el equipo y la cantidad de sillas cuando el estudiante pregunta. Estudio contiene el mismo intercambio. Sam y Luz acompañan al estudiante.

| Mission / Misión      | Objective / Objetivo              | Task and facts / Tarea y datos                                                                                                                                                                                             |
| --------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toronto-exist`       | `lq-toronto-signup.exist`         | Encuentra el lugar adecuado. Lee el horario del acceso, pregunta a Taylor por los datos que faltan y compara las salas. La B tiene seis sillas, equipo y baño accesible.                                                   |
| `toronto-rules`       | `lq-toronto-signup.rules`         | Inscripción y requisitos. Identifica dos requisitos, ingresa un apellido de práctica y envía la confirmación de dos partes. Se prohíbe la comida, el cuaderno es opcional y la identificación con foto es obligatoria.     |
| `toronto-book`        | `lq-toronto-messages.book`        | Cambia una reserva. Recupera la hora anterior, explica el motivo, pregunta el precio y confirma un turno libre. T42 pasa del sábado 12 a las 09:00 a las 10:00 u 11:00 del mismo día. Cargo de CAD 5 y reembolso de CAD 0. |
| `toronto-arrangement` | `lq-toronto-messages.arrangement` | Mantén el compromiso. Distingue horarios, intenciones y planes fijos. Adelanta las fotos con Sam a las 14:00 y conserva la entrega con Luz a las 15:00.                                                                    |
| `toronto-invite`      | `lq-toronto-messages.invite`      | Responde y resuelve. Relaciona invitaciones y disponibilidad. El trabajo termina a las 18:30. Rechaza las 18:00 y propone las 19:00 con motivo y despedida.                                                                |
| `toronto-invite`      | `lq-toronto-messages.a2-check`    | En la misma misión, ensaya un error en otra tienda. Revisa dos llamadas y un recibo. Cambia la bolsa roja por la azul el viernes con el recibo. No hay reembolso. Avisa a Luz. Repasa gramática ya vista.                  |

## Enseñanza y evidencias

| Objective / Objetivo              | Prerequisites / Requisitos                                                                                                                            | New / Nuevo                                             | Review / Repaso                              |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------- |
| `lq-toronto-signup.exist`         | `lq-home-plaza.place:form`, `lq-cartagena-food.quantity:form`, `lq-nyc-options.compare:r`                                                             | community center, spot, equipment, restroom, front desk | accessible, entrance, open                   |
| `lq-toronto-signup.rules`         | `lq-toronto-signup.exist:s`, `lq-home-start.repair:s`, `lq-cartagena-food.order:form`                                                                 | have to, photo ID, sign up, attend, requirement         | spell, available, equipment                  |
| `lq-toronto-messages.book`        | `lq-toronto-signup.rules:form`, `lq-valparaiso-plans.reschedule:s`, `lq-mexico-routines.time:l`                                                       | booking, appointment, fee, refund, reschedule           | sign up, spot, on time                       |
| `lq-toronto-messages.arrangement` | `lq-toronto-messages.book:s`, `lq-salvador-actions.now:form`, `lq-valparaiso-plans.plans:form`                                                        | schedule clash, move up, due, be booked                 | appointment, meeting point, later            |
| `lq-toronto-messages.invite`      | `lq-toronto-messages.book:w`, `lq-toronto-messages.arrangement:s`, `lq-nyc-options.routes:form`                                                       | invite, reply, confirm, unfortunately, works for me     | appointment, venue, later                    |
| `lq-toronto-messages.a2-check`    | `lq-toronto-messages.invite:w`, `lq-toronto-signup.rules:r`, `lq-toronto-messages.book:s`, `lq-nyc-options.compare:r`, `lq-miami-experiences.ready:l` | wrong item, receipt, exchange                           | refund, confirm, requirement, out of service |

El [plan maestro](curriculum/curriculum-master-plan.es-419.md) define las 20 relaciones. La verificación compara cada lista ordenada, incluido el sufijo de habilidad. Las seis lecciones están en `story.supportingLessons`. Se mantienen los valores originales de `lesson`, `additionalLessons` y `unit`. Toronto no usa objetivos de U08 ni U09. Los ejemplos de repaso son situaciones distintas de la gestión actual.

El [registro](PHASE_5D_TORONTO_VALIDATION.items.tsv) identifica el elemento, la fuente, el objetivo, la dimensión, la forma requerida, el modelo, el contraste, la familia de errores, el audio y la huella. Conserva las consignas en español y el inglés que se estudia. El motor coteja las constancias de enseñanza formal con las huellas revisadas. Una forma aún no vista requiere preparación. La consulta, las pistas, la solución revelada, los reintentos con ayuda y la autoevaluación no acreditan gramática ni expresión oral independiente. Historia y Estudio comparten las evidencias canónicas. Un error puede llevar a un refuerzo guiado, una confirmación nueva y una transferencia posterior. Los desafíos opcionales verifican la enseñanza y la práctica de la habilidad correspondiente.

Los [generadores de respuestas](../content/source/toronto-english.ts) producen alternativas con los datos de cada tarea. El evaluador común coteja las respuestas completas y admite contracciones y puntuación. El número del objeto distingue `change it` de `change them`. Se puede escribir o deletrear el apellido, por ejemplo `Muñoz`, `M U N with a tilde O zed`, `O apostrophe N E I L L` o `D Í A Z space P A Z`. Se enseñan `zed` y `zee`. El nombre de práctica es independiente de Cruz y Taylor.

| Accept / Aceptar                                                       | Reject / Rechazar                                                          |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Is there any equipment in Room B?                                      | Are there equipment in Room B?                                             |
| How many chairs does Room B have?                                      | How much chairs are there in Room B?                                       |
| I have to bring photo ID but I don’t have to bring a notebook.         | I have to bring photo ID but I must not bring a notebook.                  |
| I can bring my notebook, but I can’t bring food.                       | I have to bring my notebook. I can’t bring food.                           |
| I’d like to move my booking T42 to 10:00 because I work.               | Could I change booking T24 to ten because I work?                          |
| I confirm booking T42 for eleven. The fee is CAD 5.                    | I confirm booking T42 for eleven. The fee is CAD 4.                        |
| We’re meeting Sam at two and still meeting Luz at three.               | We’re meeting Sam at two and still meeting Luz at four.                    |
| Hi Taylor, I work, so I can’t come at six. Seven works for me. Thanks! | Hi Taylor, I can’t come at seven because I work. Six works for me. Thanks! |
| Could I exchange the bag for a blue one on Friday, please?             | Could I exchange it for a blue bag on Saturday?                            |

## Transferencia independiente de A2

El cambio en la tienda sirve como ensayo. La primera prueba se abre tras recibir la enseñanza revisada por cualquiera de las dos rutas. Abrir el capítulo o completar la historia no otorga un resultado de salida. En el ingreso sin evidencia, las modalidades correspondientes quedan sin observar. `Ver mi evaluación A2` muestra el estado actual. El registro independiente `chapterProgress.toronto.bandExit` guarda versión, huella de la prueba, identificador del intento, respuestas, reproducción, fechas, código del evaluador y resultados. Al pausar se conserva el borrador. La entrega cierra el mensaje antes de conversar. Las huellas inválidas no acreditan la meta.

1. **Biblioteca L81.** Kim anuncia un cierre. Corrige la cantidad de personas, compara las salas del jardín y de música, negocia el miércoles de 11:00 a 12:00 según la disponibilidad de Jo y recuérdale que lleve la tarjeta de biblioteca.
2. **Alquiler de bicicletas B36.** El calendario de repaso abre esta prueba al menos siete días completos después del primer logro. Pat cambia la entrega. Corrige los tipos de bicicleta, acuerda el domingo a las 16:00 en la tienda, confirma por mensaje a más tardar a las 14:00 y avisa a Ren sobre la identificación con foto.

Cada prueba exige al menos tres de cuatro puntos de comprensión y todas las condiciones críticas en escucha y lectura por separado. La escucha requiere la grabación asignada a velocidad normal y la verificación de que se completó en el intento actual. Un evaluador capacitado califica por separado la interacción espontánea, la explicación oral y la escritura. Cada tarea requiere 2 en cumplimiento, ≥1 en claridad, ≥1 en control, ≥1 en organización o interacción y todas las condiciones indicadas. Un 0 indica que no se cumplió la meta, 1 que se entiende pese a los errores y 2 que se expresa con claridad constante. Por ejemplo, un mensaje claro con un lugar de entrega equivocado incumple una condición crítica. Un mensaje vacío o una observación ausente quedan sin observar. El código del evaluador es una declaración local. La app no verifica su identidad ni determina la concordancia entre evaluadores. Las pruebas automáticas simulan las observaciones y el paso del tiempo. Faltan la calibración humana, la doble evaluación y el pilotaje de los umbrales. Es una meta de aprendizaje sin certificación del MCER ni bloqueo del viaje.

## Continuidad y publicación inmutable

`new-york` transmite la invitación de Ana `hong-kong-toronto-invitation` y `hong-kong-toronto-invitation-read` a Toronto cuando existen ambos registros de origen. La entrada directa muestra una bienvenida sin crear invitaciones. Tras la quinta misión, Taylor presenta a la organización de Londres. Guardar `toronto-london-invitation` genera una sola vez `toronto-london-invitation-read`. El pasaporte se conserva al reiniciar. Londres abre la tarjeta existente.

La ficha **Inscripción en el centro comunitario** sigue disponible bajo `toronto:6`, con el diálogo de Cruz y Taylor, el glosario de deletreo, la pregunta, el modelo, las imágenes y las grabaciones. La voz 3 usa `kokoro-production-v1` y admite ambos núcleos. Se conservan los 19 registros históricos, los alias y el primer bloque. Los cinco bloques suman 3 577 536 bytes. El manifiesto contiene 231 registros para 230 archivos diferentes. El [inventario de voz](PHASE_5D_VOICE_COVERAGE.tsv) vincula las 323 reproducciones requeridas en Toronto al audio empaquetado. El [informe de calidad](PHASE_5D_TORONTO_VOICE_QUALITY.json) cubre 209 identidades recién verificadas. El contenido de autor no depende de la voz del sistema.

| File / Archivo                                                                   | Bytes   | SHA-256                                                            |
| -------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------ |
| [catalog-v27.json](../apps/mobile/public/chapter-packs/catalog-v27.json)         | 7720    | `3230a0a85e2ff1b675686330ccc9d62cc1560ac3d6bfdd7538e620a82aa8c6b6` |
| [7/toronto.json](../apps/mobile/public/chapter-packs/7/toronto.json)             | 1063630 | `a5b43b1cf45eada75d8160b87fbd695a9c7c432f73e51f3f4026e49d2fc2327f` |
| [voice/toronto/3.json](../apps/mobile/public/chapter-packs/voice/toronto/3.json) | 169319  | `35ab750094a9c535e83cc348bb466c9afaf6282baa86d315b854be11566c9561` |
| [catalog-v26.json](../apps/mobile/public/chapter-packs/catalog-v26.json)         | 7717    | `5373d9f1fbd222dc995b8d0cadcd7f87c83f59b812c686314455d22bf2189db6` |
| [6/toronto.json](../apps/mobile/public/chapter-packs/6/toronto.json)             | 430770  | `4579f6077da943e8a7384685b3a3b81d930150e646f61f21bdbe180efef4af9a` |
| [voice/toronto/2.json](../apps/mobile/public/chapter-packs/voice/toronto/2.json) | 13615   | `0661c7c0cb5de7f8d0217f96f978302397520a9a331ec6642296cd4a3b888d91` |

## Verificación y aceptación

La auditoría curricular abarcó 19 pasos de enseñanza, 127 actividades evaluadas o guiadas, 21 preguntas opcionales y 3261 comprobaciones de calificación. El inventario estricto cubrió 6036 reproducciones de toda la app sin faltantes. Pasaron las nueve pruebas de pronunciación. Las [pruebas del motor](../packages/offline-engine/test/toronto.test.ts) cubren los paquetes publicados, el historial de la tarjeta, el respaldo, los requisitos para los desafíos, la calificación, la retención diferida y las modalidades ausentes. Las [tres pruebas de navegador móvil](../tests/e2e/toronto.spec.ts) pasaron a 390 × 844 con reinicio sin conexión, reproducción, activación interrumpida, refuerzo guiado, confirmación independiente, cinco misiones, ambas pruebas de salida y el enlace a Londres.

```sh
npm run curriculum:verify
npm run packs:verify
npm run packs:chapters -- --verify
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
python3 -B -m unittest discover -s tests/voice
node scripts/toronto-validation.mjs --verify
npm run check
npm test
npm run build:web
npm run build:android
# With the preview serving the export / Con la vista previa del sitio exportado en ejecución
npm run test:e2e -- --workers=2
```

La [PR en borrador](https://github.com/togekk39/LingoQuest/pull/43) registra para el commit evaluado los totales de pruebas, los enlaces a CI y Android, el APK de desarrollo firmado, su tamaño y su SHA-256. Compara el commit y la huella del catálogo en `build-info.json` con ese registro. Extrae el ZIP antes de comprobar la huella del APK. El proceso de Android ejecuta las pruebas nativas de voz en inglés y `apksigner verify --verbose --print-certs`. La clave pública de desarrollo se usa para pruebas. Faltan la instalación y reproducción sin conexión en Android físico, las revisiones humana del inglés y de la escucha, las pruebas con estudiantes y la aceptación independiente. Espera la aceptación de Toronto antes de empezar el RPG de Londres.
