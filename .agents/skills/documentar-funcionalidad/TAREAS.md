# Ejecutar comandos: solo con tareas de VS Code

**Nunca uses la terminal, Command Prompt, PowerShell ni bash, ni escribas scripts** (`.ps1`, `.bat`, `.sh`, `.java`, `.py`). Todo comando va como tarea de VS Code de tipo `process`, que ejecuta el programa directamente. Para buscar y leer archivos del proyecto usa tus herramientas, no una tarea.

1. Agrega la tarea a `.vscode/tasks.json`, sin tocar las que ya estén. Si el archivo no existe, créalo. Su `label` empieza por `docs: `.
2. Ejecútala con tu herramienta de tareas y lee su salida. Si no tienes esa herramienta, pide a la persona que la ejecute (**Terminal > Run Task**) y te pegue la salida.
3. Al terminar, borra las tareas `docs: ` que agregaste. Si creaste el archivo y queda vacío, dilo.

```json
{
  "version": "2.0.0",
  "tasks": [
    { "label": "docs: cambios", "type": "process", "command": "git",
      "args": ["--no-pager", "diff", "--name-status", "origin/main...HEAD"],
      "options": { "cwd": "${workspaceFolder}" }, "problemMatcher": [] }
  ]
}
```

- Cada argumento va aparte en `args`. No hay `|`, `>`, `&&` ni comodines de la terminal: una tarea, un programa.
- `git` siempre con `--no-pager`, o la tarea se queda esperando.
- Solo estos programas: `git` para leer y `tar.exe`, que ya viene con Windows. Si hace falta otro, pregunta antes.
- Si la empresa no permite alguna tarea, no busques otra forma de ejecutarla: díselo a la persona.

## Copiar la plantilla

Sirve igual para instalar y para actualizar las reglas. `command`: `${env:SystemRoot}\\System32\\tar.exe`, en dos tareas:

1. **Si no hay `docs/`,** crea antes `docs/indice.js` con tu herramienta de archivos, con el mismo contenido que el de `plantilla`. Así existe la carpeta.
2. **Empaquetar:** `"args": ["-cf", "${env:TEMP}\\plantilla-docs.tar", "--exclude", "indice.js", "-C", "<carpeta de la skill>\\plantilla", "."]`. Si `docs/PROYECTO.md` ya existe, agrega `"--exclude", "PROYECTO.md"` antes de `"-C"`.
3. **Copiar a `docs/`:** `"args": ["-xf", "${env:TEMP}\\plantilla-docs.tar", "-C", "${workspaceFolder}\\docs"]`. Si `docs/` tenía otros documentos del proyecto, usa `-xkf`: no reemplaza lo que ya existe.

En Mac o Linux sirve igual con `tar`.

## Leer un PowerPoint

Un `.pptx` es un zip con textos adentro. Son tres tareas:

1. **Sacar los textos** a la carpeta temporal, sin las imágenes. Usa la ruta completa de `tar.exe`: el de Git no abre zip.

   ```json
   "command": "${env:SystemRoot}\\System32\\tar.exe",
   "args": ["-xf", "C:\\ruta\\archivo.pptx", "-C", "${env:TEMP}", "ppt/*.xml", "ppt/*.rels"]
   ```
2. **El orden real** de las diapositivas, que no siempre es el número del archivo:

   ```json
   "command": "git",
   "args": ["--no-pager", "-C", "${env:TEMP}", "grep", "--no-index", "--heading", "-oE",
     "<p:sldId [^>]*>|<Relationship [^>]*(slides/|notesSlides/|diagrams/data)[^>]*>",
     "--", "ppt/presentation.xml", "ppt/_rels", "ppt/slides/_rels"]
   ```

   Los `<p:sldId>` están en orden; su `r:id` dice qué `slideN.xml` es. Los `.rels` de cada diapositiva dicen cuáles son sus notas y su SmartArt.
3. **El texto y su color:**

   ```json
   "command": "git",
   "args": ["--no-pager", "-C", "${env:TEMP}", "grep", "--no-index", "--heading", "-oE",
     "<a:t( [^>]*)?>[^<]*|</a:p>|</a:tc>|</a:tr>|<p:pic|show=\"0\"|(<a:(rPr|tcPr|highlight)( [^>]*)?>|</a:ln[A-Za-z]*>|<a:ln[^>]*/>)(<a:solidFill>)?<a:(srgbClr|schemeClr|prstClr) val=\"[^\"]*\"",
     "--", "ppt/slides", "ppt/notesSlides", "ppt/diagrams"]
   ```

   Une los `<a:t>` seguidos hasta cada `</a:p>`: es una línea, y un RQ puede venir partido. `</a:tc>` cierra una celda y `</a:tr>`, una fila: cuenta las celdas para saber la columna. `<p:pic` es una imagen, que no se puede leer. `show="0"` es una diapositiva oculta.

**Qué está en rojo:** los colores salen como `val="FF0000"`.

- **De la letra** (`<a:rPr`) o del resaltado (`<a:highlight>`): sale justo antes de su `<a:t>` y vale solo para ese. Un `<a:t>` sin color justo antes no está en rojo, aunque el anterior sí.
- **Del fondo de una celda** (`<a:tcPr`, o un color después de `</a:lnB>` o parecido): sale después del texto de la celda, antes de su `</a:tc>`, y vale para toda la celda.
- Es rojo si el primer par es alto y los otros dos, bajos: `FF0000`, `C00000`, `EE1C25`. Naranja, rosado y vino no cuentan; si dudas, pregunta.
- Si sale `accent1` a `accent6`, el color está en el tema. Búscalo con otra tarea de `git grep` igual, con `"<a:accent[1-6]><a:srgbClr val=\"[^\"]*\""` en `ppt/theme`.

**Ignora los archivos que no salgan en el orden:** pueden ser de otra presentación leída antes. Si git avisa que falta `notesSlides` o `diagrams`, es que no hay. Al terminar, pide a la persona que borre la carpeta `ppt` de su carpeta temporal (`%TEMP%`): Windows no la borra al reiniciar.

Si no abre, está protegido con clave o es un `.ppt`: pide una copia `.pptx` sin clave. En Mac o Linux, usa `unzip` en lugar de `tar.exe` y otra carpeta temporal.
