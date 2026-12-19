# Reglas para documentar el estado actual

Cada ficha es una página interactiva. La lee gente externa al proyecto: debe entenderse sin conocer el código.

## Dónde va cada cosa

| Carpeta | Qué es | Cómo se reconoce |
|---|---|---|
| `funcionalidades/` | Lo que se hace con la aplicación | La inicia un usuario, otro sistema o una tarea programada |
| `modulos/` | Módulo o microservicio que se reutiliza | Otro código lo llama directamente |
| `transversales/` | Lo que actúa solo, alrededor de las demás | Nadie lo llama: filtros, aspectos, interceptores |

Las tres usan el mismo formato: una carpeta por ficha, en minúsculas y con guiones, con `datos.js` (lo único que se edita) e `index.html` (copia de `diseno/ficha.html`, sin cambios). Cada ficha se anota en `indice.js` con su carpeta: `"modulos/pedidos"`.

- No leas `diseno/` ni los `.html`. Para actualizar, cambia solo el dato afectado; no reescribas la ficha.
- En `datos.js` usa `var FICHA`, no `const`. Omite las listas que no apliquen.
- ¿No existe `diseno/`? Lee `DISENO.md` una vez para instalarla.
- Lee `REGLAS-EXTRA.md` solo si vas a completar la capa de otro equipo o si el diagrama queda muy grande.

## Antes de entregar

La IA no ve la **Revisión** que sale al final de la página. Comprueba en `datos.js`:

- Cada `de`, `a`, `en`, `canales` y `solo` usa el `id` de una pieza que existe (o `"canal"`).
- Cada paso tiene `corto` y `simple`; cada condición, `decision`, `simple` y al menos dos caminos, todos con `si` y `pasos`.
- Cada lectura de base, procedimiento o llamada a un servicio externo tiene `devuelve`.
- Cada `servicio`, `tabla` y parámetro de los pasos está descrito en su lista, con el mismo nombre.
- Cada parámetro dice de dónde sale y su `formato`. Cada paso que lee una tabla paramétrica lleva `parametros`.
- Cada pieza `back` tiene `clase`. Si tiene `ficha`, los pasos que la llaman tienen `ver`.
- Cada flujo HTTP tiene `envia`, `ejemplo` y `errores`, o una pregunta.
- Comillas, comas y llaves bien cerradas.

## Contenido

- **No inventes.** Lo que no se comprobó en el código lleva `[?]` al final del texto y se muestra como "sin confirmar".
- **Nunca** contraseñas, IP, cadenas de conexión ni datos reales de clientes.
- `simple`, `para`, `falla` y `fin` van en lenguaje cotidiano, sin nombres de clases ni siglas. Una o dos frases.
- `corto` es el texto de la flecha: 2 o 3 palabras, máximo 20 letras.
- **Toda pregunta muestra su respuesta:** `devuelve` dice qué contesta la base o el servicio, en máximo 22 letras. Al escribir en una base se dibuja "Guardado" solo. No crees un paso aparte para esa respuesta.
- `codigo` es solo `Clase.metodo()`. No pegues código.
- Documenta solo las condiciones que cambian **a dónde va** o **qué resultado da**.
- Del JSON de respuesta pon un ejemplo corto y explica solo los campos que confunden. El detalle completo va en `contrato`.
- No escribas lo que se calcula solo: resúmenes, quién usa cada tabla o módulo, dónde influye cada parámetro y numeración. No menciones números de paso.
- Actualiza `"Última revisión"` cada vez que compruebes la ficha contra el código.
- `"Último RQ o GP"`: el último requerimiento que la modificó, tal como lo escriba la persona. Pregúntalo al crear y en cada actualización; reemplaza el anterior. Si no lo sabe, `"[?]"`. No lo deduzcas de ramas ni commits. Va en la primera línea de `ficha`, con su comentario, para que cualquiera lo cambie a mano.

## Capas: front o app, back y base de datos

- Revisa siempre las tres. Si una no participa, déjala fuera.
- **Front o app:** cada pantalla va en `pantallas`, con su ruta y componente. El `codigo` del paso entre el usuario y la pantalla es igual al de esa pantalla.
- **Back:** cada paso que pasa por él lleva `codigo`.
- **Base de datos:** cada paso que llega a una base lleva `tabla` y `uso`, o `procedimiento`.
- **Portal web y app:** si el flujo existe en ambos, escríbelo una sola vez con `canales: ["web", "app"]` y marca solo lo que cambia. Si casi todo cambia, haz dos flujos.

## Módulos y microservicios

