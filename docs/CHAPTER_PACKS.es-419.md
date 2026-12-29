# Paquetes de capítulos

[English](CHAPTER_PACKS.md)

En el primer inicio, la app descarga **La primera postal** y muestra el avance. Después del primer capítulo, **Continuar a Ciudad de México** descarga y verifica el capítulo 2. Los dos paquetes quedan disponibles sin conexión. Desde **Inicio** puedes volver a la primera aventura y abrir **Repaso rápido**. En **Aprender** siguen disponibles las lecciones del primer capítulo. Si falla la descarga del capítulo 2, **Reintentar** vuelve a intentarlo con el primer paquete todavía disponible.

Elige un destino en **Mapa** y selecciona **Abrir capítulo** para usar el paquete guardado o descargarlo automáticamente. Los paquetes contienen lecciones, ilustraciones y audio en inglés. Los primeros ocho incluyen sus respectivas unidades A1–A2. Los paquetes se guardan en IndexedDB en la web y en SQLite en Android. La interfaz inicial de la versión web también incluye la primera aventura y el curso original. El progreso y los respaldos conservan su almacenamiento local y sus identificadores.

En la revisión 10 de México, elige **Explorar aventura de este capítulo** para abrir las cinco misiones de la historia. El mismo paquete instalado contiene la guía, las lecciones del curso U02 y las actividades de práctica posterior.

La revisión 11 de Mi lugar de origen incluye actividades breves de bases a la aventura y **Aprender**. Las dos plataformas cargan del paquete instalado la misma enseñanza revisada, las mismas actividades y las mismas grabaciones.

La revisión 12 de Cartagena agrega cinco misiones RPG, actividades de aprendizaje compartidas, desafíos opcionales y los recursos del mercado y restaurante. El paquete instalado aporta audio en inglés y escenas en las dos plataformas. El repaso de texto archivado que cumpla los requisitos sigue disponible después de quitar los recursos del capítulo. [Validación de Cartagena](PHASE_5D_CARTAGENA_VALIDATION.es-419.md)

## Redactar y publicar una actualización de contenido

1. Edita el destino en `content/source/chapter-lessons-west.ts` o `content/source/chapter-lessons-east.ts`. Un destino puede definir una lección o un arreglo de lecciones. La app usa el orden del arreglo para la navegación y reproduce el audio del paquete para cada intervención del diálogo, palabra y respuesta modelo en inglés. Las portadas de los destinos están en `content/media/chapters/`. El primer capítulo usa los archivos originales de ilustración como fuente del paquete.
2. Instala FFmpeg con Flite y libmp3lame habilitados al volver a generar audio histórico. Compila el paquete modificado con un número de revisión entero más alto y una versión de catálogo nueva. Para un capítulo con manifiesto de voz separado, incrementa la revisión de voz al cambiar el manifiesto o sus medios. Una actualización posterior de Cartagena, por ejemplo, puede usar la revisión base 23 y la de voz 2 después de reservar la próxima versión del catálogo.

   ```sh
   CHAPTER_PACK_REVISION=23 VOICE_PACK_REVISION=2 npm run packs:chapters -- --chapter=colombia
   npm run packs:chapters -- --verify
   ```

3. Publica juntos el archivo de la revisión nueva y su catálogo versionado desde `apps/mobile/public/chapter-packs/`. Conserva sin cambios las rutas de revisión como `7/toronto.json`. Sirve los catálogos con revalidación de caché. La versión web lee esa carpeta desde su propio origen. Android usa GitHub Raw y consulta `main` para las compilaciones de lanzamiento iniciadas en `main`. Los APK de desarrollo en CI consultan el repositorio y el commit exactos que usa el flujo, incluidas las compilaciones de una bifurcación o de una rama elegida manualmente. Mantén disponibles `catalog.json` y sus revisiones para Android 2.1.0, y `catalog-v2.json` y sus revisiones para las compilaciones de las fases 5B y 5C. El catálogo v2 sirve la revisión 7 de México a esas compilaciones. Mantén disponible `catalog-v3.json` para las compilaciones que usan la revisión 8 de México. Mantén disponible `catalog-v4.json` para las compilaciones con la revisión 7 de Mi lugar de origen y la revisión 9 de México. Conserva v5 para la revisión 10 de ambos paquetes. El catálogo v6 sirve Casa 11 y México 10 a las compilaciones que admiten los registros nuevos de enseñanza y evaluación de Mi lugar de origen. Conserva v6 y su archivo de Cartagena en la revisión 7 para las compilaciones compatibles. El catálogo v7 sirve Colombia 12, Mi lugar de origen 11 y México 10. El catálogo v8 sirve Cartagena 13 a las compilaciones que admiten el estado de las conversaciones. Conserva el catálogo v7 y el paquete 12 para las compilaciones anteriores. El catálogo v9 conserva Perú en la revisión 14. El catálogo v10 entrega Perú en la revisión 15 con registros más precisos de consultas y refuerzo. El catálogo v11 conserva Brasil 16. El catálogo v12 conserva Brasil 17. El catálogo v13 ofrece Brasil 18 con enseñanza para entrar a la nota desde Estudio. Al iniciar, la app compara su catálogo con todos los paquetes instalados y descarga en segundo plano las revisiones más recientes. Las actualizaciones verificadas se usan en un inicio posterior. El contenido instalado y el progreso siguen disponibles sin conexión o si falla la descarga.

El catálogo guarda la revisión, el tamaño en bytes y el SHA-256 de cada destino. Cada archivo también tiene su propia versión de esquema y suma de comprobación del contenido. Conserva `schemaVersion` en `1` para cambios compatibles, como nuevas lecciones, ilustraciones de reemplazo y audio adicional. Se necesitan cambios en la app para usar un nuevo esquema de paquete o agregar destinos al mapa.

El catálogo v9 sirve Perú 14 a los clientes que entienden la cronología de eventos. El catálogo v8 mantiene disponible la ficha anterior de Perú y Cartagena 13. [Validación de Cusco](PHASE_5D_CUSCO_VALIDATION.es-419.md)

El catálogo v14 ofrece la revisión 19 para Salvador y cuatro tarjetas nuevas con los mismos ID. Conserva el catálogo v13 y sus revisiones. El lector identifica las tarjetas anteriores descargadas y permite practicarlas sin conexión hasta que el estudiante descarga el reemplazo. Conserva la evidencia con su versión original. [Validación de la ruta global](PHASE_5D_GLOBAL_ROUTE_REBALANCE.es-419.md)

El catálogo v15 ofrece la revisión 20 para las cinco aventuras desde Mi lugar de origen hasta Salvador. Las voces de personajes tienen claves de audio propias. Actualiza el capítulo instalado para obtener esos clips. Los catálogos v14 y anteriores conservan sus archivos. Consulta las instrucciones de generación y el registro de sumas. [Validación de voces](PHASE_5D_NPC_VOICE.es-419.md)

El catálogo v16 sirve Lisboa 21 con la identidad canónica y el analizador de planes corregidos. También incluye las cinco aventuras anteriores con sus voces sin conexión. Conserva el catálogo v15 publicado y todas las revisiones existentes. El catálogo de la vista previa de Lisboa sigue disponible en el commit fijado para esa compilación. [Validación de Lisboa](PHASE_5D_LISBON_VALIDATION.es-419.md)

## Paquetes de voz

