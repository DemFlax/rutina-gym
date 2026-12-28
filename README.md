# rutina-gym

App web para seguir la rutina de entrenamiento (días A, B y C) desde el móvil: se elige el día al abrir (el que toca sale destacado), se ve cómo se hace cada ejercicio, se apunta peso y repeticiones con un toque y el descanso y el cardio llevan cronómetro. Sin dependencias ni compilación.

## Instalar en el iPhone

1. Abre https://demflax.github.io/rutina-gym/ en Safari.
2. Compartir → **Añadir a pantalla de inicio**.
3. Ábrela una vez con conexión. Desde entonces funciona sin cobertura.

Las versiones nuevas llegan solas: la app las descarga al abrirla y se recarga en cuanto están, también con un entreno abierto, pero nunca durante un descanso o el cardio. No hace falta reinstalarla, y no conviene: borrar el icono borra los datos.

Entrena siempre desde el icono: Safari y la app instalada no comparten los datos. Los datos se guardan solo en el móvil. En **Mi progreso** están las sesiones con su fecha y sus series, y una copia de seguridad para pasarlos a otro.

## Archivos

- `rutina.txt`: el texto original de la rutina. Es la fuente: se muestra tal cual en «Ver la rutina».
- `datos.js`: la misma rutina en datos. `test/comprobar.js` falla si un texto o una dosis no coincide con `rutina.txt`.
- `sesion.js`: reglas (rotación, series, rondas, cuándo subir peso), sin pantalla.
- `app.js`, `estilos.css`: la pantalla. Cada bloque es una página, que se pasa deslizando en vertical, y una pestaña con su nombre en la barra de arriba; los dos ejercicios de una superserie van en la misma.
- `figuras/`: un vídeo corto en bucle por movimiento (26), ya calculado. Arriba lleva el color y abajo la transparencia, para que la misma figura valga sobre el fondo de cada día. El `.webp` es su primer cuadro: se ve mientras carga el vídeo, si falta o si el móvil pide menos movimiento. `cajas.json`: el hueco que ocupa cada figura. `lista.js`: generado.
- `figuras.js`: reproduce y coloca las figuras, y guarda los 26 vídeos en el móvil la primera vez (unos 10 MB) para usarlos sin cobertura. Una versión nueva solo descarga los que cambian.
- `figura3d/`: de dónde salen los vídeos. Su README explica cómo rehacer uno.
- `scripts/una-pagina.js`: junta la app en un solo archivo HTML, para enseñarla sin publicarla.
- `sw.js`: generado; guarda todo menos los vídeos. Tras cambiar cualquier archivo, `node scripts/version.js`; si no, el móvil seguiría con la versión anterior (lo comprueba un test).

Tests: `node --test`.

## Supuestos

- «+1 ronda por semana»: la app propone una más que lo mejor hecho ese mismo día (A o B) en semanas anteriores, de lunes a domingo. Un día malo no hace retroceder.
- El descanso arranca al cerrar cada vuelta (o cada serie, si el ejercicio va solo), nunca entre los dos ejercicios de una superserie. Al acabar un bloque también hay descanso antes del siguiente. La rutina no dice cuánto, así que dura lo que ya descansa el bloque que acaba: 75–90 s tras una superserie, 30–45 s tras potencia, 45–60 s tras brazos en superserie y 90 s tras las escaleras. Antes del cardio no hay, porque empieza andando.
- Al acabar un bloque la app pasa sola al siguiente sin hacer: al terminar el descanso o, si no lo hay (preparación, antes del cardio, al final), en un segundo. Espera tres si sigues tocando y hasta ocho si falta decir cuántas repeticiones más te salían. Si corriges una serie, se queda donde está.
- Si el hombro molestó tras la última sesión (la app lo pregunta en la siguiente), el press inclinado se queda en 2 series ese día, por la regla «no añadir series de press».

## Créditos

- Cuerpo y esqueleto: [MakeHuman](http://www.makehumancommunity.org) (CC0).
- Mapa y relieve de los músculos: [Z-Anatomy](https://www.z-anatomy.com) / BodyParts3D, © The Database Center for Life Science, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es), a través de [ecorche-body](https://www.npmjs.com/package/ecorche-body). Modificado: músculos agrupados y relieve pasado al cuerpo. Los vídeos e imágenes de `figuras/` se comparten con esa misma licencia.
- Calculado con [Blender](https://www.blender.org).
- Letra: Barlow (OFL, `fuentes/OFL.txt`).
