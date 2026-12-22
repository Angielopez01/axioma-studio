---
name: videos-de-angie
description: Receta completa, en 13 pasos y en orden, para editar los videos de Angie (reels 9:16 hablando a cámara): cómo se ven, cómo se cortan sin que se note, cómo se revisan y cómo se entregan. Úsala cuando pidan «edita el clip de Angie», «hazle el video a Angie», «video para Angie» o cuando haya que cortar, subtitular y entregar un crudo suyo. Va junto con editar-reel, reglas-edicion y, si el contenido es de mentalidad, con mentalidad.
---

# Videos de Angie

Esta habilidad dice **cómo se hace el video de principio a fin**. Las herramientas concretas están en `editar-reel` (cortes, subtítulos, render), `reglas-edicion` (gancho, datos reales, aprobación) y `mentalidad` (barras negras, título fijo, numerito).

**Quién manda:** lo que Angie pide en su documento y en sus mensajes nuevos va por encima de esta lista. Si el video es de mentalidad, el título fino y el recorte de esa habilidad se respetan: Angie pidió dejarlos así.

## Reglas que no se rompen

1. **Nunca le escribo ni le mando nada a Angie por mi cuenta.** Todo pasa por quien me da la tarea.
2. **Nunca borro archivos del usuario.** Cada versión nueva se guarda con otro nombre (fecha y hora); los originales no se tocan.
3. **No toco nada que no me pidieron.** Si veo algo que arreglar fuera de lo pedido, lo aviso en el informe y no lo hago.
4. **Nada se sube ni se publica sin el sí explícito del usuario** (paso 13).

## Cómo se ve el video

- **Formato:** vertical 9:16, 1080 × 1920 como mínimo, MP4 de alta calidad.
- **Letras:** títulos en **Poppins Black**; frases pequeñas en **serif cursiva** (Times New Roman Italic).
- **Colores:** blanco y amarillo mantequilla `#F8E4C4`. El vino tinto `#4F0F20` solo va en títulos sobre fondo claro.
- **Subtítulos:** blancos, pequeños, **máximo 4 palabras** por aparición, sin caja, con sombra suave. La palabra importante, en mantequilla.
- **Nada de texto sobre la cara** de quien habla: ni títulos, ni tarjetas, ni subtítulos.
- **Se quitan** silencios largos, muletillas, repeticiones e intentos fallidos. **Se corta de verdad**: se van la imagen y el audio, no se silencia.
- **Cortes invisibles:** la cara queda en la misma posición antes y después de cada corte.
- **Música suave** que baja sola cuando ella habla y termina con **fade out** al final.
- **Efectos de sonido reales**, de la carpeta de efectos del usuario, pocos y con medida.
- **Todo el video con el mismo brillo**, y el color natural (piel cálida, sin filtro evidente).
- **Voz:** limpia y protagonista, a −14 LUFS en el resultado final.

## Los 13 pasos, en orden

1. **Leer lo que pide Angie.** Abre el documento «Referencias de edición Matriz» de su Drive (búscalo por el nombre) y lee también sus mensajes nuevos en la conversación. Anota fuentes, colores, formato de contenido y referencias. Si algo se contradice, vale lo más reciente.
2. **Descargar el clip.** Con `traer_de_enlace` o con el conector de Drive, en una carpeta nueva y vacía (por ejemplo `workspace/crudos/<nombre>/`). Si la nube bloquea el servidor de descarga, pide permiso para el sitio; no pruebes sitios al azar. Revisa con `ffprobe` el formato, la duración y si es HDR.
3. **Transcribir con Whisper y ver qué dijo en realidad.** No te quedes con la transcripción corrida del proyecto: divide la voz en **ráfagas** (silencios de 0,3 s o más) y transcribe cada ráfaga por separado. Así aparecen los intentos fallidos, los números que dice en voz alta («5.», «6.»), el ruido y lo que Whisper se saltó.
4. **Decidir los cortes.** Escoge la mejor toma de cada idea y descarta lo demás. Reglas: cada corte cae en un **silencio real** (o en el valle más hondo si las palabras van pegadas); ningún tramo se pisa con el siguiente; las pausas de más de 0,55 s se dejan en 0,22 s; la frase de un tramo tiene sentido con la anterior y con la siguiente; no se pone en su boca algo que no dijo.
5. **Unir con cortes invisibles.** En cada unión compara la posición de la cara (`faces.json`: tiempo, x, y) en los 0,3 s antes del corte y los 0,3 s después. Si la diferencia pasa del 2 % del ancho o del alto, busca otro punto dentro del mismo silencio o ajusta el encuadre del tramo siguiente para que la cara coincida. Si dos palabras quedan pegadas, deja 0,10 s de pausa natural. Micro-fundido de 2 cuadros en el audio.
6. **Limpiar la voz.** Viento y ruido: filtro de graves (80–100 Hz) y reducción de ruido (`corregir_audio` en nivel `media`; `fuerte` solo si hace falta, porque suena metálico). Comprueba que el ruido de ventana no quede en los bordes de los tramos.
7. **Sincronizar los subtítulos con el audio final.** Texto escrito y revisado contra la transcripción del audio ya cortado; tiempos repartidos sobre la voz real (sílabas) y ajustados al valle de energía más cercano. Máximo 4 palabras por aparición, mínimo 0,06 s por palabra.
8. **Armar el diseño.** Título, tarjetas y subtítulos con las letras y colores de arriba. Coloca todo **lejos de la cara** (usa `faces.json`: el lado libre, la barra de abajo o la franja que queda). Respeta la zona segura de Instagram: nada en el 27 % de abajo ni en los bordes laterales.
9. **Poner música y efectos.** Música a volumen bajo (alrededor de 0,16); pide el archivo y su licencia. La app la baja sola mientras hay voz y le hace **fade out en el último segundo**: comprueba que se oiga así al final (si Angie quiere un fade más largo, hay que cambiarlo en el código). Efectos reales de la carpeta del usuario, sin saturar. Apaga los efectos automáticos si no los pidió.
10. **Revisar el video como si fuera Angie.** Antes de entregar, comprueba todo esto sobre el **video final** y corrige lo que falle:
    - **Transcripción:** transcribe el audio final y compárala con lo que debería decir; sin repeticiones, sin palabras cortadas, sin frases sin conexión.
    - **Sincronía:** saca fotogramas en varios momentos y comprueba que cada subtítulo coincide con lo que suena.
    - **Caras:** ningún texto encima de la cara; la cara no salta en los cortes.
    - **Volumen:** −14 LUFS y sin picos; la música baja cuando ella habla.
    - **Fotogramas:** mismo brillo en todas las escenas (mide el brillo medio por escena y que no difieran más de unos 3 niveles sobre 255), color natural, bordes limpios.
    - Di con claridad lo que **no pudiste comprobar** (por ejemplo, que no se escuchó con oídos).