El catálogo v17 introduce una referencia a un paquete de voz independiente. Publica el capítulo base, el manifiesto de voz y los MP3 referenciados con su catálogo. El catálogo fija el manifiesto por ID, revisión, tamaño en bytes y SHA-256 e indica el tamaño total del audio. El manifiesto declara las revisiones exactas del capítulo base que admite y vincula sus claves de audio publicadas con los ID de recursos de voz. Cuando solo se traslada el audio, `voicePack.materialRevision` registra la revisión vigente del material formal y la revisión base identifica la descarga. Los audios guardados dentro de paquetes anteriores siguen disponibles mediante sus claves históricas.

El manifiesto de voz se encuentra en `voice/<id>/<revision>.json`, y un MP3 en `voice/assets/<sha256>.mp3`. Ambas rutas son relativas a `apps/mobile/public/chapter-packs/`. Los requisitos de personajes, acentos y evaluaciones conservan sus propias identidades aunque coincida la grabación. Verifica toda la descarga antes de activar el manifiesto. Una actualización conserva la última instalación compatible y verificada si falla la transferencia o la comprobación de integridad. Elimina el audio compartido solo cuando ningún manifiesto instalado lo utilice. Cuenta el capítulo como descargado por completo cuando su voz requerida esté instalada.

Ejecuta el verificador de paquetes y la auditoría de voz antes de crear el APK. Conserva las URL de catálogos y revisiones anteriores y usa el commit de desarrollo correspondiente para cada APK y sus recursos. Conserva la grabación asignada a cada estímulo de escucha revisado. [Arquitectura de voz](PHASE_5D_UNIFIED_VOICE_ARCHITECTURE.es-419.md) · [Validación de voz](PHASE_5D_VOICE_VALIDATION.es-419.md)

Para reproducir la migración de v16 a v17, usa `npm run packs:chapters -- --split-voice`. Conserva los bytes del audio original y los mueve fuera de los seis capítulos base sin alterar el contenido revisado. [Validación de voz](PHASE_5D_VOICE_VALIDATION.es-419.md)

### Revisión de voz de producción

El catálogo v18 conserva los archivos base de v17 y distribuye la revisión de voz 2 para todos los destinos. La app obtiene la secuencia de MP3 de cada bloque en `voice/chunks/<sha256>.bin`. El manifiesto fija la suma y el tamaño de cada bloque y MP3. Los catálogos anteriores siguen usando el formato con el que se publicaron. Las direcciones de los MP3 también permiten inspeccionarlos y compartir muestras.

Exporta el inventario vigente con `npm run --silent voices:audit -- --requirements`. Usa el generador fijado con `--production` para generar las solicitudes ajenas a la evaluación, o descarga los resultados de **Render pinned chapter voices**. Para armar v18, ejecuta `npm run voices:publish -- <inventory.json> <candidate-directories...>`. El ensamblador comprueba las solicitudes exactas, las mediciones derivadas de la señal PCM y las sumas de verificación, conserva los archivos históricos de evaluación y escribe bloques y manifiestos inmutables. Después de cambiar el enlace al catálogo, actualiza y verifica los informes de cobertura. [Validación de voz](PHASE_5D_VOICE_VALIDATION.es-419.md)

### Distribución de la aventura de Miami

El catálogo v21 combina la revisión 23 del paquete base de Miami con la revisión de voz 4. Las entradas de los demás destinos se conservan desde v20. Los ID de la tarjeta y las lecciones de Miami siguen disponibles. La aventura usa sus propias revisiones de material y actividades. Cada grabación de escucha tiene un alias específico de la actividad, vinculado al personaje y al texto exacto en inglés. El índice histórico de voz sigue disponible para clientes anteriores. [Validación de Miami](PHASE_5D_MIAMI_VALIDATION.es-419.md)

Para reproducir el paquete original de la aventura, usa la revisión del repositorio fijada al catálogo v21 y el [entorno de voz y los modelos fijados](THIRD_PARTY_VOICE_RESOURCES.es-419.md). La auditoría provisional lee el nuevo paquete base y el audio de v20 para exportar el inventario antes de que exista v21. Genera el inventario completo de Miami para incluir las evaluaciones nuevas. El ensamblador reutiliza las grabaciones previas válidas y escribe el manifiesto, los bloques, los datos de calidad y el catálogo nuevos.

```sh
CHAPTER_PACK_REVISION=23 npm run packs:chapters -- --chapter=miami --core-only
npm run --silent voices:audit -- --requirements \
  --staged-miami=apps/mobile/public/chapter-packs/23/miami.json > work/miami-voice.json
work/voice-env/bin/python -B scripts/render-voice.py --requirements work/miami-voice.json \
  --models-dir work/voice-models --output work/miami-voice-render
npx tsx scripts/publish-miami-voice.ts work/miami-voice.json work/miami-voice-render
npm run voices:audit
npm run voices:verify
npm run packs:chapters -- --verify
```

### Correcciones de la validación de Miami

El catálogo v22 combina la revisión 24 del paquete base de Miami con la revisión de voz 5. La revisión de voz 5 conserva los ID de los recursos, los alias, los bytes de los MP3 y los bloques de descarga de la revisión 4. Su lista de compatibilidad incluye las revisiones 23 y 24 del paquete base. La app puede reutilizar los audios verificados que ya están en el dispositivo. [Catálogo v22](../apps/mobile/public/chapter-packs/catalog-v22.json) · [Revisión de voz 5 de Miami](../apps/mobile/public/chapter-packs/voice/miami/5.json)

Con v22 configurado como catálogo activo, genera el paquete base actualizado y reutiliza sus grabaciones verificadas. El ensamblador comprueba los audios anteriores y resuelve los requisitos de reproducción del capítulo actualizado antes de escribir el manifiesto y el catálogo nuevos.

```sh
CHAPTER_PACK_REVISION=24 npm run packs:chapters -- --chapter=miami --core-only
npx tsx scripts/publish-compatible-voice.ts miami 24 5
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Distribución de la aventura de Hong Kong

El catálogo v23 selecciona la revisión 20 del paquete base de Hong Kong y la revisión de voz 4 con el ID `new-york`. La tarjeta original conserva su identidad de la revisión 19 y U08 conserva sus ID y materiales publicados. La revisión de voz 4 es compatible con las revisiones 19 y 20 del paquete base. El ensamblador revisa ambos paquetes, confirma que contienen la misma tarjeta y los mismos materiales de U08, conserva los registros y alias de los recursos anteriores e incorpora las grabaciones verificadas de la aventura. Los clientes anteriores siguen usando el catálogo v22 y la revisión de voz 3. [Catálogo v23](../apps/mobile/public/chapter-packs/catalog-v23.json) · [Revisión de voz 4](../apps/mobile/public/chapter-packs/voice/new-york/4.json) · [Validación de Hong Kong](PHASE_5D_HONG_KONG_VALIDATION.es-419.md)

Usa el código de la fase 5D-3C, los recursos del catálogo v22 en el repositorio y el entorno de voz y los modelos fijados. La auditoría provisional lee el nuevo paquete base con los recursos de v22 para generar el inventario antes de que exista el manifiesto nuevo. Genera el inventario completo del capítulo, incluidas las respuestas fijas y condicionales de los personajes y las grabaciones designadas de escucha. [Configuración de voz fijada](THIRD_PARTY_VOICE_RESOURCES.es-419.md)

```sh
mkdir -p work
CHAPTER_PACK_REVISION=20 npm run packs:chapters -- --chapter=new-york --core-only
npm run --silent voices:audit -- --requirements \
  --staged-hong-kong=apps/mobile/public/chapter-packs/20/new-york.json > work/hong-kong-voice.json
work/voice-env/bin/python -B scripts/render-voice.py --requirements work/hong-kong-voice.json \
  --models-dir work/voice-models --output work/hong-kong-voice-render
npx tsx scripts/publish-hong-kong-voice.ts work/hong-kong-voice.json work/hong-kong-voice-render
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Correcciones de aceptación de Hong Kong