Cada módulo o microservicio que participa es una pieza propia de tipo `back`, con `clase` y `para` (qué hace aquí). **En un monolito con varios módulos, nunca pongas la aplicación entera como un solo "Back":** una pieza por módulo, con su nombre real (el del `pom.xml` o `build.gradle`), aunque compartan repositorio y base.

| Al pasar a otro | `clase` | Se reconoce por | En el paso |
|---|---|---|---|
| Módulo de la misma aplicación | `modulo` | Otro módulo de Maven o Gradle, o paquete principal | `codigo` y `devuelve` |
| Microservicio, espera respuesta | `microservicio` | `@FeignClient`, `RestTemplate`, `WebClient` | `servicio`, `devuelve` y `falla` |
| Microservicio, por mensaje | `microservicio` | `KafkaTemplate`, `RabbitTemplate`, `JmsTemplate`; lo reciben `@KafkaListener`, `@RabbitListener`, `@JmsListener` | `cola: "nombre"` y `falla`, sin `devuelve` |

**Cada ficha explica solo su parte.** El módulo principal se explica en la ficha de la funcionalidad. A los otros se les hace una sola flecha, sin contar qué hacen por dentro:

- **Ya tiene ficha en `modulos/`:** pon `ficha: "modulos/pedidos"` en la pieza y `ver: "Nombre exacto del flujo"` en el paso. Para hallar el nombre, busca `nombre:` en ese `datos.js`; no lo leas completo.
- **No tiene ficha, o le falta ese flujo:** deja la flecha sin `ficha` ni `ver`. No lo investigues por tu cuenta: al terminar, di qué módulos quedaron sin documentar.

**Ficha de un módulo:** cada flujo es algo que ofrece a los demás, con `inicia: "Clase.metodo()"`, el endpoint o `"Mensaje en la cola nombre"`. Documenta solo lo que alguien usa. Quien lo llama es una pieza genérica: `{ id: "otro", nombre: "Quien lo llama", tipo: "persona" }`. No escribas quién lo usa ni si es interno: se calcula.

- No cuentan las utilidades ni las librerías (Spring, Lombok): solo módulos propios que deciden, guardan o llaman a otros.
- `falla` es clave al salir a un microservicio: lo ya guardado no se deshace solo. Di qué queda a medias.
- Si el código del otro no está en el espacio de trabajo, no supongas qué hace: deja una pregunta.

## Qué forma usar para cada condición

| En el código | Forma |
|---|---|
| Solo revisa y, si falla, termina con un error (`&&`, `if (...) throw`, `@Valid`, validadores) | `validaciones`: un solo paso con todas las seguidas, en el orden del código |
| Varios datos juntos deciden un resultado (`if` anidados, matriz, motor de reglas) | `caminos` con `reglas`: tabla de decisión, un camino por resultado |
| Cambia a dónde va: otra base, servicio o proceso | `caminos` |

- `validaciones`: la primera que falla termina el flujo. `si` dice cuándo falla y `responde`, qué recibe el usuario. Si una falla y el flujo sigue, es un camino. Si entre dos hay una consulta, haz dos grupos con la consulta en medio.
- `reglas`: una fila por combinación, en el orden en que el código las evalúa. El último valor es el resultado, igual al `si` de un camino. Si un dato no importa, escribe "Cualquiera". No inventes combinaciones que el código no contempla.

## Parámetros

Suelen ser texto libre en la base: nada avisa si se escriben mal. La ficha debe bastar para cambiarlos sin dañar nada.

- **Dónde buscarlos:** no siempre se ven siguiendo el flujo. Busca `@Value`, `@ConfigurationProperties`, clases como `ParametroService` y constantes con nombres de parámetros.
- **Tabla paramétrica:** guarda valores que se cambian para modificar cómo funciona el sistema (topes, tiempos, interruptores). No lo es si guarda datos de un cliente u operación. **Lo decide la persona:** cada tabla va una sola vez en `TABLAS` de `indice.js`, como `"BASE.TABLA"`, en `parametricas` u `otras`.
- **De dónde sale:** `base` y `tabla`, u `origen` si es un archivo. Puede haber varias tablas de parámetros: compruébalo, no supongas la de siempre. Si el nombre no basta para hallar la fila, agrega `filtro`.
- **Mismo nombre en dos tablas:** `TABLA.NOMBRE`, aquí y en los pasos.
- **`formato`:** cómo hay que escribirlo, en palabras. Sale de cómo lo lee el código, no del valor actual: `split(",")` es lista separada por comas (¿admite espacios?); `parseInt`, solo enteros; `equals("S")`, exactamente `S`; una fecha, su patrón exacto. Sin restricciones: "Texto libre". Si no queda claro, `[?]` y pregunta.
- **`siEstaMal`:** qué pasa con un valor mal escrito. Es más importante si falla en silencio: con `equals("S")`, una `s` solo apaga la función.
- **`cuando`:** si se lee al arrancar, cambiarlo exige reiniciar.
- Si el valor es secreto, escribe `valor: "(secreto)"`.

