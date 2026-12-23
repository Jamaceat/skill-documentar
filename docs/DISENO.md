# Instalar el diseño en un proyecto

Léelo solo si el proyecto no tiene la carpeta `diseno/`. Si ya existe, no hace falta: sigue `REGLAS.md`.

## Opción 1: copiar (la recomendada)

**Copia los archivos, no los reescribas ni los leas.** No hay que instalar nada: no usan Node, librerías ni internet. Se puede hacer con el explorador de archivos:

1. En el otro proyecto crea `docs/`.
2. Copia ahí `REGLAS.md`, `REGLAS-EXTRA.md`, `DISENO.md`, `PROYECTO.md`, `indice.html`, `indice.js` y la carpeta `diseno/`.
3. Deja vacías las listas de `indice.js`: `FICHAS`, y `parametricas` y `otras` en `TABLAS`.

Para actualizar un proyecto que ya lo tiene, reemplaza esos archivos **menos `indice.js` y `PROYECTO.md`**, y no toques `funcionalidades/`.

Luego crea las fichas con `REGLAS.md`. Para cambiar colores, edita solo las variables del inicio de `diseno/ficha.css`.

## Opción 2: reconstruirlo

Solo si no hay de dónde copiar. Pregunta antes a la persona si tiene los archivos.

**Archivos:** `diseno/ficha.css`, `diseno/ficha.js` (dibuja la página desde `datos.js`), `diseno/revisar.js` (valida los datos en el navegador y saca el resumen para el índice), `diseno/ficha.html` (se copia como `index.html` de cada ficha), `indice.js` (lista de carpetas y tablas clasificadas) e `indice.html` (carga cada `datos.js` y arma la tabla con buscador). El formato de los datos está en `REGLAS.md`. Debe abrir con doble clic, sin servidor.

- **Página:** título, estado y datos clave → menú fijo → Por completar (solo si falta algo; plegado, con cuántos puntos hay por equipo) → De un vistazo (tabla) → Flujos → Por capas (front y app, back, base) → Servicios y procedimientos (solo si hay) → Parámetros → Cómo está hoy → Revisión (plegada; abierta si hay errores). Ancho máximo 1280 px.
- **Flujos:** un botón por flujo, con su nombre, qué lo dispara (y en qué microfrontend, si hay varios) y el endpoint que llama, sacado de los pasos: el primero y "+2 más", o "Sin endpoint". Igual en "De un vistazo" y en el índice. Filtros: canal (web o app), capa (todo, front, back, base), tipo (secuencia o mapa) y caminos (todos o solo el elegido). Diagrama a la izquierda; a la derecha, panel fijo de 350 px con el paso actual, Anterior y Siguiente. En pantallas de menos de 1000 px, el panel va debajo. Al final: diferencias entre web y app, y conexión (se envía, responde, errores); cada JSON muestra hasta 15 líneas y el resto baja con scroll.
- **Secuencia (SVG):** una columna por pieza cada 168 px, con la capa rotulada encima; las piezas quedan fijas al bajar. Continua = pide, punteada = responde, azul gruesa = paso actual, ámbar = por documentar. Cada condición es un recuadro con todos sus caminos, y el elegido lleva fondo azul claro. Con más de 20 pasos, los caminos no elegidos se pliegan. "El flujo termina aquí" va en rojo. Las `validaciones` son un solo recuadro gris con su cantidad; la lista, y la tabla de `reglas` de una condición, salen en el panel. Un ▤ gris pequeño junto al texto marca los pasos con `logs`; el detalle sale al pasar el mouse y en el panel.
- **De un vistazo:** una fila por flujo. Las tablas y procedimientos van agrupados bajo un rótulo gris: Lee, Lee y escribe, Escribe, Ejecuta. "Quién la usa", en la tabla de la base de datos, se agrupa igual.
- **Cómo está hoy:** plegado; el resumen dice cuántos puntos hay de cada tipo (funciona, falla, falta, cuidado). El enlace del menú lo abre.
- **Componentes involucrados:** en "De un vistazo", una caja con cada uno una sola vez: módulos, tablas paramétricas (morado), otras, sin clasificar, procedimientos, colas y servicios. Al hacer clic va a su detalle.
- **Índice:** una sola tabla de funcionalidades, con buscador. Una descripción de más de 6 líneas lleva su propio scroll.
- **Solo funcionalidades:** no hay fichas de módulos ni de transversales, y los datos no enlazan una ficha con otra. La página lee los `datos.js` de las demás fichas solo para decir, en el panel de un paso, "También se documenta en…" (otras fichas con el mismo `codigo`, con enlace al paso), para mantener iguales las partes repetidas. Al abrir otra ficha, el menú fijo muestra "← Atrás", que regresa al mismo paso y altura de la página, también si se pasó por varias.
- **Módulos:** son piezas de la ficha. En el diagrama, su rótulo reemplaza a "Back". En "Por capas" tienen su tabla.
- **Numeración:** `6B.2` = condición 6, camino B, paso 2. No cambia al filtrar.
- **Mapa:** las mismas piezas en cajas unidas por líneas; se ilumina el paso actual.
- **Estilo:** letra del sistema a 16 px, fondo gris claro, cajas blancas con borde fino y esquinas de 10 px, sin sombras. Un solo color de acento. La franja del título es azul oscuro `#002d53`. Los tres colores de marca (azul oscuro, azul brillante `#0097d5` y gris claro `#f3f4f8`) se usan en textos, botones y fondo. Verde, amarillo y rojo solo para estados y avisos. Modo oscuro automático.

| Color | Fondo | Caja | Texto | Suave | Línea | Acento | Elegido | Verde | Amarillo | Rojo |
|---|---|---|---|---|---|---|---|---|---|---|
| Claro | #f3f4f8 | #fff | #002d53 | #4d647a | #d3dae3 | #00729f | #e2f3fb | #1b7a48 | #946000 | #b3362b |
| Oscuro | #00111f | #071f35 | #f3f4f8 | #a3b6c8 | #24435f | #3db8ec | #0a3a5c | #63cf95 | #e5b04c | #ff9387 |