El catálogo v24 combina el núcleo 21 de Hong Kong con la revisión de voz 5. El núcleo 21 incluye las respuestas, los objetivos y el repaso corregidos junto con la tarjeta original `new-york:19` y el material de U08. El ensamblador verifica cada grabación requerida en el manifiesto de voz 4 antes de publicar la ampliación de compatibilidad para los núcleos 19, 20 y 21. Los ID de audio, las sumas de verificación, los alias y los bloques se conservan desde la voz 4. El catálogo v23 sigue apuntando al núcleo 20 y a la voz 4. [Catálogo v24](../apps/mobile/public/chapter-packs/catalog-v24.json) · [Correcciones de aceptación de Hong Kong](PHASE_5D_HONG_KONG_VALIDATION.es-419.md)

Con v24 configurado como catálogo activo, genera el núcleo actualizado y publica el manifiesto de compatibilidad verificado. La nueva revisión de manifiesto establece un alcance nuevo para los comprobantes de reproducción del estudiante. Cuando se deba repetir la reproducción, conserva la respuesta sin terminar y sus ayudas.

```sh
CHAPTER_PACK_REVISION=21 npm run packs:chapters -- --chapter=new-york --core-only
npx tsx scripts/publish-compatible-voice.ts new-york 21 5
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Corrección final de aceptación de Hong Kong

El catálogo v25 combina el núcleo 22 de Hong Kong con la revisión de voz 6. El núcleo 22 incluye las variantes de recomendación de taxi y del MTR, los objetivos correspondientes y el refuerzo de recomendaciones. La tarjeta original conserva `new-york:19` y U08 conserva su material publicado. El catálogo v24 sigue identificando el núcleo 21 y la voz 5. [Catálogo v25](../apps/mobile/public/chapter-packs/catalog-v25.json) · [Corrección final de aceptación](PHASE_5D_HONG_KONG_VALIDATION.es-419.md)

Con v25 configurado como catálogo activo, genera el núcleo 22 y publica el manifiesto de compatibilidad. El ensamblador verifica cada grabación requerida en la voz 5 antes de extender la compatibilidad a los núcleos 19, 20, 21 y 22. Los ID de audio, las sumas de verificación, los alias y los bloques de descarga se conservan. La revisión activa del manifiesto rige el comprobante de escucha. Una respuesta de escucha sin terminar y sus ayudas se pueden retomar al repetir la reproducción. [Voz 6](../apps/mobile/public/chapter-packs/voice/new-york/6.json) · [Prueba de actualización de voz](../packages/offline-engine/test/hong-kong-voice-upgrade.test.ts)

```sh
CHAPTER_PACK_REVISION=22 npm run packs:chapters -- --chapter=new-york --core-only
npx tsx scripts/publish-compatible-voice.ts new-york 22 6
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Recomendaciones de Hong Kong · Catálogo v26

El nuevo núcleo de Hong Kong comparte las formas de recomendación entre la aventura y el repaso adaptativo. Las entradas de los otros 19 capítulos se conservan. La descarga completa de Hong Kong ocupa 6 388 120 bytes e incluye los mismos 5 183 136 bytes de audio. El núcleo 19 sigue siendo la referencia para la ficha original. El catálogo v25 y las versiones anteriores siguen siendo inmutables. [Validación](PHASE_5D_HONG_KONG_VALIDATION.es-419.md)

| File / Archivo                                                       |  Bytes | SHA-256                                                            |
| -------------------------------------------------------------------- | -----: | ------------------------------------------------------------------ |
| [Catalog v26](../apps/mobile/public/chapter-packs/catalog-v26.json)  |   7717 | `5373d9f1fbd222dc995b8d0cadcd7f87c83f59b812c686314455d22bf2189db6` |
| [Core 23](../apps/mobile/public/chapter-packs/23/new-york.json)      | 906216 | `e842fe855a5378edd162df8fee246ea3bce4f51c3adb797bb61c97847a2a944c` |
| [Voice 7](../apps/mobile/public/chapter-packs/voice/new-york/7.json) | 298768 | `9dfcd9d3185b7bc9fcc02c5781ac63c3f7318bd06128173eb2a31975332ea5d3` |

Para reproducir la publicación desde v25 en un directorio de preparación limpio, usa el puntero del catálogo v26 y los siguientes comandos. El publicador verifica las grabaciones existentes y amplía la compatibilidad a los núcleos 19 a 23.

```sh
CHAPTER_PACK_REVISION=23 npm run packs:chapters -- --chapter=new-york --core-only
npx tsx scripts/publish-compatible-voice.ts new-york 23 7
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### RPG de Toronto · Catálogo v27

Solo cambia Toronto respecto a v26. El núcleo 7 conserva la ficha y el alcance de la revisión 6. Contiene cinco misiones, seis lecciones de apoyo, desafíos opcionales y dos pruebas A2. La voz 3 admite los núcleos 6 y 7. El primer bloque de los cinco es el original de la voz 2. La descarga completa ocupa 4 810 485 bytes, incluidos 3 577 536 de audio. Si se interrumpe la activación, la combinación verificada sigue disponible sin conexión. [Toronto](PHASE_5D_TORONTO_VALIDATION.es-419.md)

| File / Archivo                                                                   | Bytes   | SHA-256                                                            |
| -------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------ |
| [catalog-v27.json](../apps/mobile/public/chapter-packs/catalog-v27.json)         | 7720    | `3230a0a85e2ff1b675686330ccc9d62cc1560ac3d6bfdd7538e620a82aa8c6b6` |
| [7/toronto.json](../apps/mobile/public/chapter-packs/7/toronto.json)             | 1063630 | `a5b43b1cf45eada75d8160b87fbd695a9c7c432f73e51f3f4026e49d2fc2327f` |
| [voice/toronto/3.json](../apps/mobile/public/chapter-packs/voice/toronto/3.json) | 169319  | `35ab750094a9c535e83cc348bb466c9afaf6282baa86d315b854be11566c9561` |
| [catalog-v26.json](../apps/mobile/public/chapter-packs/catalog-v26.json)         | 7717    | `5373d9f1fbd222dc995b8d0cadcd7f87c83f59b812c686314455d22bf2189db6` |
| [6/toronto.json](../apps/mobile/public/chapter-packs/6/toronto.json)             | 430770  | `4579f6077da943e8a7384685b3a3b81d930150e646f61f21bdbe180efef4af9a` |
| [voice/toronto/2.json](../apps/mobile/public/chapter-packs/voice/toronto/2.json) | 13615   | `0661c7c0cb5de7f8d0217f96f978302397520a9a331ec6642296cd4a3b888d91` |

### Toronto · Catálogo v28

El núcleo 8 conserva la referencia 6 y amplía el banco a seis evaluaciones. La voz 4 admite los núcleos 6, 7 y 8. Mantiene los cinco bloques anteriores y añade uno de 346 608 bytes para cuatro grabaciones nuevas. Descarga completa de 5 212 187 bytes. Se mantienen los otros 19 capítulos. [Validación](PHASE_5D_TORONTO_VALIDATION.es-419.md)

| File / Archivo                                                                                                                                                                                             |   Bytes | SHA-256                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------: | ------------------------------------------------------------------ |
| [catalog-v28.json](../apps/mobile/public/chapter-packs/catalog-v28.json)                                                                                                                                   |    7720 | `757c559673f09cb8899e081d9cca1bf82ad121451615dd83efee11d3054d03ec` |
| [8/toronto.json](../apps/mobile/public/chapter-packs/8/toronto.json)                                                                                                                                       | 1113856 | `9534e70578de23293880d3ef972fdcc9da3249692b9cd0fde8d568d303b07533` |
| [voice/toronto/4.json](../apps/mobile/public/chapter-packs/voice/toronto/4.json)                                                                                                                           |  174187 | `70022ad0ede541dd5592a0dd6d1edfac65f9a1e45b67c38088b6e55fa4ed1865` |
| [voice/chunks/824e06f7b590ea16b8fa6d86fba0ea2c709709f7dd8dc735db0ed30b4cb8e2cf.bin](../apps/mobile/public/chapter-packs/voice/chunks/824e06f7b590ea16b8fa6d86fba0ea2c709709f7dd8dc735db0ed30b4cb8e2cf.bin) |  346608 | `824e06f7b590ea16b8fa6d86fba0ea2c709709f7dd8dc735db0ed30b4cb8e2cf` |

Para reproducir la publicación usa una copia limpia con el puntero v27 para los primeros dos comandos. Compara el inventario con la voz 3 y sintetiza solo las solicitudes nuevas con el flujo fijado de Kokoro. Incluye los candidatos de evaluación. Selecciona v28 después de publicar y verifica los archivos sin sobrescribir versiones publicadas.

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=toronto --core-only
npm run --silent voices:audit -- --requirements --staged-toronto=apps/mobile/public/chapter-packs/8/toronto.json > work/toronto-inventory.json
npx tsx scripts/publish-toronto-voice.ts work/toronto-inventory.json work/toronto-candidates/*
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
node scripts/toronto-validation.mjs --verify
```

