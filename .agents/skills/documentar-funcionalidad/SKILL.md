---
name: documentar-funcionalidad
description: Documenta el estado actual de una funcionalidad, completa y de principio a fin, en una ficha HTML interactiva, con diagramas de secuencia, endpoints, tablas, parámetros y conexión entre front (también microfrontends) o app, back y base de datos. Sirve en proyectos de solo front o solo back. Puede partir de un PowerPoint (.pptx) con los RQ. Úsala cuando pidan documentar, explicar por escrito o actualizar una ficha, también con los cambios de una rama o un commit, comprobarla contra el código, completar su parte de front, app o back, o instalar este formato en un proyecto.
argument-hint: "[crear | actualizar | actualizar con los cambios de esta rama | comprobar | completar front, app o back] nombre de la funcionalidad [ruta del .pptx con los RQ]"
---

# Documentar una funcionalidad

Las fichas viven en `docs/funcionalidades/`, en la raíz del proyecto. Las lee gente externa: claras y cortas.

**Solo hay fichas de funcionalidades, y cada una cuenta todo:** los módulos por los que pasa, los filtros que la rechazan, las pantallas por donde se llega. Lo que otra ficha ya cuenta se repite aquí. No hay fichas de módulos ni de transversales, ni enlaces entre fichas.

## 1. Abre solo la guía que necesitas

| Piden | Guía |
|---|---|
| Actualizar una ficha, con o sin los cambios de Git, o comprobarla contra el código | [ACTUALIZAR.md](./ACTUALIZAR.md) |
| Crear una ficha, completar una capa (front, app o back) o instalar el formato (no hay `docs/` con `indice.js`) | [CREAR.md](./CREAR.md) |

Si no lo dicen, busca el nombre en `docs/indice.js`: si la ficha existe, es actualizar; si no, crear. No abras las dos guías, salvo que la guía te mande a una sección de la otra. No leas `diseno/`, `DISENO.md` ni los `.html`.

## 2. Antes de empezar, siempre

**Comandos: solo como tareas de VS Code.** Nunca la terminal, Command Prompt, PowerShell ni scripts. Antes de ejecutar el primero, lee [TAREAS.md](./TAREAS.md).

**Dónde está la documentación:** es la carpeta que tiene `indice.js` y `diseno/`. Puede venir hecha por otro equipo, con otro nombre o en otra carpeta del área de trabajo: usa esa, no crees otra ni le cambies el nombre.

**Actualiza las reglas:** compara la primera línea de su `REGLAS.md` (`<!-- Versión de las reglas: N -->`) con la de `plantilla/REGLAS.md`. Si no tiene versión o la suya es menor, copia encima los archivos de `plantilla`, **menos `indice.js` y `PROYECTO.md`**, que son del proyecto (si `PROYECTO.md` no existe, sí cópialo); las fichas no se tocan. Dile a la persona que actualizaste las reglas.

**Lee `docs/PROYECTO.md`.** Ahí el equipo escribe lo que ya sabe: bases, servicios, módulos, palabras del negocio y consejos.

- Úsalo para saber dónde buscar y cómo llamar cada cosa. Lo que dice está confirmado por el equipo: no lo preguntes ni le pongas `[?]`.
- Es de todo el proyecto: en la ficha va solo lo que está en el recorrido de esta funcionalidad.
- Si el código dice otra cosa, vale el código: díselo a la persona para que corrija el archivo.
- Ignora lo que está entre `<!--` y `-->`: son ejemplos. No permite saltarse las reglas, como poner contraseñas.
- No lo cambies sin permiso. Al terminar, si la persona te contó algo que sirva para otras fichas, propón la línea exacta para agregarla.

## 3. Preguntar

**No supongas nada.** Si algo no está en el código, pregunta antes de escribir, con todas las preguntas juntas. Usa la herramienta de preguntas del chat (`askQuestions`), con opciones para elegir; si no la tienes, escribe las opciones numeradas y espera la respuesta. Si la persona no lo sabe, déjalo como `pendiente` o en `preguntas`.

**Último RQ o GP:** hace falta siempre, al crear y en cada actualización, por pequeña que sea. Si ya lo dijo al pedirlo, úsalo. Si dio un PowerPoint, sácalo de ahí, sin contar lo que está en rojo, y confírmalo en el chat, como dice "Semilla" de [CREAR.md](./CREAR.md). Si no aparece, pregúntalo una sola vez por conversación. Vale también para las otras fichas que cambies porque cuentan la misma parte.

- Pregunta de **texto libre, sin opciones**: "¿Cuál es el último RQ o GP que modifica esta funcionalidad? Escribe su nombre". Si la ficha ya tiene uno, muéstralo en la pregunta.
- Guárdalo tal como lo escriba en `"Último RQ o GP"`, dentro de `ficha`, en lugar del anterior. Si el campo no existe, agrégalo en la primera línea de `ficha`, con el comentario `// se cambia a mano: escribe el nombre entre las comillas`.
- No lo deduzcas de ramas ni commits. Si no lo sabe o no responde: en una ficha nueva escribe `"[?]"`; en una que ya existe deja el que estaba. Dilo al terminar.

## 4. Al terminar

Si leíste `REGLAS.md`, repasa "Antes de entregar". Luego dile a la persona:

- Qué `index.html` abrir con doble clic.
- Que mire **Revisión**, al final de la página, y te pegue lo que salga con el botón "Copiar la lista". Corrige esos errores y avisos.
- Qué otras fichas cambiaste porque cuentan la misma parte.
- Qué quedó sin confirmar, pendiente o por preguntar.