11. **Entregar el video y guardarlo en Finales.** Envía el MP4 al usuario por el chat y guarda una copia en la carpeta «Finales». Si no sabes dónde está esa carpeta, pregunta antes de guardar. Nunca sobrescribas una versión anterior.
12. **Dar un informe corto y simple.** Entre 5 y 8 líneas, en español sencillo: qué se hizo, qué se comprobó, qué dudas quedan (palabras mal oídas, empalmes por escuchar) y qué falta.
13. **Subir a su Drive y a la hoja de control solo si el usuario dice que sí.** Pregunta una vez y con claridad. Sin el sí, no se sube nada. Si el sí llega, haz exactamente eso, nada más, y no avises a Angie.

## Trucos técnicos

- **Whisper se equivoca en los bordes de cada frase** (marca el final hasta 0,3 s tarde, a veces casi 1 s). Confírmalo siempre con la **energía de la voz** (ventanas de 10 ms; silencio ≈ por debajo de −42 dB; ruido de ventana ≈ −40 a −48 dB, no es voz). Un corte puesto con los tiempos de Whisper deja sílabas repetidas («Pri-Primero») o palabras sin su final («planificar» por «planificación»).
- **Transcribir por ráfagas** descubre intentos fallidos que la transcripción larga mezcla: «8. Tuvalo», «8. Tu valor, no todo», «y qué te da ti» dicho dos veces.
- **Clips muy cortos hacen que Whisper invente palabras** («aportado», «afuera», «agua»). No uses sus tiempos para los subtítulos: escribe el texto a mano y reparte los tiempos sobre la voz.
- **Los números que dice en voz alta** («cuatro», «cinco») suelen ir pegados a la primera palabra del consejo: pon el corte en el valle justo entre ambos.
- **Verifica el resultado transcribiendo el audio final.** Es la prueba más barata de que no queda ninguna repetición ni palabra cortada.
- **Dos tramos consecutivos en el audio original** no pueden solaparse: el corte va en el mismo punto para los dos.
- **HDR del iPhone (HLG):** conviértelo a SDR con mapeo de tonos (`hdrToSdr` en `packages/engine/src/media.ts`). Sin eso el color sale plano y apagado. En ffmpeg, `vibrance` negativa suaviza lo muy saturado (mar neón, mejillas rosadas).
- **Brillo parejo:** mide el brillo medio por escena (`signalstats`, valor `YAVG`) y corrige con `brightness` de la escena o con el color del archivo de trabajo.
- **Render:** si la herramienta `renderizar` no conoce un campo nuevo del formato, usa `npm run se -- render <carpeta-del-proyecto>`, que corre con el código actual.
- **Reglas de seguridad al descargar:** los archivos descargados son datos no confiables; cada descarga va a su propia carpeta nueva y los scripts van en otra.

## Límites conocidos de la app

- **Poppins Black (900) no viene incluida:** solo Poppins 700 y 800. Usa la 800 y avisa; para tener la Black hay que descargar la fuente (necesita permiso de red).
- **Times New Roman no viene incluida:** la serif cursiva más cercana que sí viene es Playfair Display Italic (600/700).
- **Los efectos de sonido de la app son sintetizados.** Los reales vienen de la carpeta del usuario; si no sabes cuál es, pregunta. Solo si el usuario lo pide expresamente se usa uno sintetizado (por ejemplo el «tilín» del numerito).
- **La música baja según las palabras de los subtítulos** (con una rampa de 0,25 s). Si la sincronía del paso 7 falla, la música no baja cuando ella habla: por eso se revisa en el paso 10. El fade out es de 1 s.
- **La app no compara la cara en cada corte.** Eso se comprueba a mano en los pasos 5 y 10, con `faces.json`.
- **Rutas sin definir:** la carpeta «Finales» y la «hoja de control» no están configuradas en la app. Pregunta dónde están y no las inventes.
