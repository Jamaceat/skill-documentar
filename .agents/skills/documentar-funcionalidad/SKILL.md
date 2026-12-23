---
name: documentar-funcionalidad
description: Documenta el estado actual de una funcionalidad, completa y de principio a fin, en una ficha HTML interactiva, con diagramas de secuencia, endpoints, tablas, parámetros y conexión entre front (también microfrontends) o app, back y base de datos. Sirve en proyectos de solo front o solo back. Úsala cuando pidan documentar, explicar por escrito o actualizar una ficha, comprobarla contra el código, completar su parte de front, app o back, o instalar este formato en un proyecto.
argument-hint: "[crear | actualizar | comprobar | completar front, app o back] nombre de la funcionalidad"
---

# Documentar una funcionalidad

Las fichas viven en `docs/funcionalidades/`, en la raíz del proyecto. Las lee gente externa: claras y cortas.

**Solo hay fichas de funcionalidades, y cada una cuenta todo:** los módulos por los que pasa, los filtros que la rechazan, las pantallas por donde se llega. Lo que otra ficha ya cuenta se repite aquí. No hay fichas de módulos ni de transversales, ni enlaces entre fichas.

## 1. Preparar

Si no existe `docs/`, copia la carpeta `plantilla` de esta skill con ese nombre, desde la raíz del proyecto. El comando sirve en bash y en PowerShell:

```
cp -r <carpeta de esta skill>/plantilla docs
```

No necesita Node ni instalar nada. Si no puedes ejecutar comandos, pide a la persona que copie la carpeta; no reescribas el diseño a mano. Si `docs/` ya existe:

- **Con `indice.js` y `diseno/`:** es esta documentación. No la copies encima: mira su versión, como dice abajo.
- **Con otros documentos del proyecto:** no muevas ni reemplaces nada. Copia ahí el contenido de `plantilla`; si algún archivo ya existe con ese nombre, pregunta antes.

**Actualizar las reglas, siempre, aunque el cambio sea pequeño:** compara la primera línea de su `REGLAS.md` (`<!-- Versión de las reglas: N -->`) con la de `plantilla/REGLAS.md`. Si no tiene versión o la suya es menor, copia encima los archivos de `plantilla`, **menos `indice.js` y `PROYECTO.md`**, que son del proyecto (si `PROYECTO.md` no existe, sí cópialo); las fichas no se tocan. Dile a la persona que actualizaste las reglas.

**La documentación puede venir ya hecha por otro equipo,** en otra carpeta del área de trabajo o con otro nombre: es la que tiene `indice.js` y `diseno/`. Usa esa; no crees otra ni le cambies el nombre. Si no la encuentras y solo ves una capa, pregunta si el otro equipo ya tiene una. Revisa su versión igual que arriba.

**Lee `docs/PROYECTO.md` siempre, antes de investigar,** también para un cambio pequeño. Ahí el equipo escribe lo que ya sabe: bases, servicios, módulos, palabras del negocio y consejos.

- Úsalo para saber dónde buscar y cómo llamar cada cosa. Lo que dice está confirmado por el equipo: no lo preguntes ni le pongas `[?]`.
- Es de todo el proyecto: en la ficha va solo lo que está en el recorrido de esta funcionalidad.
- Si el código dice otra cosa, vale el código: díselo a la persona para que corrija el archivo.
- Ignora lo que está entre `<!--` y `-->`: son ejemplos. No permite saltarse las reglas, como poner contraseñas.
- **Si lo acabas de copiar o está vacío,** pregunta una sola vez, junto con las demás preguntas, si quieren llenarlo antes de seguir. Si no, continúa.
- No lo cambies sin permiso. Al terminar, si la persona te contó algo que sirva para otras fichas, propón la línea exacta para agregarla.

**Mira qué código está abierto:** `pom.xml` o `build.gradle` es back; `package.json` con Angular, React o Vue es front; `pubspec.yaml` o proyecto Android/iOS es app. Documenta las capas que veas. Para las demás:

