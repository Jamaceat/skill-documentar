---
name: documentar-funcionalidad
description: Documenta el estado actual de una funcionalidad, módulo, microservicio o transversal en una ficha HTML interactiva, con diagramas de secuencia, endpoints, tablas, parámetros y conexión entre front o app, back y base de datos. Úsala cuando pidan documentar, explicar por escrito o actualizar una ficha, comprobarla contra el código, completar su parte de front, app o back, o instalar este formato en un proyecto.
argument-hint: "[crear | actualizar | comprobar | completar front, app o back] nombre de la funcionalidad o del módulo"
---

# Documentar una funcionalidad

Las fichas viven en `DocumentacionEstadoActual/`, en la raíz del proyecto: `funcionalidades/`, `modulos/` y `transversales/`. Las lee gente externa: claras y cortas.

## 1. Preparar

Si no existe `DocumentacionEstadoActual/`, copia la carpeta `plantilla` de esta skill con ese nombre, desde la raíz del proyecto. El comando sirve en bash y en PowerShell:

```
cp -r <carpeta de esta skill>/plantilla DocumentacionEstadoActual
```

No necesita Node ni instalar nada. Si no puedes ejecutar comandos, pide a la persona que copie la carpeta; no reescribas el diseño a mano. Si `DocumentacionEstadoActual/` ya existe, no la copies encima.

## 2. Leer solo lo necesario

**Cambio pequeño** (un texto, parámetro, tabla, error o paso de una ficha que ya existe). No leas `REGLAS.md` ni la ficha completa:

1. Busca la clase, tabla, parámetro, servicio, procedimiento o endpoint en `DocumentacionEstadoActual/*/*/datos.js`. Así encuentras la ficha y la línea.
2. Lee solo ese fragmento y comprueba el cambio en el código.
3. Edita ese fragmento copiando la forma de los pasos vecinos. `corto`: máximo 20 letras; `devuelve`: máximo 22. Lo no comprobado lleva `[?]`. Nunca contraseñas, IP ni datos reales. De los archivos de propiedades anota el nombre de la propiedad, nunca su valor: depende del perfil.
4. Si cambias el nombre o `id` de una pieza, tabla, parámetro, flujo o pantalla, búscalo y cámbialo en todo el archivo; si es un flujo de `modulos/`, también en los `ver` de las demás fichas. Si agregas una tabla o un parámetro, descríbelo también en `tablas` o `parametros`; una tabla nueva se clasifica como dice el paso 3. Si cambias el valor de un parámetro, comprueba que cumpla su `formato`.
5. Pregunta el último RQ o GP, como dice el paso 3, y cámbialo en `ficha`.
6. Actualiza `"Última revisión"` solo si comprobaste toda la ficha. Pasa a "5. Revisar", sin la lista de `REGLAS.md`.

Si al mirar el código el cambio altera el orden de los pasos, una condición, a dónde va o qué resultado da, o si tienes dudas, **deja de tratarlo como pequeño** y sigue la lista de abajo.

**Comprobar una ficha** contra el código, mejor en una conversación nueva. No leas `REGLAS.md` ni cambies nada todavía:

1. Lee su `datos.js` y abre cada clase citada en `codigo`.
2. Compara: orden de los pasos, condiciones, validaciones, tablas, procedimientos, módulos, servicios, y origen y formato de cada parámetro. Busca también lo que el código hace y la ficha no dice.
3. Responde con una tabla: qué dice la ficha, qué dice el código y dónde. Lo que no pudiste comprobar, dilo aparte. Corrige solo cuando la persona lo apruebe.

**Ficha nueva, capa por completar o cambio grande** (flujos, condiciones, canales):

1. `DocumentacionEstadoActual/REGLAS.md`: formato y reglas. Es obligatorio. `REGLAS-EXTRA.md`, solo para completar una capa.
2. Busca el nombre en `DocumentacionEstadoActual/indice.js` para saber si la ficha ya existe, y cuáles de los módulos que usa ya están documentados.
3. El `datos.js` de esa ficha, si existe. Nunca leas completas las demás.