## Perfiles: la propiedad, no su valor

El código se documenta **tal como está en la rama abierta, que es la de producción**. No cambies de rama. Si el código mismo cambia según el perfil (`@Profile`), documenta lo que corre en producción.

Lo que sale de un archivo de propiedades depende del perfil que se ejecute: **anota el nombre de la propiedad, nunca su valor**, de ningún perfil. La página lo muestra como `{pasarela.url}`.

- **Servicio:** `propiedad` y `origen`, sin `url`. Usa `url` solo si la dirección está fija en el código.
- **Parámetro de un archivo:** `nombre` es la propiedad tal cual (`"pasarela.timeout"`) y `origen`, el archivo, sin `valor`.
- **`origen`:** el nombre real del archivo. Busca la propiedad y mira solo en qué archivos sale, sin abrirlos: si hay uno por perfil (`ws-dev.properties`, `ws-prod.properties`), escribe `"ws-{perfil}.properties"`; si solo está en el común, `"application.yml"`.

## Servicios web y procedimientos

- **Servicio web:** descríbelo una vez en `servicios` y nómbralo en cada paso con `servicio`. La dirección suele estar partida: `propiedad` es la parte que sale del archivo y `ruta`, la que pone la clase que llama.
- **Procedimiento:** basta con `procedimiento: "PAQUETE.NOMBRE"` en el paso, en lugar de `tabla`, y `devuelve`. Búscalo en `@Procedure`, `SimpleJdbcCall`, `StoredProcedureQuery`, `CallableStatement` o `{call ...}`. Su código no está en el repositorio: no supongas qué tablas toca ni qué decide.

## Comportamiento transversal y logs

Pregunta clave: si se quita, ¿cambia lo que le pasa al usuario o a los datos de **esta** funcionalidad?

| Caso | Ejemplo | Dónde va |
|---|---|---|
| Actúa igual en todas | Sesión, auditoría, manejo general de errores | Nómbralo en `transversales`, con `ficha` si ya existe en `transversales/`. Si el usuario ve el error, va en `errores` |
| Actúa distinto aquí | Un rol propio, un reintento que repite un cobro, una caché con datos viejos | Paso o condición del flujo |
| Logs | Error de la pasarela | Texto corto en `logs` del paso o condición donde salen |
| Métricas y tiempos | Tiempo de respuesta | No se documentan |

- No se ven siguiendo las llamadas. Revisa las anotaciones del método y de la clase (`@PreAuthorize`, `@Cacheable`, `@Retryable`, `@Transactional`) y busca `@Aspect`, `Filter`, `HandlerInterceptor` y `@ControllerAdvice`.
- `logs` dice de qué son, en máximo 60 letras. Marca solo los que ayudan a encontrar un problema: errores, rechazos, llamadas externas e inicio de tareas automáticas.

## No suponer: preguntar o dejar el espacio

Que exista un endpoint no prueba que una pantalla lo use. Busca en el código de **ambos** lados; si no está, **pregunta antes de escribir**, con las preguntas juntas; si nadie lo sabe, deja `pendiente` en el paso y la duda en `preguntas`. Nunca lo rellenes con lo "normal".

Para cada endpoint confirma:

- ¿Quién lo llama: portal web, app, ambos u otro sistema? ¿Desde qué pantalla y con qué acción?
- ¿Qué se envía (`envia`) y qué es obligatorio? ¿Qué responde (`ejemplo`)?
- ¿Qué errores da (`errores`) y qué ve el usuario en cada uno?
- ¿Necesita sesión o algún permiso?
- ¿Qué pasa si tarda, falla o se pulsa dos veces? En la app, ¿y sin internet?
- ¿Web y app hacen lo mismo? ¿Hay versiones viejas de la app que todavía lo usen?

## Formato