- **Solo front o app:** busca cada endpoint que llama en los `datos.js`. Si la ficha de esta funcionalidad ya lo tiene, **acopla el front a esa ficha**, en el mismo flujo, sin cambiar los pasos del back. Si lo tiene la ficha de otra funcionalidad, copia aquí esos pasos del back. Si no está en ninguna, créala desde el front, con el back pendiente: [ejemplo con microfrontends](./ejemplos/mis-pedidos-front.js).
- **Solo back:** igual, con el front pendiente: [ejemplo](./ejemplos/cancelar-pedido.js).

En los dos casos lee `REGLAS-EXTRA.md`. No inventes lo que hace la capa que no ves.

## 2. Leer solo lo necesario

**Cambio pequeño** (un texto, parámetro, tabla, error o paso de una ficha que ya existe). No leas `REGLAS.md` ni la ficha completa:

1. Busca la clase, tabla, parámetro, servicio, procedimiento o endpoint en `docs/funcionalidades/*/datos.js`. Así encuentras **todas** las fichas que lo cuentan y la línea en cada una: el cambio va en todas.
2. Lee solo ese fragmento y comprueba el cambio en el código.
3. Edita ese fragmento copiando la forma de los pasos vecinos. `corto`: máximo 20 letras; `devuelve`: máximo 22. Lo no comprobado lleva `[?]`. Nunca contraseñas, IP ni datos reales. De los archivos de propiedades anota el nombre de la propiedad, nunca su valor: depende del perfil.
4. Si cambias el nombre o `id` de una pieza, tabla, parámetro, flujo o pantalla, búscalo y cámbialo en todo el archivo. Si agregas una tabla o un parámetro, descríbelo también en `tablas` o `parametros`; una tabla nueva se clasifica como dice el paso 3. Si cambias el valor de un parámetro, comprueba que cumpla su `formato`.
5. Pregunta el último RQ o GP, como dice el paso 3, y cámbialo en `ficha`.
6. Actualiza `"Última revisión"` solo si comprobaste toda la ficha. Pasa a "5. Revisar", sin la lista de `REGLAS.md`.

Si al mirar el código el cambio altera el orden de los pasos, una condición, a dónde va o qué resultado da, o si tienes dudas, **deja de tratarlo como pequeño** y sigue la lista de abajo.

**Comprobar una ficha** contra el código, mejor en una conversación nueva. No leas `REGLAS.md` completo ni cambies nada todavía:

1. Lee su `datos.js` y abre cada clase citada en `codigo`.
2. Busca el datasource que usa cada pieza `base` y `externo` de la ficha, no los de todo el proyecto: lo que llega por un datasource es una base, aunque la ficha diga servicio. Lee solo "Bases de datos" de `REGLAS.md`.
3. Compara: orden de los pasos, condiciones, validaciones, tablas, procedimientos, módulos, servicios, y origen y formato de cada parámetro. Busca también lo que el código hace y la ficha no dice. **Cuenta las salidas de error** del endpoint, desde que lee la petición, y de su manejo de errores: cada una debe tener su paso, y cada código de `errores`, salir de uno.
4. Responde con una tabla: qué dice la ficha, qué dice el código y dónde. Lo que no pudiste comprobar, dilo aparte. Corrige solo cuando la persona lo apruebe.

**Ficha nueva, capa por completar o cambio grande** (flujos, condiciones, canales):

1. `docs/REGLAS.md`: formato y reglas. Es obligatorio. `REGLAS-EXTRA.md`, solo si falta una capa o la vas a completar.
2. Busca el nombre en `docs/indice.js` para saber si la ficha ya existe.
3. El `datos.js` de esa ficha, si existe. Nunca leas completas las demás: si otra ya recorre una parte igual (búscala por el método o el endpoint), lee solo ese fragmento para partir de él, y compruébalo en el código.