### RPG de Londres · Catálogo v29

Solo Londres cambia de 6/2 a 7/3. Core 7 mantiene `referenceRevision: 6` para **Un transbordo imprevisto**. Voz 3 admite ambos núcleos y conserva el bloque histórico de 227 808 bytes, las once identidades, sus alias y archivos. Los cuatro bloques nuevos elevan el total de audio a 3 475 584 bytes. La instalación completa ocupa 4 391 900 bytes con ambos archivos JSON. Si se interrumpe la actualización, la instalación verificada sigue activa. [Validación](PHASE_5D_LONDON_VALIDATION.es-419.md)

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v29.json](../apps/mobile/public/chapter-packs/catalog-v29.json) | 7723 | `ab641e998af1403972f87403e1eb8b9bb079e9e8a5c848f655d0f25757ad5056` |
| [7/london.json](../apps/mobile/public/chapter-packs/7/london.json) | 801049 | `daf28f72b672b636f5f9514683e19885ee20508084f7387e64b3f6d4022ad6fc` |
| [voice/london/3.json](../apps/mobile/public/chapter-packs/voice/london/3.json) | 115267 | `cb85572b61c2f212c41310b3749a20f81922df45b05d629b9504b1a9b0b1e426` |
| [catalog-v28.json](../apps/mobile/public/chapter-packs/catalog-v28.json) | 7720 | `757c559673f09cb8899e081d9cca1bf82ad121451615dd83efee11d3054d03ec` |
| [6/london.json](../apps/mobile/public/chapter-packs/6/london.json) | 404922 | `92c66e77bc55500b643528d17eba0056c2e9a715139255412fc864123979d864` |
| [voice/london/2.json](../apps/mobile/public/chapter-packs/voice/london/2.json) | 8672 | `7fbf03bde5f65ab1ffdccafef7c1055befddbe9efcbab2634099c826184e7e6f` |

