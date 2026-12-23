# Reglas para casos poco comunes

Léelo solo si vas a entregar o completar una capa, o si un diagrama queda muy grande. Lo demás está en `REGLAS.md`.

## Entrega por capas (back → front o app)

Una ficha puede empezar con una sola capa y completarse después. Ejemplo: `ejemplos/cancelar-pedido.js`, en la carpeta de la skill.

**Quien entrega (back):** documenta su parte y la conexión (`envia`, `ejemplo`, `errores`). Agrega una pieza para el front, aunque se llame "Front por definir" (con `pendiente: "front"`), y deja con `pendiente: "front"` los pasos entre el usuario y la pantalla. Si no sabe qué dispara el flujo, `inicia: "Por confirmar"`. Escribe en `preguntas` lo que necesita saber.

**Quien recibe (front o app) se acopla a lo que ya está; no crea otra ficha:**

1. **Une por endpoint.** Lista los que llama el front en esta funcionalidad y busca cada uno en `endpoint:` de todos los `datos.js`. Es el mismo si coinciden método y ruta, aunque la variable se llame distinto (`{id}`, `${pedidoId}`) o el front le ponga un prefijo (`/api`): comprueba de dónde sale ese prefijo.
2. **Según lo que encuentres:**

   | El endpoint | Qué haces |
   |---|---|
   | Ya es un flujo de la ficha | Agrega el front en ese mismo flujo: sus pasos van antes de la entrada al back y después de su respuesta |
   | Está en la ficha de otra funcionalidad | Flujo nuevo en esta ficha: el front completo y los pasos del back copiados de la otra, tal como están. No los cambies; si no coinciden con lo que ves, agrega una pregunta para el back |
   | No está en ninguna | Flujo nuevo en la ficha de esta funcionalidad, con el back pendiente (ver abajo) |
   | El back lo tiene y este front no lo llama | Déjalo y dilo al terminar: puede que lo use otro |

3. **Pieza del front:** si hay una "Front por definir", ponle el nombre real, quítale `pendiente` y **conserva su `id`**, para no romper los pasos. Si son varios microfrontends, agrega los demás y reparte los pasos.
4. Completa `pantallas`, `inicia` si está `Por confirmar`, los pasos con `pendiente: "front"` (quitando `pendiente`) y lo que cambie entre web y app. Lo que la pantalla hace al abrirse va como dice "Front por dentro".
5. Lleva cada respuesta de `preguntas` a su lugar y borra la pregunta.
6. **No cambies los pasos del back.** Compara lo que el front envía y espera con `envia`, `ejemplo` y `errores`. Si algo no coincide (un campo, un error que el front no maneja), agrega una pregunta con `para: "back"` o ponlo en `situacion.cuidado`.
7. Cambia `estado` y `estadoTexto` si ya no falta nada. Si quedaron dos fichas de la misma funcionalidad, una por equipo, propón unirlas en la del back. Borra la otra **solo si la persona lo aprueba**.

Al terminar, muestra una tabla: cada endpoint, en qué ficha y flujo quedó, y qué no coincidió.

Vale igual al revés: si el front ya dejó su ficha, el back se acopla a ella.

**Si el front empieza, porque todavía no hay ficha:** ejemplo `ejemplos/mis-pedidos-front.js`.

1. Documenta el front completo, desde que se abre la pantalla.
2. Agrega una sola pieza para el back, "Back por definir", con `pendiente: "back"` y sin `clase`. El paso que lo llama lleva el `endpoint` real y, en `codigo`, el método del front que hace la llamada.
3. Después de esa llamada pon `{ de: "back", a: "back", pendiente: "back" }` y luego la respuesta.
4. `envia` y `ejemplo` salen de los modelos del front; lo que no se vea ahí, no lo pongas. En `preguntas`, con `para: "back"`, escribe lo que el front no deja saber: errores, permisos, qué guarda.

La ficha está completa cuando no queda nada en "Por completar".

## Si el diagrama es muy grande

La página ya ayuda: con más de 20 pasos despliega solo el camino elegido, y las piezas quedan fijas al bajar. Si aun así cuesta leerlo, en este orden:

1. **Quita lo que sobra:** pasos internos que no cambian de pieza ni de resultado. Agrupa las revisiones en `validaciones` y las condiciones anidadas en `reglas`.
2. **Divide en flujos, dentro de la misma ficha.** Uno por endpoint o proceso automático. Si uno solo pasa de 30 pasos, 9 piezas o dos condiciones una dentro de otra, deja un flujo principal de unos 10 pasos y pasa cada parte compleja a su propio flujo, con un paso que lo abre: `{ en, flujo: "Cobrar con tarjeta", corto, simple }`. En `inicia` de ese flujo escribe `Desde "Pagar un pedido"`.

Nunca dividas en fichas por tamaño ni saques una parte a otra ficha: la funcionalidad se cuenta completa en la suya. Si `datos.js` pasa de 60 KB, revisa si en realidad son dos funcionalidades, como dice `REGLAS.md`.

Corta donde cambia el objetivo (validar, cobrar, entregar), no por cantidad. Cada parte debe entenderse sola.