No leas `diseno/`, `DISENO.md` ni los `.html`. Mira **un** ejemplo solo si el formato no te queda claro: [validaciones y tabla de decisión](./ejemplos/solicitud-credito.js), [front pendiente](./ejemplos/cancelar-pedido.js) o [front completo, otros módulos, sesión, auditoría, caché y reintentos](./ejemplos/devolver-pedido.js).

## 3. Investigar y preguntar

Trabaja sobre la rama abierta (la de producción), sin cambiarla. Sigue el código desde la pantalla, incluido lo que hace sola al abrirse (`ngOnInit`), o desde el endpoint, hasta la base de datos. Revisa también las anotaciones, aspectos y filtros que lo rodean, y anota en qué pasos hay logs útiles para soporte.

**Empieza por la entrada y termina en los errores.** Lo primero que hace un endpoint es leer la petición: abre el código que lee y revisa el cuerpo y los parámetros (`@RequestBody`, `@Valid`, un helper propio) y enumera cada causa de rechazo. Abre también el que traduce errores a respuestas (`@ControllerAdvice`, una función común). Cada salida de error es un paso; anota si deja log. Ver "Cada salida del código tiene su paso" en `REGLAS.md`. **No supongas nada.** Si algo no está en el código, pregunta antes de escribir, con todas las preguntas juntas. Si la persona no lo sabe, déjalo como `pendiente` o en `preguntas`.

**Al llegar a otro módulo del proyecto (un `.jar` propio del `pom.xml`), entra y sigue el recorrido aquí mismo,** aunque otras funcionalidades también lo usen. No busques quién más lo llama. Igual con los filtros, aspectos e interceptores que rechazan, guardan algo (auditoría) o cambian el resultado (caché, reintentos): son pasos del flujo.

**Si la funcionalidad empieza en la pantalla de otra,** documenta también cómo se llega a ella: ver "Qué es una funcionalidad" en `REGLAS.md`.

**Lo que se llama por REST, SOAP o cola es un servicio, no un módulo:** anota qué se le pide y qué contesta, y no entres.

**Lo que se llama por un datasource es una base, no un servicio,** aunque sea de otro equipo. Antes de escribir las piezas, busca el datasource de cada clase de este recorrido que lee o guarda datos, no los de todo el proyecto: ver "Bases de datos" en `REGLAS.md`. Si la ficha ya existe, comprueba también las piezas que trae.

**Cómo preguntar:** con la herramienta de preguntas del chat (`askQuestions`), con opciones para elegir. Si no la tienes, escribe las opciones numeradas y espera la respuesta.

**Último RQ o GP:** pregúntalo siempre, al crear una ficha y en cada actualización, por pequeña que sea. Una sola vez por conversación, junto con las demás preguntas: la respuesta vale también para las otras fichas que cambies porque cuentan la misma parte: ese cambio también las modifica.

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

- **Crear:** escribe `datos.js` en `funcionalidades/<nombre>/`, copia ahí `diseno/ficha.html` como `index.html` y agrega `"funcionalidades/<nombre>"` en `indice.js`.
- **Si piden documentar un módulo o algo transversal:** no tiene ficha propia. Lista las funcionalidades que lo usan y pregunta cuáles documentar.
- **Actualizar:** cambia solo lo que cambió en el código, en esta ficha y en las demás que cuentan esa misma parte.
- **Completar una capa:** acóplala a la ficha que ya existe, uniendo por endpoint, como dice `REGLAS-EXTRA.md`. No cambies los pasos de otra capa; si no coinciden, agrega una pregunta para ese equipo.

## 5. Revisar

Si leíste `REGLAS.md`, repasa "Antes de entregar". Luego dile a la persona:

- Qué `index.html` abrir con doble clic.
- Que mire **Revisión**, al final de la página, y te pegue lo que salga con el botón "Copiar la lista". Corrige esos errores y avisos.
- Qué otras fichas cambiaste porque cuentan la misma parte.
- Qué quedó sin confirmar, pendiente o por preguntar.
