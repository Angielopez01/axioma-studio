---
name: mentalidad
description: Formato «mentalidad» (pensamientos, reflexiones, consejos, frases) con el video horizontal entre dos barras negras, título fijo arriba, subtítulos en la barra de abajo y un numerito sutil con campanilla por consejo. Úsala cuando el contenido sea de mentalidad o reflexión, o cuando pidan «formato mentalidad» o «barras negras».
---

# Formato mentalidad

Es el formato de las referencias de Angie (barras negras, título arriba, subtítulos abajo). Sigue también `editar-reel` y `reglas-edicion`.

## Cómo se ve

- **Imagen:** el video horizontal entero entre dos barras negras lisas (sin fondo desenfocado). Va quieto, con un recorte suave anclado arriba (`--recorte`, 1,22 por defecto) que deja fuera el borde de abajo (útil en selfis para sacar de cuadro lo que no se quiere ver). Sin zoom ni movimientos de cámara.
- **Título:** uno solo, fijo durante todo el video, sobre la barra de arriba. Lo más horizontal posible: 1 línea si es corto, 2 líneas parejas si es largo. Letra fina (Outfit 500), blanca, una palabra en amarillo mantequilla `#F8E4C4`, sin caja ni contorno. Angie pidió dejarlo así: no cambiarlo.
- **Subtítulos:** en la barra negra de abajo, justo debajo de la imagen (y = 0,70; Reels tapa el 27 % de abajo, no ir más abajo). Outfit 600, 46 px, blancos, de 1 a 3 palabras, la palabra que suena en amarillo mantequilla, sin caja.
- **Numerito:** un número sutil (1, 2, 3…) en el lado libre junto a la cara, en Cormorant Garamond fino y color mantequilla, que se queda mientras dura cada consejo. Al cambiar suena el efecto `tilin` (dos campanitas suaves). Se pone con `--numeros s02=1,s03=1,s04=2,…` (escena=número; las escenas seguidas con el mismo número lo comparten).
- **Sonido:** sin efectos automáticos (barridos, pops): solo la música de fondo bajita y el tilín.
- **Color y calidad:** exportar en calidad máxima. Los crudos de iPhone son HDR (HLG): se convierten a SDR con mapeo de tonos (`hdrToSdr` en `packages/engine/src/media.ts`). Si un proyecto es anterior a ese cambio, hay que rehacer `media/master.mp4` desde el original. Color pedido: real y humano, no «de filtro»: piel natural y cálida sin rosa, mar sin neón (en ffmpeg, `vibrance` negativa suaviza lo muy saturado).
- **Música:** de ambiente, hipnótica (ver «Musica Hipnotica» en el documento de referencias). La app no baja canciones con derechos; hay que pedir el archivo y su licencia.

## Cortes limpios (muy importante)

La herramienta que corta usa los tiempos de Whisper, que se pasan hasta 0,3 s (e incluso 0,9 s) y hacen que un tramo se pise con el siguiente: se oye una sílaba repetida («Pri-Primero») o una palabra cortada. Antes de renderizar, revisa cada unión:

1. Los tramos de escenas que se siguen en el audio no deben solaparse (`fin` de una ≤ `inicio` de la siguiente).
2. Cada corte debe caer en un silencio real (o en el valle más hondo si las palabras van pegadas), no en medio de una palabra. Mide la energía del audio (`media/audio-16k.wav`, ventanas de 10 ms; silencio ≈ por debajo de −42 dB).
3. Los números que ella dice en voz alta («5.», «6.») no deben quedar dentro del tramo: pueden ir pegados a la primera palabra del consejo.
4. Las pausas largas (> 0,55 s) dentro de una frase se dejan en 0,22 s; las demás se dejan como están.
5. Al terminar, transcribe el audio del video final con whisper y comprueba que no haya palabras repetidas, cortadas ni frases sin conexión con la anterior.

## Pasos

1. Crea el proyecto y arma el storyboard como siempre, **sin** `texto_en_pantalla` en las escenas.
2. Revisa los cortes como se explica arriba.
3. Aplica el formato: `node scripts/aplicar-mentalidad.mjs <carpeta-del-proyecto> --titulo "Título corto" --acento palabra --numeros s02=1,s03=2,…`. Se puede repetir después de rehacer los cortes. Deja una copia en `project.antes-mentalidad.json`.
4. Renderiza con `npm run se -- render <carpeta-del-proyecto>`. La herramienta `renderizar` del servidor usa una versión compilada que todavía no conoce `barras`, `topTitle`, `numero` ni el sonido `tilin`; hasta que se corra `npm run build:mcp` y se vuelva a conectar, no la uses para este formato.
5. Revisa cuadros del video final y el `.srt` que queda al lado. Los subtítulos salen de la transcripción automática y pueden traer palabras mal oídas: léelos y avisa de las dudosas antes de entregar.

## Pendiente de confirmar con Angie

- La tipografía exacta de las referencias (Outfit es una aproximación).
- Los videos de YouTube de colorimetría: no se pudieron abrir desde la nube. Hace falta una grabación o capturas subidas a Drive.
