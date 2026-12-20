---
name: documentar-funcionalidad
description: Documenta el estado actual de una funcionalidad, módulo o transversal en una ficha HTML interactiva, con diagramas de secuencia, endpoints, tablas, parámetros y conexión entre front (también microfrontends) o app, back y base de datos. Sirve en proyectos de solo front o solo back. Úsala cuando pidan documentar, explicar por escrito o actualizar una ficha, comprobarla contra el código, completar su parte de front, app o back, o instalar este formato en un proyecto.
argument-hint: "[crear | actualizar | comprobar | completar front, app o back] nombre de la funcionalidad o del módulo"
---

# Documentar una funcionalidad

Las fichas viven en `DocumentacionEstadoActual/`, en la raíz del proyecto: `funcionalidades/`, `modulos/` y `transversales/`. Las lee gente externa: claras y cortas.

## 1. Preparar

Si no existe `DocumentacionEstadoActual/`, copia la carpeta `plantilla` de esta skill con ese nombre, desde la raíz del proyecto. El comando sirve en bash y en PowerShell:

```
cp -r <carpeta de esta skill>/plantilla DocumentacionEstadoActual
```

No necesita Node ni instalar nada. Si no puedes ejecutar comandos, pide a la persona que copie la carpeta; no reescribas el diseño a mano. Si `DocumentacionEstadoActual/` ya existe, no la copies encima: mira su versión, como dice abajo.

**Actualizar las reglas, siempre, aunque el cambio sea pequeño:** compara la primera línea de su `REGLAS.md` (`<!-- Versión de las reglas: N -->`) con la de `plantilla/REGLAS.md`. Si no tiene versión o la suya es menor, copia encima los archivos de `plantilla`, **menos `indice.js`**; las fichas no se tocan. Dile a la persona que actualizaste las reglas.

**La documentación puede venir ya hecha por otro equipo,** en otra carpeta del área de trabajo o con otro nombre: es la que tiene `indice.js` y `diseno/`. Usa esa; no crees otra ni le cambies el nombre. Si no la encuentras y solo ves una capa, pregunta si el otro equipo ya tiene una. Revisa su versión igual que arriba.

**Mira qué código está abierto:** `pom.xml` o `build.gradle` es back; `package.json` con Angular, React o Vue es front; `pubspec.yaml` o proyecto Android/iOS es app. Documenta las capas que veas. Para las demás:

- **Solo front o app:** busca cada endpoint que llama en los `datos.js`. Si una ficha ya lo tiene, **acopla el front a esa ficha**, en el mismo flujo, sin cambiar los pasos del back. Si no, créala desde el front, con el back pendiente: [ejemplo con microfrontends](./ejemplos/mis-pedidos-front.js).
- **Solo back:** igual, con el front pendiente: [ejemplo](./ejemplos/cancelar-pedido.js).

En los dos casos lee `REGLAS-EXTRA.md`. No inventes lo que hace la capa que no ves.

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
2. Compara: orden de los pasos, condiciones, validaciones, tablas, procedimientos, módulos, servicios, y origen y formato de cada parámetro. Busca también lo que el código hace y la ficha no dice. **Cuenta las salidas de error** del endpoint, desde que lee la petición, y de su manejo de errores: cada una debe tener su paso, y cada código de `errores`, salir de uno.
3. Responde con una tabla: qué dice la ficha, qué dice el código y dónde. Lo que no pudiste comprobar, dilo aparte. Corrige solo cuando la persona lo apruebe.

**Ficha nueva, capa por completar o cambio grande** (flujos, condiciones, canales):

1. `DocumentacionEstadoActual/REGLAS.md`: formato y reglas. Es obligatorio. `REGLAS-EXTRA.md`, solo si falta una capa o la vas a completar.
2. Busca el nombre en `DocumentacionEstadoActual/indice.js` para saber si la ficha ya existe, y cuáles de los módulos que usa ya están documentados.
3. El `datos.js` de esa ficha, si existe. Nunca leas completas las demás.