Para reproducir, usa una copia de preparación limpia basada en v28. Genera las solicitudes nuevas con el modelo de Kokoro fijado y los perfiles de producción, incluidos los doce contextos de evaluación. Conserva los archivos históricos sin cambios.

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=london --core-only
npm run --silent voices:audit -- --requirements --staged-london=apps/mobile/public/chapter-packs/7/london.json > work/london-inventory.json
npx tsx scripts/publish-london-voice.ts work/london-inventory.json work/london-candidates/*
npm run voices:audit
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/london-validation.mjs --verify
```

### Corrección de evaluación de Londres · Catálogo v30

Solo cambia Londres. Core 8 incluye combinaciones según el contexto, objetivos distintos por error y tres pasos de repaso adicionales para el andén. La ficha original conserva la referencia 6. Voz 4 mantiene cada recurso, alias y bloque de Voz 3. Admite Core 6, 7 y 8. Una instalación nueva requiere 4,419,874 bytes, incluidos 3,475,584 de audio. Tanto 6/2 como 7/3 se pueden usar tras una interrupción. Activa 8/4 después de verificar el conjunto completo.

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v30.json](../apps/mobile/public/chapter-packs/catalog-v30.json) | 7723 | `f4a733d367d6532289eb6086a8064eceb6f3a38851a1693c7bc4b4906cce3e25` |
| [8/london.json](../apps/mobile/public/chapter-packs/8/london.json) | 829014 | `5469bb16cbf47b838a77435a4cb6fc2062c0d276504e8511a8bfa8f0930026d9` |
| [voice/london/4.json](../apps/mobile/public/chapter-packs/voice/london/4.json) | 115276 | `c72cbbdd539a9a253fdd05aa24399e79597225bec95fdcb79d9133775c26bb12` |

Reproduce en un entorno limpio de preparación con v29 como último catálogo publicado. Usa las fuentes revisadas de v30, conserva inmutables los archivos anteriores y reutiliza las grabaciones. [Evidencia de evaluación y actualización](PHASE_5D_LONDON_VALIDATION.es-419.md)

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=london --core-only
npx tsx scripts/publish-compatible-voice.ts london 8 4
npm run voices:audit
node scripts/london-validation.mjs --verify
npm run packs:chapters -- --verify
```

### RPG de París · Catálogo v31

Solo cambia París. Core 7 conserva la ficha de `6/paris.json`, sus imágenes y su identidad de aprendizaje con `referenceRevision: 6`. Voz 3 admite ambos materiales. Conserva los 11 audios, todos los alias y el bloque de 183456 bytes. La instalación nueva ocupa 4525178 bytes, incluidos 3533472 de audio. Una descarga interrumpida conserva 6/2 hasta verificar 7/3 en conjunto. [Pruebas y bloques](PHASE_5D_PARIS_VALIDATION.es-419.md)

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v31.json](../apps/mobile/public/chapter-packs/catalog-v31.json) | 7726 | `033bde70aedc7365268ea343bff6c144b49166ebc98d14575e8895936bbb576d` |
| [7/paris.json](../apps/mobile/public/chapter-packs/7/paris.json) | 856456 | `9ef3b4720e9f410871440a38daf8bbcba6ca876ff063b0d70e348b097010eb67` |
| [voice/paris/3.json](../apps/mobile/public/chapter-packs/voice/paris/3.json) | 135250 | `e7abf935c4b6267639ddf1bad199e9496ea4c998cde314223685ac06709212df` |

Para reproducir el paquete, usa los archivos fuente revisados de París en un entorno de preparación cuyo último catálogo sea v30. Entre el inventario y la publicación, genera solo las solicitudes sin `previousAssetSha256` con el proceso Kokoro de producción. Guarda los directorios de candidatos verificados en `work/paris-candidates/`. Para una versión ya publicada ejecuta solo las verificaciones.

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=paris --core-only
npm run --silent voices:audit -- --requirements --staged-paris=apps/mobile/public/chapter-packs/7/paris.json > work/paris-inventory.json
npx tsx scripts/publish-paris-voice.ts work/paris-inventory.json work/paris-candidates/*
npm run voices:audit
node scripts/paris-validation.mjs
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/paris-validation.mjs --verify
```

### RPG de París · Catálogo v32

Solo cambia París. Core 8 mantiene la ficha, las imágenes y la identidad de Core 6 (`referenceRevision: 6`). Añade los pares de motivos y las alternativas de comunicación revisadas. Voz 4 admite Core 6, 7 y 8. Reutiliza las 179 identidades, los alias, los 178 MP3 y los cinco bloques de Voz 3. La descarga completa suma 4531511 bytes, incluidos 3533472 de audio. Si la descarga se interrumpe, 6/2 o 7/3 sigue disponible hasta comprobar 8/4. Consulta la [validación y los bloques](PHASE_5D_PARIS_VALIDATION.es-419.md).

| Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v32.json](../apps/mobile/public/chapter-packs/catalog-v32.json) | 7726 | `5023fc22631e622ff63e08b1c1b9eeef4d1f423364098fcb172ccdba8a360ec3` |
| [8/paris.json](../apps/mobile/public/chapter-packs/8/paris.json) | 862780 | `e0e729d239b60d48f0906c969100194c4a4baa14e08ae24736ebf367ad406992` |
| [voice/paris/4.json](../apps/mobile/public/chapter-packs/voice/paris/4.json) | 135259 | `4bb1de7d4a31c295b79696236158952542012ed1c93143e78f713e6ab358da50` |

Para reproducir la publicación usa una copia de preparación con las fuentes de Core 8 y v31 como último catálogo. Mantén intactos v31, 7/3 y todas las versiones anteriores. La publicación de compatibilidad comprueba cada solicitud sin generar audio. Las instrucciones de v31 corresponden al commit `c2d3aac9`.

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=paris --core-only
npx tsx scripts/publish-compatible-voice.ts paris 8 4
npm run voices:audit
node scripts/paris-validation.mjs
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/paris-validation.mjs --verify
```

### RPG de Estambul · Catálogo v33

Solo cambia `rome`. Core 20 conserva la ficha de Estambul del Core 19, sus respuestas, imágenes e identidad mediante `referenceRevision: 19`. El Core 6 sigue siendo Roma. Voz 3 sirve para 19 y 20 y conserva los diez archivos, alias y el primer bloque de Voz 2. [Validación y bloques](PHASE_5D_ISTANBUL_VALIDATION.es-419.md)

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v33.json](../apps/mobile/public/chapter-packs/catalog-v33.json) | 7730 | `e8d387628da79224ed5a93de4fcf4064407e0a53a4c509fffb0edea170f6b39e` |
| [20/rome.json](../apps/mobile/public/chapter-packs/20/rome.json) | 1109567 | `be1dcf12986f58133c7992dfd39f0e8e9474ba05ce47d452a063662eea6de0d4` |
| [voice/rome/3.json](../apps/mobile/public/chapter-packs/voice/rome/3.json) | 142615 | `cf77cbf9099f55133a88ffff4ab3417a35edfd1a21c15ed6f911c9c1d8ac72b9` |

### Corrección de la evaluación de Estambul · Catálogo v34

La fase 5D-4C.2 actualiza el evaluador local y la revisión de evidencia de las plantillas existentes. El [registro de validación](PHASE_5D_ISTANBUL_VALIDATION.es-419.md) agrega las funciones de las cláusulas y pruebas de contraste. Los resúmenes de cada actividad, los datos del núcleo 21, los audios de Voz 4 y los metadatos de compatibilidad siguen idénticos a los de `42fd3f6`. Usa el catálogo v34 para esta corrección.

Solo avanza `rome`. El núcleo 21 conserva la ficha del núcleo 19, los identificadores de misiones del núcleo 20, los acuerdos guardados y los premios. Voz 3 carece de los ejemplos nuevos y solo admite los núcleos 19 y 20. Voz 4 agrega el núcleo 21, diez grabaciones y un bloque. Conserva los 186 archivos anteriores, hashes, identidades, alias y cinco bloques. Ambas rutas conservan el par instalado hasta verificar el nuevo. [Validación de Estambul](PHASE_5D_ISTANBUL_VALIDATION.es-419.md)

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v34.json](../apps/mobile/public/chapter-packs/catalog-v34.json) | 7730 | `731f9af1405261d9af694a2951f367e2dbe127dfcd947760a02ca148941a84ae` |
| [21/rome.json](../apps/mobile/public/chapter-packs/21/rome.json) | 1211508 | `4bab64a5a51c80083baa90dd841e8920ccf4ca185b9d6a481df49b7109ae881e` |
| [voice/rome/4.json](../apps/mobile/public/chapter-packs/voice/rome/4.json) | 150698 | `0101b5ee0c734c1029029faf103d8d1deedfc4acbd0b360ba2738ced32a454b4` |

Para v33 usa el publicador de [5589259](https://github.com/togekk39/LingoQuest/commit/5589259627dac9ed55cd245f4f06f03f3c652e97). Para reproducir v34, parte de una copia temporal limpia cuyo último catálogo sea v33. Usa su `PHASE_5D_ISTANBUL_VOICE_QUALITY.json` original y las fuentes y los scripts corregidos. Coloca los [modelos fijados](THIRD_PARTY_VOICE_RESOURCES.es-419.md) en `work/models`. Genera solo los audios faltantes. La publicación conserva los registros de calidad que coinciden. En el árbol publicado ejecuta solo las verificaciones.

```sh
CHAPTER_PACK_REVISION=21 npm run packs:chapters -- --chapter=rome --core-only
npm run --silent voices:audit -- --requirements --staged-istanbul=apps/mobile/public/chapter-packs/21/rome.json > work/istanbul-inventory.json
node -e 'console.log(JSON.stringify(require("./work/istanbul-inventory.json").filter(r => !r.previousAssetSha256)))' > work/istanbul-requests.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/istanbul-requests.json --output work/istanbul-voices
npx tsx scripts/publish-istanbul-voice.ts work/istanbul-inventory.json work/istanbul-voices
npm run voices:audit
node scripts/istanbul-validation.mjs
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/istanbul-validation.mjs --verify
```

### El Cairo RPG · Catálogo v35

Solo cambia `cairo`. El núcleo 7 conserva la ficha original, las lecciones adicionales, las imágenes, el progreso y `referenceRevision: 6`. Voz 3 admite los núcleos 6 y 7. Se conserva el par verificado 6/2 hasta validar el nuevo. Las pruebas interrumpen el manifiesto y dañan el núcleo, abren la ficha anterior y reproducen su grabación antes de reintentar. La respuesta anterior sigue siendo guiada. Consulta [El Cairo](PHASE_5D_CAIRO_VALIDATION.es-419.md).

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v35.json](../apps/mobile/public/chapter-packs/catalog-v35.json) | 7734 | `11aa5919eebd7e0981af8c9f601259263c0b47d9425e35375bf0078b67f10b3c` |
| [7/cairo.json](../apps/mobile/public/chapter-packs/7/cairo.json) | 1006372 | `60c5bc764e81bed63fcb08d9a9d3a496f06ace06285062777181ea45d1e10f45` |
| [voice/cairo/3.json](../apps/mobile/public/chapter-packs/voice/cairo/3.json) | 140796 | `aea22fdd5eea67c4ff8a6a695cadfa9e819446fddd7f3505d8947d2145ea9c96` |

Para reproducir v35 en una copia separada, usa los recursos de v34 y el código de `c030960`.

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=cairo --core-only
npm run --silent voices:audit -- --requirements --staged-cairo=apps/mobile/public/chapter-packs/7/cairo.json > work/cairo-inventory.json
node -e 'console.log(JSON.stringify(require("./work/cairo-inventory.json").filter(r => !r.previousAssetSha256)))' > work/cairo-requests.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/cairo-requests.json --output work/cairo-voices
npx tsx scripts/publish-cairo-voice.ts work/cairo-inventory.json work/cairo-voices
npm run voices:audit
node scripts/cairo-validation.mjs
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/cairo-validation.mjs --verify
```

### El Cairo · Catálogo v36

Solo cambia `cairo`. El núcleo 8 conserva la ficha de la revisión 6 y los identificadores de las misiones del núcleo 7. Cambian la enseñanza, la definición de secuencia, los marcos de evaluación y las huellas asociadas. Los 132 ejercicios serializados pasan de 141 901 a 175 868 bytes. Voz 3 no incluye los ejemplos nuevos ni admite el núcleo 8. Voz 4 admite los núcleos 6, 7 y 8. Mantén disponible la instalación verificada 6/2 o 7/3 hasta validar el par 8/4. Consulta la [matriz de cambios](PHASE_5D_CAIRO_VALIDATION.corrections.tsv).

| File / Archivo | Bytes | SHA-256 |
| --- | ---: | --- |
| [catalog-v36.json](../apps/mobile/public/chapter-packs/catalog-v36.json) | 7734 | `23bcd7d55faf082b9a988b1f1fa8339199de47bc2923baa99e5a07624f41ddb4` |
| [8/cairo.json](../apps/mobile/public/chapter-packs/8/cairo.json) | 1068216 | `1663222e961930cdc015704cf8c3a29b231ca6b14dcd75d92203879c48710d7e` |
| [voice/cairo/4.json](../apps/mobile/public/chapter-packs/voice/cairo/4.json) | 146992 | `647085ef96d57663e333efd3df8e42988738660551a2f9b1b0fcb0169607afe1` |

Para reproducir v36 en una copia de trabajo separada, parte de los paquetes y el informe de calidad de v35 con el código de 5D-4D.1. Guarda los modelos fijados en `work/models`. Solo 14 solicitudes carecen de una huella anterior y comparten ocho audios nuevos. Conserva las revisiones distribuidas sin cambios.

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=cairo --core-only
npm run --silent voices:audit -- --requirements --staged-cairo=apps/mobile/public/chapter-packs/8/cairo.json > work/cairo-inventory.json
node -e 'console.log(JSON.stringify(require("./work/cairo-inventory.json").filter(r => !r.previousAssetSha256)))' > work/cairo-requests.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/cairo-requests.json --output work/cairo-voices
npx tsx scripts/publish-cairo-voice.ts work/cairo-inventory.json work/cairo-voices
npm run voices:audit
node scripts/cairo-validation.mjs
npm run packs:chapters -- --verify
npm run voices:verify-integrity
npm run voices:verify
node scripts/cairo-validation.mjs --verify
```

### Singapur · Catálogo v37

Solo cambia `singapore`. El Núcleo 7 conserva la ficha de referencia 6. La Voz 3 funciona con ambos núcleos y conserva el bloque original de la Voz 2. El dispositivo puede seguir usando 6/2 hasta verificar e instalar 7/3. La actualización requiere 5 960 378 bytes si ya se dispone de la Voz 2, sin contar el catálogo. Consulta el [registro de validación](PHASE_5D_SINGAPORE_VALIDATION.es-419.md).

Para reproducir la publicación, usa una copia de trabajo separada con el catálogo v36, las fuentes de 5D-4E y los modelos fijados en `work/models`. Conserva las revisiones publicadas.

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=singapore --core-only
npm run --silent voices:audit -- --requirements --staged-singapore=apps/mobile/public/chapter-packs/7/singapore.json > work/singapore-inventory.json
node -e 'console.log(JSON.stringify(require("./work/singapore-inventory.json").filter(r => !r.previousAssetSha256)))' > work/singapore-requests.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/singapore-requests.json --output work/singapore-voices
npx tsx scripts/publish-singapore-voice.ts work/singapore-inventory.json work/singapore-voices
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npx tsx scripts/singapore-validation.ts --verify
```

### Singapur · Catálogo v38

El Núcleo 8 actualiza las estructuras de respuesta y las pistas. Se mantiene la ficha 6. La Voz 4 es compatible con los núcleos 6, 7 y 8. Reutiliza todas las grabaciones de la Voz 3. Las otras 19 entradas coinciden con la v37. Conserva las versiones anteriores. La descarga requiere 1 294 999 bytes desde 7/3 o 6 000 343 desde 6/2, sin contar el catálogo ni el transporte. Consulta las [sumas de verificación y la migración](PHASE_5D_SINGAPORE_VALIDATION.es-419.md).

Para reproducir esta publicación a partir del código revisado, conserva los archivos históricos y usa el publicador de voces compatibles. Este verifica cada solicitud antes de escribir un manifiesto inmutable.

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=singapore --core-only
npx tsx scripts/publish-compatible-voice.ts singapore 8 4
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npx tsx scripts/singapore-validation.ts --verify
```

### Tokio · Catálogo v39

Reproduce el paquete en un entorno de preparación limpio con v38 como último catálogo. Usa el entorno de Kokoro fijado en el repositorio. Conserva la versión de referencia 6. En el inventario, omite las entradas con `previousAssetSha256` al generar candidatos. Conserva el contexto de grabación de cada prueba. El publicador acepta varias carpetas de candidatos. Consulta [la revisión de Tokio](PHASE_5D_TOKYO_VALIDATION.es-419.md) y [las pruebas de B1](PHASE_5D_B1_EXIT_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=7 npm run packs:chapters -- --chapter=tokyo --core-only
npm run --silent voices:audit -- --requirements --staged-tokyo=apps/mobile/public/chapter-packs/7/tokyo.json > work/tokyo.json
node -e "console.log(JSON.stringify(require('./work/tokyo.json').filter(r=>!r.previousAssetSha256)))" > work/render-tokyo.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/render-tokyo.json --output work/tokyo-candidates
npx tsx scripts/publish-tokyo-voice.ts work/tokyo.json work/tokyo-candidates
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run tokyo:verify
```

### Tokio · Catálogo v40

En un árbol de preparación con v39 como último catálogo y el código de esta corrección, genera solo el núcleo y el manifiesto compatible. El publicador aplica Prettier antes de calcular tamaño y hash. La lista compacta de compatibilidad evita el aviso de formato de Voz 3. Conserva intactas las revisiones anteriores. Consulta la [validación de Tokio](PHASE_5D_TOKYO_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=8 npm run packs:chapters -- --chapter=tokyo --core-only
npx tsx scripts/publish-compatible-voice.ts tokyo 8 4
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run tokyo:verify
```

### Sídney · Catálogo v41

En una copia de preparación con v40 como último catálogo, usa el código de esta propuesta y el entorno fijado de Kokoro. Conserva la ficha Australia 19 y los registros de Voz 2. Genera solo las solicitudes sin una grabación compatible. Para repartir el trabajo, pasa las carpetas de candidatos en el mismo comando de publicación. Revisa los resultados en la [validación de Sídney](PHASE_5D_SYDNEY_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=20 npm run packs:chapters -- --chapter=australia --core-only
npm run --silent voices:audit -- --requirements --staged-sydney=apps/mobile/public/chapter-packs/20/australia.json > work/sydney.json
node -e "console.log(JSON.stringify(require('./work/sydney.json').filter(r=>!r.previousAssetSha256)))" > work/render-sydney.json
python3 -B scripts/render-voice.py --models-dir work/models --requirements work/render-sydney.json --output work/sydney-candidates
npx tsx scripts/publish-sydney-voice.ts work/sydney.json work/sydney-candidates
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sídney · Catálogo v42

Para reproducir v41, usa el código de `e81794c2`. Para v42 prepara una copia con los archivos publicados hasta v41 y el código de la fase 5D-5A.1. El publicador comprueba las 649 solicitudes antes de reutilizar los 11 bloques de audio. Solo cambian el núcleo, el manifiesto y la entrada de Australia. La ficha sigue en la revisión 19. Consulta la [validación de Sídney](PHASE_5D_SYDNEY_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=21 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 21 4
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sídney · Catálogo v43

Usa `85cd9cef` para reproducir v42. Para v43, prepara los archivos publicados hasta v42 con el código de la fase 5D-5A.2. El núcleo 22 conserva la ficha 19. Voz 5 valida 650 solicitudes y reutiliza los 11 bloques de Voz 4. El aviso oral del ferry usa la grabación existente del acuerdo. Solo cambia la entrada de Australia en el catálogo. Consulta la [validación de Sídney](PHASE_5D_SYDNEY_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=22 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 22 5
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sídney · Catálogo v44

Usa `cd308421` para reproducir v43. Para v44, prepara los archivos publicados hasta v43 con el código de la fase 5D-5A.3. El núcleo 23 conserva la ficha 19. Voz 6 valida 651 solicitudes y reutiliza los 11 bloques de Voz 5. La práctica oral del evento usa la propuesta grabada para el aplazamiento cuando corresponde. Solo cambia la entrada de Australia en el catálogo. Consulta la [validación de Sídney](PHASE_5D_SYDNEY_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=23 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 23 6
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sídney · Catálogo v45

Para reproducir v44 usa `6205d607`. Para v45 usa el código de la fase 5D-5A.5 con los archivos publicados hasta v44. Solo cambia Australia. El núcleo 24 agrega cláusulas de apoyo a las estructuras de respuesta. Voz 7 amplía la compatibilidad sin cambiar los archivos de audio ni las claves. El núcleo de referencia sigue siendo el 19. Conserva todos los archivos anteriores. Consulta la [validación](PHASE_5D_SYDNEY_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=24 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 24 7
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sídney · Catálogo v46

El commit `66224f62` reproduce v45. Para crear v46, usa el código de la fase 5D-5A.7 con los archivos publicados hasta v45. El núcleo 25 conserva la ficha 19. Voz 8 permite usar los mismos 11 bloques de audio en los núcleos 19 a 25. Solo cambia la entrada de Australia. Conserva todas las versiones publicadas. Consulta la [verificación](PHASE_5D_SYDNEY_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=25 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 25 8
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sídney · Catálogo v47

El commit `6ce89970` reproduce v46. Usa la fase 5D-5A.8 y los archivos publicados hasta v46 para crear v47. Solo cambia la entrada de Australia. El núcleo 26 conserva la ficha 19. Voz 9 reutiliza los 11 bloques en los núcleos 19 a 26. Conserva todos los archivos anteriores. Consulta la [verificación](PHASE_5D_SYDNEY_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=26 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 26 9
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sídney · Catálogo v48

El commit `606c7ef1` reproduce v47. Usa la fase 5D-5A.9 y los archivos publicados hasta v47 para crear v48. Solo cambia la entrada de Australia. El núcleo 27 conserva la ficha 19. Voz 10 reutiliza los 11 bloques en los núcleos 19 a 27. Conserva todos los archivos anteriores. Consulta la [verificación](PHASE_5D_SYDNEY_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=27 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 27 10
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sídney · Catálogo v49

El commit `9793dcbd` reproduce v48. Usa la fase 5D-5A.10 y los archivos publicados hasta v48 para crear v49. Solo cambia la entrada de Australia. El núcleo 28 conserva la ficha 19. Voz 11 reutiliza los 11 bloques en los núcleos 19 a 28. Conserva todos los archivos anteriores. Consulta la [verificación](PHASE_5D_SYDNEY_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=28 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 28 11
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sídney · Catálogo v50

El commit `f935df4b` reproduce v49. Para generar v50, usa el código de la fase 5D-5A.11 con los paquetes publicados hasta v49 y el informe `PHASE_5D_SYDNEY_VOICE_QUALITY.json` de ese commit. Conserva la ficha 19 y los archivos anteriores. Define `MODELS` con la ruta de los modelos de producción fijados y `CANDIDATES` con un directorio vacío. Voz 12 agrega un ejemplo de gramática y reutiliza los 11 bloques de Voz 11. Solo cambia la entrada de Australia. Consulta la [verificación](PHASE_5D_SYDNEY_VALIDATION.es-419.md).

```sh
CHAPTER_PACK_REVISION=29 npm run packs:chapters -- --chapter=australia --core-only
python3 -B scripts/render-voice.py --production --models-dir "$MODELS" --requirements content/voice/sydney-core29.json --output "$CANDIDATES"
npx tsx scripts/publish-sydney-voice.ts --core29 content/voice/sydney-core29.json "$CANDIDATES"
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Sídney · Catálogo v51

Usa el código de la fase 5D-5A.12 con los paquetes publicados hasta v50 de `c6cfd911`. La referencia sigue en 19. La Voz 13 agrega compatibilidad con el núcleo 30 y reutiliza todos los bloques de la Voz 12.

```sh
CHAPTER_PACK_REVISION=30 npm run packs:chapters -- --chapter=australia --core-only
npx tsx scripts/publish-compatible-voice.ts australia 30 13
npm run voices:audit
npx tsx scripts/sydney-validation.ts
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npm run sydney:verify
```

### Casa · Catálogo v58

Usa el código de v58 y los paquetes hasta v57 para reproducir esta versión.

El paquete base 23 de Casa incluye la lección de la plaza en la revisión 12 del capítulo y la revisión 6 de la historia. Voz 5 reutiliza los archivos y bloques de Voz 4. Para la comprensión auditiva, el «Hi» aislado de Sam usa el contexto de evaluación `home/foundation-greetings-listen@voice-1`. Leer la transcripción registra reconocimiento con ayuda. Los nombres aparecen en pantalla después de la frase grabada. «Nice to meet you» aparece por escrito y Sam muestra otra frase grabada, «It's nice to meet you».

La app adapta en memoria la revisión 11 del capítulo y la revisión 5 de la historia, ambas ya verificadas. Los archivos instalados conservan su contenido y sus sumas de verificación. La grabación anterior de la oración completa no cuenta para la nueva comprobación de audio. Si hay un borrador compatible, se recupera después de la breve lección del saludo.

```sh
CHAPTER_PACK_REVISION=23 npm run packs:chapters -- --chapter=home --core-only
npx tsx scripts/publish-compatible-voice.ts home 23 5
npm run packs:chapters -- --verify
```

### Casa · Catálogo v59

El paquete base 24 conserva los puntos de reanudación de la plaza. Agrega repasos separados para escribir «I am», leer «Hi» y recordar «Hi» y «Hello» por separado. La app también incorpora estos repasos en memoria para los paquetes base 22 y 23 ya instalados. Cada repaso requiere la enseñanza correspondiente. Usar otra presentación deja intacto el registro de escritura de «I am».

Voz 6 admite los paquetes base 22, 23 y 24. Conserva todos los bloques anteriores y agrega una grabación de Sam que dice «Nice to meet you». El paquete base 24 reproduce ese ejemplo. Los paquetes 22 y 23 conservan el ejemplo anterior y su grabación. La auditoría coteja el saludo completo original con los archivos históricos de comprensión auditiva y la nueva actividad de una palabra con el «Hi» aislado de Sam. El [informe de calidad](PHASE_6B_HOME_VOICE_QUALITY.json) registra las comprobaciones automáticas. Queda pendiente la revisión de escucha.

Usa los paquetes hasta v58, las versiones fijadas de los modelos en `$MODELS` y una carpeta de salida vacía en `$CANDIDATES`.

```sh
CHAPTER_PACK_REVISION=24 npm run packs:chapters -- --chapter=home --core-only
python3 -B scripts/render-voice.py --production --models-dir "$MODELS" --requirements content/voice/home-core24.json --output "$CANDIDATES"
npx tsx scripts/publish-home-voice.ts content/voice/home-core24.json "$CANDIDATES"
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Casa · Catálogo v60

Voz 7 mantiene la compatibilidad con los paquetes base 22–24. Sam lee «Three books.», «two» y «six». Luz lee «seat». La pregunta sobre la cantidad de mochilas usa el mismo audio que el ejemplo «two» de Sam con una clave de evaluación propia. Los paquetes anteriores conservan su grabación original de escucha. El generador extrae «six» de «Number six.» y «seat» de «Take a seat.» según los tiempos de inicio en el diccionario de pronunciación.

Parte del catálogo v59 con los modelos fijados y una carpeta de salida vacía. Incluye la evaluación versionada en esta generación.

```sh
python3 -B scripts/render-voice.py --models-dir "$MODELS" --requirements content/voice/home-voice7.json --output "$CANDIDATES"
npx tsx scripts/publish-home-voice.ts --pronunciation content/voice/home-voice7.json "$CANDIDATES"
npm run voices:audit
npm run voices:verify
npm run packs:chapters -- --verify
```

### Casa · Catálogo v61

El paquete base 25 muestra y reproduce «next to» una sola vez en **Dónde está la parada**. El ejemplo sigue enseñando tanto `lex.home.next-to` como `home.adjacency`. Conserva «Where is the bus stop?» y «Where’s the bus stop?» para que los estudiantes puedan comparar las dos formas.

Voz 8 es compatible con los paquetes base 22–25. Solo reemplaza las grabaciones de Sam de «Where’s» como palabra aislada y «It is near the library.». Parte del código de v61, los paquetes hasta v60, los modelos fijados y una carpeta de salida vacía.

```sh
CHAPTER_PACK_REVISION=25 npm run packs:chapters -- --chapter=home --core-only
python3 -B scripts/render-voice.py --production --models-dir "$MODELS" --requirements content/voice/home-voice8.json --output "$CANDIDATES"
npx tsx scripts/publish-home-voice.ts --place content/voice/home-voice8.json "$CANDIDATES"
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
```

### Casa · Catálogo v62

[Casa 26](../apps/mobile/public/chapter-packs/26/home.json) usa la revisión 13 de la lección y la revisión 7 de la historia. El saludo de la plaza y la entrega del boleto provienen del PR #55 integrado en el commit base `01c13bcf41d9159a0333754e8b1f3ec2e9eae725`. [Voz 9](../apps/mobile/public/chapter-packs/voice/home/9.json) es compatible con los núcleos 22–26. Conserva los alias y los bloques anteriores y agrega 16 grabaciones verificadas de los personajes.

| Punto guardado anterior                           | Comportamiento actual                                                                                                                                                                       |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bus_teach`                                       | Se retoma en `bus_vehicle`. El boleto, los lugares y la pregunta preparan la escucha. El mapa presenta la cercanía y los pronombres.                                                        |
| `bag_teach`                                       | Se retoma en `bag_object`. Ambas rutas de búsqueda cubren quién habla, los colores y el orden de las palabras. Las constancias de enseñanza permiten omitir repasos breves.                 |
| Ejercicios guardados, `bag_speak`, `bag_postcard` | Se identifica el paso anterior por ID o por el índice de la revisión publicada. Se conservan las respuestas y pistas compatibles. Se enseñan las palabras que faltan antes de otro intento. |

Aprender guarda un punto independiente para las dos misiones y comparte la evidencia de aprendizaje. En la aventura, la identificación se detiene antes de `bag_postcard`. Recoger la mochila azul y mostrársela a Sam permite devolverla y recibir la postal. Un repaso correcto de la mochila después de la devolución otorga el sello del pasaporte. La biblioteca sigue siendo opcional.

Para reproducir los archivos localmente, usa las fuentes de v62 con las versiones hasta v61, los modelos fijados y una carpeta de candidatos vacía. Los dos últimos comandos comprueban el currículo instalado de Casa y el recorrido web sin conexión en una pantalla baja. Ejecuta la prueba web con una compilación local servida mediante `npm run preview`.

```sh
CHAPTER_PACK_REVISION=26 npm run packs:chapters -- --chapter=home --core-only
python3 -B scripts/render-voice.py --production --models-dir "$MODELS" --requirements content/voice/home-core26.json --output "$CANDIDATES"
npx tsx scripts/publish-home-voice.ts --route content/voice/home-core26.json "$CANDIDATES"
npm run voices:audit
npm run voices:verify-integrity
npm run voices:verify
npm run packs:chapters -- --verify
npx tsx --test packages/offline-engine/test/plaza-route.test.ts packages/course-pack/test/published-prerequisites.test.ts
npm run curriculum:verify -- --chapter=home
npm run test:e2e -- tests/e2e/plaza-route.spec.ts
```

### Casa · Catálogo v63

[Casa 27](../apps/mobile/public/chapter-packs/27/home.json) usa la revisión 14 de la lección y conserva la revisión 7 de la historia. [Voz 10](../apps/mobile/public/chapter-packs/voice/home/10.json) admite los núcleos 22–27 y reutiliza los 587 MP3 y los seis bloques de Voz 9. Las nuevas notas de Ana y Emma son material de lectura.

Los repasos que combinan misiones comprueban la enseñanza de `bus` o `bag`. Para reconocer a la dueña hay que escribir su nombre. En la pregunta sobre `the` las dos opciones hablan de un parque. La consigna sobre el color acepta un pronombre o el nombre del objeto. Se conservan los borradores compatibles. No se traslada la respuesta anterior a las dos preguntas que cambiaron de sentido. Los intentos de la revisión 13 se conservan y esas dos preguntas antiguas no acreditan un desempeño independiente.

Para generar v63 localmente, parte de v62 y reutiliza la carpeta de candidatos verificados de Voz 9. No se necesitan nuevas grabaciones.

```sh
CHAPTER_PACK_REVISION=27 npm run packs:chapters -- --chapter=home --core-only
npx tsx scripts/publish-home-voice.ts --route-review content/voice/home-core26.json "$CANDIDATES"
npm run voices:audit
npx tsx --test packages/offline-engine/test/plaza-route.test.ts packages/course-pack/test/published-prerequisites.test.ts
npm run curriculum:verify
```

### Casa · Catálogo v64

[Voz 11](../apps/mobile/public/chapter-packs/voice/home/11.json) admite los núcleos 22–27 y cambia solo la palabra aislada «Goodbye» de Sam en `foundation-greetings-teach/example/2`. La [entrada de pronunciación](../content/voice/pronunciation.v1.json) separa las sílabas y mantiene el acento principal en «bye». Sam conserva el perfil aprobado `sam.us.v1` (`am_michael`, en-US, 1×). La palabra «goodbye» en minúsculas de la narración, las oraciones completas y las evaluaciones conservan sus grabaciones.

Parte de v63 con los archivos de la versión indicada de Kokoro en `$MODELS` y una carpeta vacía en `$CANDIDATES`.

```sh
python3 -B scripts/render-voice.py --production --models-dir "$MODELS" --requirements content/voice/home-voice11.json --output "$CANDIDATES"
npx tsx scripts/publish-home-voice.ts --goodbye content/voice/home-voice11.json "$CANDIDATES"
npm run voices:audit
npm run voices:verify
npm run packs:chapters -- --verify
```
