# Nairobi · Fase 5D-5C · Capítulo 18 de 20

[English](PHASE_5D_NAIROBI_VALIDATION.md) · [Hoja de ruta](PHASE_5D_ROADMAP.es-419.md) · [Reglas de paquetes](CHAPTER_PACKS.es-419.md)

La base `7ef8a55a473de47a4c424562cd786fabb8c74590` incluye [Wellington #51](https://github.com/togekk39/LingoQuest/pull/51). La integración y la aceptación independiente se registran por separado. Solo se autorizó Nairobi. Este capítulo no acredita la salida de B2.

## Recorrido de revisión

Guarda la invitación para Nairobi en Wellington, abre Kenia y descarga el capítulo. Para estudiar directamente, elige **Aprender → Cursos A1–A2 → Practicar las misiones de Nairobi**. Cada misión presenta su propio contexto y enseñanza. Estudio guarda decisiones por separado. Ambas rutas comparten evidencia, apoyo guiado, confirmación independiente y transferencia posterior. Los 15 retos con tiempo son opcionales.

| [Lección B2](curriculum/curriculum-master-plan.es-419.md) | Qué revisar                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `deadline`                                                | Las misiones 1 y 2 reproducen en orden las cuatro intervenciones originales. Compara los turnos con el correo. Abrir a las 08:20 cumple el plazo de las 08:30. El relevo original de David es a las 10:00.                                                                                                                                   |
| `passive`                                                 | La misión 3 distingue un aviso de una asignación con responsable. David prometió mandarle la lista de registro a Amina por correo a más tardar el viernes por la tarde. Falta verificar la entrega.                                                                                                                                          |
| `participation`                                           | La misión 4 introduce un cambio ficticio del 11 de junio. David ahora llegará a las 10:30. Consulta a ambas personas. Se puede señalar un tramo sin cubrir al pedir aclaraciones.                                                                                                                                                            |
| `mediate`                                                 | Las misiones 5 y 6 requieren consentimiento para cerrar el turno. Lleva los apuntes de Amina para que pueda quedarse o las fotos de Sam para que cubra de 10:00 a 10:30. Revisa los nombres y turnos, la llamada en caso de retraso, los dos párrafos, el modelo oral y la tarea de limpieza. Detente en la invitación para Ciudad del Cabo. |

La escritura libre y el habla usan autoevaluación. Revisa la continuidad de los turnos, los responsables, el consentimiento explícito, la condición, el plazo y la alternativa. Solo se califican automáticamente las tareas con respuestas delimitadas. Quedan pendientes la escucha humana y las pruebas en un dispositivo Android físico.

## Reproducción

El [catálogo 54](../apps/mobile/public/chapter-packs/catalog-v54.json) actualiza solo Kenia. El núcleo 7 conserva la ficha del núcleo 6 y el crédito previo. Voz 3 mantiene el bloque de voz 2 con las grabaciones originales de Wanjiku, David y Amina. [Cobertura](PHASE_5D_VOICE_COVERAGE.json) · [Mediciones de señal](PHASE_5D_NAIROBI_VOICE_QUALITY.json)

- Ejecuta `npm ci` y `npx tsx --test packages/offline-engine/test/nairobi*.test.ts` para la [muestra fija](../packages/offline-engine/test/nairobi-probes.ts) y el audio instalado.
- Ejecuta `npm run build:web`, inicia `PORT=3000 npm run preview` y ejecuta `npx playwright test tests/e2e/nairobi.spec.ts --workers=2`. Los [recorridos](../tests/e2e/nairobi.spec.ts) cubren A a 390 × 844 con recuperación del borrador, B a 360 × 740 con actualización interrumpida y rechazo de un turno incompleto, y Estudio sin conexión con transcripción y avance de ocho días.
- Solo para publicar desde v53, ejecuta `CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=kenya --core-only`. Exporta `npm run --silent voices:audit -- --requirements --staged-nairobi=apps/mobile/public/chapter-packs/7/kenya.json > inventory.json`. Usa las [herramientas fijadas](THIRD_PARTY_VOICE_RESOURCES.es-419.md) con `python -B scripts/render-nairobi-voice.py inventory.json models candidates`, luego `npx tsx scripts/publish-nairobi-voice.ts inventory.json candidates` y `npm run voices:audit`. Para la revisión usa los recursos existentes.

Las comprobaciones locales y las repeticiones puntuales cubrieron 24/24 casos y 3/3 recorridos. Pasaron `npm run curriculum:verify` y `npm run voices:verify`. El inventario registra 349/349 solicitudes sin voz del sistema, incluidas 19/19 tareas auditivas y 8/8 respuestas. El paquete ocupa 4 505 786 bytes. Consulta [CI y APK de la rama](https://github.com/togekk39/LingoQuest/actions?query=branch%3Acodex%2Fphase-5d-5c-nairobi) para la revisión final.

## Rondas de corrección

1. Se corrigió el remitente de la respuesta activa de P3. El control de conservación verifica los dos archivos originales, el diálogo en inglés del núcleo 1 y la ficha completa del núcleo 6, que ya tenía cambios en español. Ambas repeticiones pasaron sin regenerar audio.
2. NA-01. El núcleo 7 muestra ambas propuestas en `nairobi-choose`. El motor ahora registra `answer_shown`. Los recorridos existentes de Historia A y B verifican que cada elección guarde el plan, active la respuesta oral correspondiente y sume un acierto de escritura con ayuda sin aumentar los aciertos independientes.
