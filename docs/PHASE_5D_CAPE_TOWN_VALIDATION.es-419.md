# Ciudad del Cabo · Fase 5D-5D · Capítulo 19 de 20

[English](PHASE_5D_CAPE_TOWN_VALIDATION.md) · [Hoja de ruta](PHASE_5D_ROADMAP.es-419.md)

**BLOQUEADO** · La rama `codex/phase-5d-5d-cape-town` parte de `f5bf6b5c18e6f2dcb5118e1da6966bf87f9055fa`. Se integró Nairobi en [#52](https://github.com/togekk39/LingoQuest/pull/52). La aceptación independiente se registra por separado.

El [núcleo 8 de Sudáfrica](../apps/mobile/public/chapter-packs/8/south-africa.json) conserva la ficha y la revisión de referencia del núcleo 7. El catálogo v54 sigue distribuyendo el núcleo 7 y la voz 2. Las 343 solicitudes incluyen 20 actividades de comprensión auditiva y seis respuestas. El generador recuperó 12 identificadores de audio y se detuvo porque faltan `kokoro-v1.0.int8.onnx` y `voices-v1.0.bin`. Quedan pendientes la voz 3, el catálogo v55, la reproducción tras instalar, el ciclo final de CI y el APK. No se descargó ningún modelo.

## Ruta de revisión

Entra desde Nairobi o usa **Aprender → Cursos A1–A2 → Practicar las misiones de Ciudad del Cabo**. Consulta el tablero y las cuatro grabaciones originales, entrevista a ambos testigos, contrasta el aviso, compara los titulares y defiende una decisión. A las 3:30 Sofia vio el abordaje. La impresión de Lebo se le sigue atribuyendo. Solo la bitácora ficticia final verifica las 3:38. Revisa el informe de dos párrafos, evalúa tu respuesta oral, distingue la apertura de puertas del inicio de una proyección y guarda la invitación. La expresión oral y la escritura libre incluyen autoevaluación. Los 15 desafíos cronometrados son opcionales.

- [Pruebas fijas](../packages/offline-engine/test/cape-town-probes.ts) **24/24** · SQ1–6, SY1–6, MS1–6, AR1–6. Resultado inicial de 23/24. **Se usó 1 de 2 rondas** entre todos los commits y las reanudaciones. El sistema detectó ayuda en MS1 porque el texto informativo mostraba el titular exacto. Se cambió la fuente y se conservó la regla de evaluación. MS1–3 pasaron al repetirlas. La revisión enfocada abarcó 18 pasos de enseñanza, 68 ejercicios y 15 desafíos.
- [Recorridos en navegador](../tests/e2e/cape-town.spec.ts) **0/3 ejecutados** · A en 390 × 844 cubre la instalación desde Nairobi, el uso sin conexión, la recuperación del borrador y la actualización. B en 360 × 740 cubre la instalación interrumpida, la recuperación, la certeza prematura, el reinicio y el primer informe. Ambos verifican las grabaciones elegidas y la invitación. Estudio sin conexión cubre la transcripción, la confirmación independiente, el repaso diferido y el aislamiento.
- Falta revisar el inglés y el es-419, escuchar el audio en un dispositivo Android físico, medir el aprendizaje y obtener la aceptación independiente. La Antártida y la evaluación final de B2 siguen en pausa.

## Reproducción

Usa las [herramientas fijadas](THIRD_PARTY_VOICE_RESOURCES.es-419.md) con los dos archivos locales en `models`. Reutiliza el núcleo 8. Publica solo desde v54 cuando termine la generación sin errores.

```sh
npm ci
npm run --silent voices:audit -- --requirements --staged-cape-town=apps/mobile/public/chapter-packs/8/south-africa.json > inventory.json
python -B scripts/render-cape-town-voice.py inventory.json models candidates
npx tsx scripts/publish-cape-town-voice.ts inventory.json candidates
```

Cuando exista v55, selecciónalo en `packages/course-pack/src/chapter-catalog.ts` y ejecuta `npm run voices:audit`. El ciclo completo de CI pendiente incluye las [pruebas del paquete](../packages/offline-engine/test/cape-town-voice.test.ts) y los recorridos en navegador. Para reproducir solo una parte, usa `npx tsx --test packages/offline-engine/test/cape-town*.test.ts` o, con la compilación web en el puerto 3000, `npx playwright test tests/e2e/cape-town.spec.ts --workers=2`. Reutiliza los resultados correctos de las pruebas sin cambios.
