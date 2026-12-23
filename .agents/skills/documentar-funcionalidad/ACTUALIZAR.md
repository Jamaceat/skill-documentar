# Actualizar o comprobar una ficha

Lee antes `SKILL.md`. Elige un caso:

| Piden | Sigue |
|---|---|
| Actualizar "con los cambios de esta rama", de un commit o de un RQ | A, y luego B |
| Actualizar y dicen qué cambió | B |
| Actualizar y dan el PowerPoint de los RQ | Léelo como dice "Semilla" de [CREAR.md](./CREAR.md), pasos 1 a 5. Mira solo los RQ posteriores al que tiene la ficha y que no estén en rojo, búscalos en el código y sigue con B |
| Actualizar, sin decir qué cambió | A, si hay Git; si no hay cambios que mirar, C |
| Comprobar una ficha contra el código | C |

## A. Encontrar qué cambió, con Git

Mira solo las líneas que cambiaron, no las clases completas. No cambies de rama ni modifiques el repositorio: solo comandos de lectura, y todos como tareas de VS Code, con `--no-pager`: ver [TAREAS.md](./TAREAS.md).

1. **Elige qué comparar:**
   - **Esta rama:** contra la rama de la que salió. `git symbolic-ref --short refs/remotes/origin/HEAD` da la principal; si el equipo sale de otra (`develop`, `release`), usa esa. Si no queda claro, pregunta. Incluye lo que no tiene commit.
   - **Ya está en la principal:** pide el commit, o búscalo con `git log --oneline --grep="RQ-1250"` y confirma cuáles son. De cada uno, `git show --name-status` y luego `git show <commit> -- <archivos>`, con los mismos cuidados.
2. **Lista primero los archivos,** sin su contenido:

   ```
   git diff --name-status <base>...HEAD
   git status --short
   ```

   Descarta pruebas, estilos, archivos generados y `docs/`.
3. **Mira los cambios de los que quedan:** `git diff <base>...HEAD -- <archivos>` y, si no tienen commit, `git diff HEAD -- <archivos>`. Un archivo nuevo sin agregar (`??`) no sale ahí: léelo.
4. **De los archivos de propiedades (`.properties`, `.yml`, `.yaml`), solo los nombres, nunca los valores.** No abras su diff completo:
   - Mira en `--name-status` si cambió alguno. Si cambió, saca sus nombres antes y después, y compáralos. Dos tareas, con `<base>` y con `HEAD`:

   ```
   git grep -hoE "^[ \t]*(- )?[A-Za-z0-9_.-]+[ \t]*[=:]" <base> -- "*.properties" "*.yml" "*.yaml"
   ```
   - Un nombre que está en los dos pudo cambiar de valor: no importa, la ficha no lo guarda.
5. **Encuentra las fichas afectadas:** busca en `docs/funcionalidades/*/datos.js` cada clase, tabla, parámetro, endpoint o componente que cambió, también el **nombre anterior** de lo que se renombró o borró. Todo en una sola búsqueda.
6. **Lo que no salga en ninguna ficha:** busca quién llama a esa clase y busca a quien llama. Un filtro, un aspecto o el manejo de errores puede afectar a todas. Si aun así no está, puede ser una funcionalidad sin ficha: no la crees, dilo al terminar.
7. **Descarta lo que no cambia la ficha:** formato, nombres de variables, reordenar código, pruebas.

Si no hay ninguna ficha afectada, dilo y termina. Si las hay, sigue con B en cada una. Al terminar, muestra una tabla: qué cambió en el código, en qué ficha y qué cambiaste. Di también qué cambios no necesitaron nada y por qué.

La ficha queda como está el código de la rama. Si todavía no está en producción, díselo a la persona.

## B. Cambiar la ficha

**Cambio pequeño** (un texto, parámetro, tabla, error o paso). No leas `REGLAS.md` ni la ficha completa:

1. Busca la clase, tabla, parámetro, servicio, procedimiento o endpoint en `docs/funcionalidades/*/datos.js`, si no lo hiciste en A. Así encuentras **todas** las fichas que lo cuentan y la línea en cada una: el cambio va en todas.
2. Lee solo ese fragmento y comprueba el cambio en el código.
3. Edita ese fragmento copiando la forma de los pasos vecinos. `corto`: máximo 20 letras; `devuelve`: máximo 22. Lo no comprobado lleva `[?]`. Nunca contraseñas, IP ni datos reales. De los archivos de propiedades anota el nombre de la propiedad, nunca su valor: depende del perfil. Lo que llega por un datasource es una base, no un servicio.
4. Si cambias el nombre o `id` de una pieza, tabla, parámetro, flujo o pantalla, búscalo y cámbialo en todo el archivo. Si agregas una tabla o un parámetro, descríbelo también en `tablas` o `parametros`; una tabla nueva se clasifica como dice "Tablas paramétricas" de [CREAR.md](./CREAR.md). Si cambias el valor de un parámetro, comprueba que cumpla su `formato`.
5. Cambia el último RQ o GP en `ficha`, como dice `SKILL.md`.
6. Actualiza `"Última revisión"` solo si comprobaste toda la ficha.

**Cambio grande:** el cambio altera el orden de los pasos, una condición, a dónde va o qué resultado da, agrega un flujo o un canal, o tienes dudas. Entonces:

1. Lee `docs/REGLAS.md` y el `datos.js` completo de esa ficha. `REGLAS-EXTRA.md`, solo si vas a completar una capa.
2. Investiga la parte que cambió como dice "Investigar" de [CREAR.md](./CREAR.md).
3. Cambia solo esa parte, en esta ficha y en las demás que la cuentan. No reescribas lo demás.

## C. Comprobar una ficha

Mejor en una conversación nueva. No leas `REGLAS.md` completo ni cambies nada todavía:

1. Lee su `datos.js` y abre cada clase citada en `codigo`.
2. Busca el datasource que usa cada pieza `base` y `externo` de la ficha, no los de todo el proyecto: lo que llega por un datasource es una base, aunque la ficha diga servicio. Lee solo "Bases de datos" de `REGLAS.md`.
3. Compara: orden de los pasos, condiciones, validaciones, tablas, procedimientos, módulos, servicios, y origen y formato de cada parámetro. Busca también lo que el código hace y la ficha no dice. **Cuenta las salidas de error** del endpoint, desde que lee la petición, y de su manejo de errores: cada una debe tener su paso, y cada código de `errores`, salir de uno.
4. Responde con una tabla: qué dice la ficha, qué dice el código y dónde. Lo que no pudiste comprobar, dilo aparte. Corrige solo cuando la persona lo apruebe, siguiendo B.