No leas `diseno/`, `DISENO.md` ni los `.html`. Mira **un** ejemplo solo si el formato no te queda claro: [validaciones y tabla de decisión](./ejemplos/solicitud-credito.js), [front pendiente](./ejemplos/cancelar-pedido.js), [pasa por otros módulos](./ejemplos/devolver-pedido.js) o [ficha de un módulo](./ejemplos/modulo-pedidos.js).

## 3. Investigar y preguntar

Trabaja sobre la rama abierta (la de producción), sin cambiarla. Sigue el código desde el endpoint o la pantalla hasta la base de datos. Revisa también las anotaciones, aspectos y filtros que lo rodean, y anota en qué pasos hay logs útiles para soporte. **No supongas nada.** Si algo no está en el código, pregunta antes de escribir, con todas las preguntas juntas. Si la persona no lo sabe, déjalo como `pendiente` o en `preguntas`.

**Al llegar a otro módulo o microservicio, detente:** anota qué se le pide y qué devuelve, y no sigas hacia adentro. Si ya tiene ficha, enlázala. Si no, queda sin documentar y lo dices al terminar.

**Cómo preguntar:** con la herramienta de preguntas del chat (`askQuestions`), con opciones para elegir. Si no la tienes, escribe las opciones numeradas y espera la respuesta.

**Último RQ o GP:** pregúntalo siempre, al crear una ficha y en cada actualización, por pequeña que sea. Una sola vez por conversación, junto con las demás preguntas.

- Pregunta de **texto libre, sin opciones**: "¿Cuál es el último RQ o GP que modifica esta funcionalidad? Escribe su nombre". Si la ficha ya tiene uno, muéstralo en la pregunta.
- Guárdalo tal como lo escriba en `"Último RQ o GP"`, dentro de `ficha`, en lugar del anterior. Si el campo no existe, agrégalo en la primera línea de `ficha`, con el comentario `// se cambia a mano: escribe el nombre entre las comillas`.
- No lo deduzcas de ramas ni commits. Si no lo sabe o no responde: en una ficha nueva escribe `"[?]"`; en una que ya existe deja el que estaba. Dilo al terminar.

**Tablas paramétricas:** no lo decidas tú.

1. Quita de tu lista las tablas que ya estén en `TABLAS` de `indice.js`.
2. Las que el código crea o modifica en el uso normal, por cada cliente u operación, anótalas en `otras` sin preguntar.
3. Por las demás, haz una pregunta de selección múltiple: "¿Cuáles de estas tablas son paramétricas?". Cada opción es `BASE.TABLA` con la razón de tu duda ("el código lee topes por nombre"). **No marques ninguna como recomendada:** saldría ya elegida. Agrega "No estoy seguro de alguna". Si son más de 10, una pregunta por base.
4. Guarda la respuesta en `TABLAS`: las elegidas en `parametricas` y las demás en `otras`.
5. Si la persona no está segura o no responde (por ejemplo, en modo Autopilot), no las guardes: déjalas sin clasificar y dilo al terminar.

## 4. Escribir

- **Crear:** escribe `datos.js` en `funcionalidades/<nombre>/`, `modulos/<nombre>/` o `transversales/<nombre>/`, copia ahí `diseno/ficha.html` como `index.html` y agrega `"<carpeta>/<nombre>"` en `indice.js`.
- **Crear un módulo, o agregarle un flujo:** documenta solo lo que otros usan. Para saberlo, busca su nombre en las `piezas` de los demás `datos.js`. Después agrega `ficha` a esas piezas y `ver` a los pasos que lo llaman, sin leer el resto.
- **Actualizar:** cambia solo lo que cambió en el código.
- **Completar una capa:** llena solo los pendientes de ese equipo. No cambies los pasos de otra capa; si no coinciden, agrega una pregunta para ese equipo.

## 5. Revisar

Si leíste `REGLAS.md`, repasa "Antes de entregar". Luego dile a la persona:

- Qué `index.html` abrir con doble clic.
- Que mire **Revisión**, al final de la página, y te pegue lo que salga con el botón "Copiar la lista". Corrige esos errores y avisos.
- Qué quedó sin confirmar, pendiente o por preguntar, y qué módulos quedaron sin documentar.
