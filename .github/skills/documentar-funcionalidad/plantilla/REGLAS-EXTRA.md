# Reglas para casos poco comunes

Léelo solo si vas a entregar o completar una capa, o si un diagrama queda muy grande. Lo demás está en `REGLAS.md`.

## Entrega por capas (back → front o app)

Una ficha puede empezar con una sola capa y completarse después. Ejemplo: `ejemplos/cancelar-pedido.js`, en la carpeta de la skill.

**Quien entrega (back):** documenta su parte y la conexión (`envia`, `ejemplo`, `errores`). Agrega una pieza para el front, aunque se llame "Front por definir", y deja con `pendiente: "front"` los pasos entre el usuario y la pantalla. Escribe en `preguntas` lo que necesita saber.

**Quien recibe (front o app):**

1. Abre la ficha: "Por completar" muestra lo pendiente y las preguntas de cada equipo. (IA: busca `pendiente:` y `preguntas` en `datos.js`.)
2. Completa la pieza, `pantallas`, los pasos pendientes (quitando `pendiente`) y lo que cambie entre web y app.
3. Lleva cada respuesta a su lugar en la ficha y borra la pregunta.
4. **No cambies los pasos del back.** Si algo no coincide con el front, agrega una pregunta con `para: "back"`.

Vale igual al revés, si el front empieza. La ficha está completa cuando no queda nada en "Por completar".

## Si el diagrama es muy grande

La página ya ayuda: con más de 20 pasos despliega solo el camino elegido, y las piezas quedan fijas al bajar. Si aun así cuesta leerlo, en este orden:

1. **Quita lo que sobra:** pasos internos que no cambian de pieza ni de resultado. Agrupa las revisiones en `validaciones` y las condiciones anidadas en `reglas`.
2. **Saca lo que hacen otros módulos** a su ficha en `modulos/`, con `ver`.
3. **Divide en flujos.** Uno por endpoint o proceso automático. Si uno solo pasa de 30 pasos, 7 piezas o dos condiciones una dentro de otra, deja un flujo principal de unos 10 pasos y pasa cada parte compleja a su propio flujo, con un paso que lo abre: `{ en, flujo: "Cobrar con tarjeta", corto, simple }`. En `inicia` de ese flujo escribe `Desde "Pagar un pedido"`.
4. **Divide en fichas** si `datos.js` pasa de 30 KB.

Corta donde cambia el objetivo (validar, cobrar, entregar), no por cantidad. Cada parte debe entenderse sola.
