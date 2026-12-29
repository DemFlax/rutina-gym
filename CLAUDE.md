# rutina-gym

App web estática (sin build ni dependencias) que Dan usa en el gimnasio. GitHub Pages publica `main`: cada merge le llega al móvil.

- Tests: `node --test`. CI: `.github/workflows/ci.yml`.
- El contenido de `rutina.txt` es cerrado: solo lo cambia Dan. `datos.js` tiene que coincidir (lo comprueba un test).
- Tras cualquier cambio, `node scripts/version.js`.
- Los datos de Dan viven en `localStorage` (`rutina-gym-1`): no cambies la clave ni los ids de `EX` sin convertir lo guardado.
- Figuras: vídeos ya calculados en `figuras/`. El movimiento se cambia en `figura3d/movimientos.js` y obliga a recalcular el vídeo (`figura3d/README.md`); después, mira el recorrido entero: los tests detectan manos que no llegan, articulaciones imposibles, pies bajo el suelo y saltos, pero no una técnica mal hecha.
- Las figuras son CC BY-SA 4.0: no quites el crédito de «Ver la rutina» ni el del README.
