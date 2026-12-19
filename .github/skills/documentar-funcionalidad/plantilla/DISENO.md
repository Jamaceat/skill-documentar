# Instalar el diseño en un proyecto

Léelo solo si el proyecto no tiene la carpeta `diseno/`. Si ya existe, no hace falta: sigue `REGLAS.md`.

## Opción 1: copiar (la recomendada)

**Copia los archivos, no los reescribas ni los leas.** No hay que instalar nada: no usan Node, librerías ni internet. Se puede hacer con el explorador de archivos:

1. En el otro proyecto crea `DocumentacionEstadoActual/`.
2. Copia ahí `REGLAS.md`, `REGLAS-EXTRA.md`, `DISENO.md`, `indice.html`, `indice.js` y la carpeta `diseno/`.
3. Deja vacías las listas de `indice.js`: `FICHAS`, y `parametricas` y `otras` en `TABLAS`.

Para actualizar un proyecto que ya lo tiene, reemplaza esos archivos **menos `indice.js`**, y no toques `funcionalidades/`, `modulos/` ni `transversales/`.

Luego crea las fichas con `REGLAS.md`. Para cambiar colores, edita solo las variables del inicio de `diseno/ficha.css`.

## Opción 2: reconstruirlo

Solo si no hay de dónde copiar. Pregunta antes a la persona si tiene los archivos.

**Archivos:** `diseno/ficha.css`, `diseno/ficha.js` (dibuja la página desde `datos.js`), `diseno/revisar.js` (valida los datos en el navegador y saca el resumen para el índice), `diseno/ficha.html` (se copia como `index.html` de cada ficha), `indice.js` (lista de carpetas y tablas clasificadas) e `indice.html` (carga cada `datos.js` y arma la tabla con buscador). El formato de los datos está en `REGLAS.md`. Debe abrir con doble clic, sin servidor.

- **Página:** título, estado y datos clave → menú fijo → Por completar (solo si falta algo) → De un vistazo (tabla) → Flujos → Por capas (front y app, back, base) → Servicios y procedimientos (solo si hay) → Parámetros → Cómo está hoy → Revisión (plegada; abierta si hay errores). Ancho máximo 1280 px.
- **Flujos:** un botón por flujo. Filtros: canal (web o app), capa (todo, front, back, base), tipo (secuencia o mapa) y caminos (todos o solo el elegido). Diagrama a la izquierda; a la derecha, panel fijo de 350 px con el paso actual, Anterior y Siguiente. En pantallas de menos de 1000 px, el panel va debajo. Al final: diferencias entre web y app, y conexión (se envía, responde, errores).
- **Secuencia (SVG):** una columna por pieza cada 168 px, con la capa rotulada encima; las piezas quedan fijas al bajar. Continua = pide, punteada = responde, azul gruesa = paso actual, ámbar = por documentar. Cada condición es un recuadro con todos sus caminos, y el elegido lleva fondo azul claro. Con más de 20 pasos, los caminos no elegidos se pliegan. "El flujo termina aquí" va en rojo. Las `validaciones` son un solo recuadro gris con su cantidad; la lista, y la tabla de `reglas` de una condición, salen en el panel. Un ▤ gris pequeño junto al texto marca los pasos con `logs`; el detalle sale al pasar el mouse y en el panel.
- **Componentes involucrados:** en "De un vistazo", una caja con cada uno una sola vez: módulos, tablas paramétricas (morado), otras, sin clasificar, procedimientos, colas y servicios. Al hacer clic va a su detalle.
- **Índice:** tres tablas: funcionalidades, módulos (los internos, al final) y transversales, con un solo buscador. "Quién lo usa" es un botón con un ojo y la cantidad: abre una ventana con la lista y los enlaces al paso exacto.
- **Entre fichas:** la página lee los `datos.js` de las fichas enlazadas y calcula "A través de" (lo que toca por medio de otros módulos), "Quién lo usa" e "Interno" (solo lo llaman otros módulos). ↗ marca los pasos que se explican en otra ficha. Al abrir otra ficha, el menú fijo muestra "← Atrás", que regresa al mismo paso y altura de la página, también si se pasó por varias. Quien llega a un módulo desde un paso ve solo ese flujo, con un botón "Ver todo el módulo".
- **Módulos:** en el diagrama, su rótulo reemplaza a "Back". En "Por capas" tienen su tabla. La ficha de un módulo empieza con "Dónde se aplica este módulo": parte que se usa, endpoint, enlace al paso exacto y dónde se explica.
- **Numeración:** `6B.2` = condición 6, camino B, paso 2. No cambia al filtrar.
- **Mapa:** las mismas piezas en cajas unidas por líneas; se ilumina el paso actual.
- **Estilo:** letra del sistema a 16 px, fondo gris claro, cajas blancas con borde fino y esquinas de 10 px, sin sombras. Un solo color de acento. La franja del título cambia según el tipo de ficha: funcionalidad azul oscuro `#002d53`, módulo azul brillante `#0097d5`, transversal gris claro `#f3f4f8`. Son los tres colores de marca, también usados en textos, botones y fondo. El índice repite el color junto al título de cada grupo. Verde, amarillo y rojo solo para estados y avisos. Modo oscuro automático.

| Color | Fondo | Caja | Texto | Suave | Línea | Acento | Elegido | Verde | Amarillo | Rojo |
|---|---|---|---|---|---|---|---|---|---|---|
| Claro | #f3f4f8 | #fff | #002d53 | #4d647a | #d3dae3 | #00729f | #e2f3fb | #1b7a48 | #946000 | #b3362b |
| Oscuro | #00111f | #071f35 | #f3f4f8 | #a3b6c8 | #24435f | #3db8ec | #0a3a5c | #63cf95 | #e5b04c | #ff9387 |