```js
// Formato y reglas: ../../REGLAS.md
var FICHA = {
  nombre: "", resumen: "",
  estado: "verde",               // verde | amarillo | rojo
  estadoTexto: "Funciona bien",
  ficha: {
    "Último RQ o GP": "",        // se cambia a mano: escribe el nombre entre las comillas
    "Quién la usa": "", "Módulo": "", "Responsable": "", "Última revisión": "DD/MM/AAAA"
  },

  // tipo: persona | tarea | pantalla | app | back | base | externo
  // Escríbelas en ese orden: así se dibujan de izquierda a derecha.
  // tecnologia y repositorio son opcionales. ficha: solo si ese módulo ya está documentado.
  piezas: [
    { id: "back", nombre: "pagos", tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Cobra el pedido" },
    { id: "ped", nombre: "pedidos", tipo: "back", clase: "modulo", para: "Entrega el pedido", ficha: "modulos/pedidos" }
  ],

  // en: id de una pieza de tipo pantalla o app
  pantallas: [ { en: "web", nombre: "", ruta: "/ruta", para: "", codigo: "nombre.component" } ],

  // para: front | app | back | base | negocio. Se borra al responderla.
  preguntas: [ { para: "front", pregunta: "" } ],

  flujos: [ {
    nombre: "", para: "",
    inicia: "POST /ruta",        // o "Automático, cada 5 minutos"
    envia: {}, ejemplo: {},      // JSON de ida y de vuelta. Si no lo sabes, no lo pongas: saldrá "sin confirmar"
    errores: { 409: "" },        // {} = ninguno especial
    campos: {},                  // opcional: campos que confunden
    pasos: [
      // Paso
      { de: "back", a: "bd", corto: "", simple: "",
        // opcionales:
        codigo: "Clase.metodo()", falla: "qué ocurre si sale mal", parametros: ["NOMBRE"],
        tabla: "TABLA", uso: "lee",   // lee | escribe, cuando "a" es una base
        procedimiento: "PKG.NOMBRE",  // en vez de tabla y uso
        servicio: "Cobrar",           // nombre en "servicios"
        cola: "pedidos.pagados",      // mensaje a otro microservicio
        ver: "Consultar un pedido",   // flujo en la ficha del módulo al que llama
        devuelve: "Datos del pedido", // respuesta de la base, del módulo o del servicio
        logs: "de qué son",           // también vale en una condición
        respuesta: true },            // el paso entero es una respuesta, p. ej. del back a la pantalla

      // Condición: ocurre solo uno de sus caminos
      { en: "back", decision: "¿Pregunta?", simple: "", codigo: "",
        caminos: [
          { si: "Sí", condicion: "x > 1", pasos: [ /* pasos u otra condición */ ] },
          { si: "No", condicion: "x <= 1", pasos: [], fin: "Por qué termina aquí" }
        ] },                          // pasos: [] sin fin = continúa normal

      // Validaciones: si una falla, el flujo termina
      { en: "back", corto: "Valida el pedido", simple: "", validaciones: [
          { si: "El pedido está vacío", responde: "400, \"Agrega productos\"", codigo: "Clase.metodo()" } ] },

      // Tabla de decisión: una condición con reglas
      { en: "back", decision: "¿Quién lo aprueba?", simple: "", codigo: "",
        reglas: { columnas: ["Cliente", "Monto"], filas: [ ["Persona", "Hasta 5 millones", "El sistema"], ["Empresa", "Cualquiera", "Un asesor"] ] },
        caminos: [ { si: "El sistema", pasos: [] }, { si: "Un asesor", pasos: [] } ] },

      { de: "usuario", a: "web", pendiente: "front" },                    // espacio por completar
      { en: "back", flujo: "Otro flujo", corto: "", simple: "" },         // continúa en otro flujo de esta ficha

      // Portal web y app: el flujo lleva canales: ["web", "app"] (id de sus piezas)
      { de: "usuario", a: "canal", corto: "", simple: "", codigo: "pago.component",  // "canal" = el que se esté usando
        app: { simple: "", codigo: "PagoScreen" } },                                 // lo que cambia en la app
      { solo: "app", de: "usuario", a: "canal", corto: "", simple: "" }              // paso que solo existe en la app
    ]
  } ],

  tablas: [ { base: "bd", tabla: "TABLA", para: "" } ],
  servicios: [ { nombre: "Cobrar", ruta: "POST /v1/ejemplo",   // SOAP: "SOAP operacion"
    propiedad: "pasarela.url", origen: "ws-{perfil}.properties" } ],
  parametros: [ { nombre: "", base: "bd", tabla: "PARAMETRO",   // u origen: "application.yml", sin valor
    filtro: "MODULO = 'PAGOS'",  // opcional
    valor: "", formato: "", siEstaMal: "", controla: "", siCambia: "", cuando: "", codigo: "" } ],
  transversales: [ { nombre: "Sesión y permisos", ficha: "transversales/sesion-y-permisos" } ],
  situacion: { funciona: [], falla: [], falta: [], cuidado: [] },
  contrato: ""                   // enlace a Swagger / OpenAPI
};
```