No leas `diseno/`, `DISENO.md` ni los `.html`. Mira **un** ejemplo solo si el formato no te queda claro: [validaciones y tabla de decisión](./ejemplos/solicitud-credito.js), [front pendiente](./ejemplos/cancelar-pedido.js), [front completo y otros módulos](./ejemplos/devolver-pedido.js) o [ficha de un módulo](./ejemplos/modulo-pedidos.js).

## 3. Investigar y preguntar

Trabaja sobre la rama abierta (la de producción), sin cambiarla. Sigue el código desde la pantalla, incluido lo que hace sola al abrirse (`ngOnInit`), o desde el endpoint, hasta la base de datos. Revisa también las anotaciones, aspectos y filtros que lo rodean, y anota en qué pasos hay logs útiles para soporte.

**Empieza por la entrada y termina en los errores.** Lo primero que hace un endpoint es leer la petición: abre el código que lee y revisa el cuerpo y los parámetros (`@RequestBody`, `@Valid`, un helper propio) y enumera cada causa de rechazo. Abre también el que traduce errores a respuestas (`@ControllerAdvice`, una función común). Cada salida de error es un paso; anota si deja log. Ver "Cada salida del código tiene su paso" en `REGLAS.md`. **No supongas nada.** Si algo no está en el código, pregunta antes de escribir, con todas las preguntas juntas. Si la persona no lo sabe, déjalo como `pendiente` o en `preguntas`.

**Al llegar a otro módulo del proyecto (un `.jar` propio del `pom.xml`), entra y sigue el recorrido.** Busca quién más llama a ese método:

- **Solo esta funcionalidad:** explícalo aquí mismo.
- **Varias:** va una sola vez en la ficha del módulo, y aquí solo la flecha con su enlace. Si esa parte ya está documentada, enlázala sin volver a investigarla; si no, créala ahora, solo esa parte.

Haz lo mismo con los métodos del módulo donde empieza la funcionalidad: si otro módulo también llama a uno, esa parte va en la ficha del módulo y aquí solo el enlace. Ejemplo: [cancelar un pedido](./ejemplos/cancelar-pedido.js).

**Lo que se llama por REST, SOAP o cola es un servicio, no un módulo:** anota qué se le pide y qué contesta, y no entres.

**Cómo preguntar:** con la herramienta de preguntas del chat (`askQuestions`), con opciones para elegir. Si no la tienes, escribe las opciones numeradas y espera la respuesta.

**Último RQ o GP:** pregúntalo siempre, al crear una ficha y en cada actualización, por pequeña que sea. Una sola vez por conversación, junto con las demás preguntas: la respuesta vale también para las fichas de módulo que crees o cambies.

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
- **Parte compartida de un módulo:** un módulo tiene una sola ficha y cada parte compartida es un flujo de ella. Si el módulo ya está en `indice.js`, agrega el flujo ahí; nunca crees otra ficha suya. Busca el método en los demás `datos.js`: si otra ficha lo explica por dentro, cambia esos pasos por una flecha con `ver`, y agrega `ficha` a la pieza.
- **Si piden documentar un módulo:** documenta solo las partes que usan varias funcionalidades, no el módulo completo.
- **Actualizar:** cambia solo lo que cambió en el código.
- **Completar una capa:** acóplala a la ficha que ya existe, uniendo por endpoint, como dice `REGLAS-EXTRA.md`. No cambies los pasos de otra capa; si no coinciden, agrega una pregunta para ese equipo.

## 5. Revisar

Si leíste `REGLAS.md`, repasa "Antes de entregar". Luego dile a la persona:

- Qué `index.html` abrir con doble clic.
- Que mire **Revisión**, al final de la página, y te pegue lo que salga con el botón "Copiar la lista". Corrige esos errores y avisos.
- Qué fichas de módulo creaste o cambiaste, y por qué esa parte es compartida (quién más la llama).
- Qué quedó sin confirmar, pendiente o por preguntar.
