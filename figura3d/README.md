# De dónde salen los vídeos de `figuras/`

La app no usa esta carpeta: solo hace falta para cambiar una figura.

1. `movimientos.js` (con `cuerpo.js`): los 26 movimientos, como posición del cuerpo en cada instante, con su material y su cámara. `test/movimientos.test.js` los comprueba cuadro a cuadro.
2. `node posturas.js <salida.json> <id>`: las posturas de un ejercicio, a 30 por segundo, sobre el esqueleto del atleta (`huesos.json`).
3. Blender calcula cada cuadro con transparencia, a 900 × 900. Los programas y el modelo del atleta no están en este repo público: se guardan en los archivos del proyecto, en `gym/figura3d/`, con su guía (`LEEME.md`).
4. `python codifica.py <cuadros> ../figuras <id>`: el vídeo, su primer cuadro y `cajas.json`. Necesita `ffmpeg`, `numpy` y `Pillow`.
5. `node scripts/version.js`.
