<!-- Versión de las reglas: 2 -->
# Reglas para documentar el estado actual

Cada ficha es una página interactiva. La lee gente externa al proyecto: debe entenderse sin conocer el código.

## Dónde va cada cosa

| Carpeta | Qué es | Cómo se reconoce |
|---|---|---|
| `funcionalidades/` | Lo que se hace con la aplicación | La inicia un usuario, otro sistema (comprobado en el código) o una tarea programada |
| `modulos/` | Parte de un módulo propio que usan varias funcionalidades | Otro módulo del proyecto la llama por un método |
| `transversales/` | Lo que actúa solo, alrededor de las demás | Nadie lo llama: filtros, aspectos, interceptores |

**Qué es una funcionalidad.** Algo que una persona logra con la aplicación, de principio a fin: "Cancelar un pedido", "Pedir un crédito". Se nombra con verbo y objeto, como lo diría el usuario, no como se llama en el código.

No es un endpoint, una pantalla ni una clase: suele usar varios. Abarca todo lo que la aplicación hace para que la persona lo logre, y cada parte es un flujo de la misma ficha:

- las pantallas propias de ese objetivo y lo que cargan al abrirse;
- cada endpoint que esas pantallas llaman;
- lo que la termina después sin la persona: tareas programadas, colas.

**¿Es otra funcionalidad?** Pregúntate si la persona busca lograr otra cosa. Si sí, es otra ficha, aunque use la misma pantalla, endpoint o tablas: "Cancelar" y "Devolver" un pedido son dos. Si es un paso para lograr lo mismo, es un flujo de esta.

**Si empieza en la pantalla de otra funcionalidad** (el botón "Cancelar" está en el detalle de "Ver mis pedidos"), esa pantalla no se documenta aquí: la ficha empieza en la acción y dice desde dónde se llega.

**Si piden algo amplio** ("documenta pedidos"), no hagas una ficha gigante: lista las funcionalidades que ves en el código y pregunta cuáles documentar.

Las tres usan el mismo formato: una carpeta por ficha, en minúsculas y con guiones, con `datos.js` (lo único que se edita) e `index.html` (copia de `diseno/ficha.html`, sin cambios). Cada ficha se anota en `indice.js` con su carpeta: `"modulos/pedidos"`.

- No leas `diseno/` ni los `.html`. Para actualizar, cambia solo el dato afectado; no reescribas la ficha.
- En `datos.js` usa `var FICHA`, no `const`. Omite las listas que no apliquen.
- ¿No existe `diseno/`? Lee `DISENO.md` una vez para instalarla.
- Lee `REGLAS-EXTRA.md` solo si vas a completar la capa de otro equipo o si el diagrama queda muy grande.

## Antes de entregar

La IA no ve la **Revisión** que sale al final de la página. Comprueba en `datos.js`:

- Cada `de`, `a`, `en`, `canales` y `solo` usa el `id` de una pieza que existe (o `"canal"`).
- Cada pieza que inicia o recibe un flujo (persona, pantalla, externo, tarea) se ve en el código, o se llama "… por definir", con `pendiente` y una pregunta.
- Cada paso tiene `corto` y `simple`; cada condición, `decision`, `simple` y al menos dos caminos, todos con `si` y `pasos`.
- Cada lectura de base, procedimiento o llamada a un servicio tiene `devuelve` (si va por `cola`, no). Cada llamada a un servicio tiene `falla`.
- Cada `servicio`, `tabla` y parámetro de los pasos está descrito en su lista, con el mismo nombre.
- Cada parámetro dice de dónde sale y su `formato`. Cada paso que lee una tabla paramétrica lleva `parametros`.
- Cada módulo es una pieza `back` con `clase: "modulo"`. Cada parte compartida tiene `ficha` en la pieza y `ver` en el paso; cada parte propia está explicada paso a paso.
- Cada flujo HTTP tiene `envia`, `ejemplo` y `errores`, o una pregunta.
- Cada salida del código que responde un error tiene su paso, y cada código de `errores` sale de un paso: una validación, un camino o una flecha con `ver`.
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
- **Front o app:** cada pantalla va en `pantallas`, con su ruta y componente. El `codigo` del paso entre el usuario y la pantalla es el de esa pantalla, solo o con el método: `pago.component.enviar()`. Síguelo por dentro, como dice "Front por dentro".
- **Back:** cada paso que pasa por él lleva `codigo`.
- **Base de datos:** cada paso que llega a una base lleva `tabla` y `uso`, o `procedimiento`.
- **Portal web y app:** si el flujo existe en ambos, escríbelo una sola vez con `canales: ["web", "app"]` y marca solo lo que cambia. Si casi todo cambia, haz dos flujos.

### Front por dentro

Sigue el front igual que el back, desde que se abre la pantalla. Si al abrirse hace algo (`ngOnInit`, `useEffect`, `initState`), es un flujo propio: "Abrir la pantalla", con `inicia: "Al entrar a la pantalla"` y `endpoint: "GET /ruta"` en el paso que llama al back.

| En el código | Cómo va |
|---|---|
| Guard o resolver de la ruta | `validaciones` en la pantalla. Si es igual en todas (sesión), va en `transversales`, como los interceptores |
| `ngOnInit` y otros métodos que cambian lo que se ve | Flecha de la pantalla a sí misma, con el mismo `id` en `de` y `a` |
| Respuesta del back (`subscribe`: `next` y `error`, `catchError`) | Condición con un camino para cada una |
| Validadores del formulario | `validaciones`, antes de llamar al back. `responde` es lo que ve el usuario |
| `*ngIf`, botón desactivado o ruta que depende de un dato | Condición, si cambia lo que el usuario puede hacer |
| Datos guardados en el navegador o en un estado (NgRx, `localStorage`) | Dilo en `simple`, si otra pantalla los usa |
| `ngOnDestroy`, temporizadores, consultas que se repiten | Paso, solo si el usuario lo nota |

- No documentes lo que solo es apariencia, ni cada variable que se asigna. Junta en un paso lo que pasa seguido.
- Si al abrirse llama a varios endpoints, uno es el paso principal; los que tengan lógica propia van en otro flujo, con `flujo`.

**Microfrontends.** Se reconocen por `ModuleFederationPlugin` (`remotes`, `exposes`), `loadRemoteModule`, `federation.manifest.json`, `registerApplication` (single-spa) o varias aplicaciones en `angular.json`, `nx.json` o `apps/`.

- Cada uno es una pieza `pantalla` con su nombre real, y también la aplicación principal (shell) que los carga. Solo los que participan en esta funcionalidad.
- **Uno carga a otro:** una flecha entre los dos, con `falla` si no se puede descargar.
- **Se comunican:** una flecha que dice cómo (evento, ruta, servicio compartido, `localStorage`) y qué dato pasa. Busca quién lo envía **y** quién lo recibe.
- Su dirección depende del perfil: anota el archivo y la propiedad, nunca el valor.
- Si varias funcionalidades usan la misma parte de un microfrontend o de una librería propia del front, va una vez en `modulos/`, con `ficha` y `ver`, igual que en el back.
- Si el código de uno no está abierto, deja su paso con `pendiente: "front"`.

## Módulos y servicios

| Qué es | Cómo se reconoce | Pieza | En el paso |
|---|---|---|---|
| **Módulo:** un `.jar` propio del proyecto | Está en los `<modules>` del `pom.xml` (o en `settings.gradle`) y se le llama por un método | `back`, `clase: "modulo"` | `codigo` y `devuelve` |
| **Servicio web,** REST o SOAP, aunque sea de la misma empresa | `@FeignClient`, `RestTemplate`, `WebClient`, `WebServiceTemplate`, una dirección en un archivo de propiedades | `externo` | `servicio`, `devuelve` y `falla` |
| **Servicio por cola** | `KafkaTemplate`, `RabbitTemplate`, `JmsTemplate` | `externo` | `cola: "nombre"` y `falla`, sin `devuelve` |
| **Librería de terceros** (Spring, Lombok) | No es código del proyecto | No se documenta | |

- Una pieza por módulo, con su nombre real y `para` (qué hace aquí), aunque compartan repositorio y base. **No pongas un proyecto de varios módulos como un solo "Back".** Si el proyecto no tiene módulos, sí es una sola pieza "Back", sin `clase`.
- **A un servicio no se entra:** anota qué se le pide, qué contesta y en `falla` qué queda a medias, porque lo ya guardado no se deshace solo.

**A un módulo sí se entra.** Sigue solo el recorrido de esta funcionalidad, no el módulo completo. Antes de explicar el método al que se llega, busca en el código quién más lo llama:

| La parte del módulo la usa | Dónde se explica |
|---|---|
| **Solo esta funcionalidad** | Aquí mismo, siguiendo el recorrido paso a paso, con el módulo como una pieza más |
| **Varias funcionalidades** | Una vez, en la ficha del módulo. Aquí va una sola flecha, con `ficha: "modulos/utils"` en la pieza y `ver: "Enviar un correo"` en el paso |

- **En el módulo donde empieza la funcionalidad:** lo suyo (endpoint, validaciones, condiciones) se explica aquí. Pero si **otro módulo** también llama a uno de esos métodos, esa parte es compartida: va en la ficha del módulo y aquí queda una flecha del módulo a sí mismo, con el mismo `id` en `de` y `a`, y `ver`. Así las dos funcionalidades llevan a la misma explicación. Si solo se llama desde su propio módulo, se queda aquí.
- Cuenta funcionalidades, no llamadas: dos llamadas dentro de esta misma no la hacen compartida. Los tests no cuentan.
- **Compartida y ya documentada:** solo enlázala. Busca `inicia:` y `nombre:` en el `datos.js` del módulo para hallar el flujo; no vuelvas a investigarla.
- **Compartida y sin documentar:** créala en esta misma conversación, solo esa parte.
- **Otra funcionalidad ya la explica por dentro:** pásala a la ficha del módulo y deja allá la flecha con `ficha` y `ver`.
- **El módulo llama a otro módulo:** haz la misma pregunta.
- Un método que solo da formato a una fecha o un texto no es un paso. Uno que envía, guarda, consulta o decide, sí, aunque el módulo se llame `utils`.
- Si el código de un módulo no está en el espacio de trabajo, no supongas qué hace: deja una pregunta.

**La ficha de un módulo:** una sola por módulo, en una carpeta con su nombre real. Cada flujo es una **función del módulo**, con `inicia: "Clase.metodo()"`. Dos funciones distintas son dos flujos, nunca dos fichas. Se explica sin nombrar a ninguna funcionalidad, y quien llama es una pieza genérica: `{ id: "otro", nombre: "Quien lo llama", tipo: "persona" }`. No escribas quién la usa, por qué endpoint llega ni si es interno: se calcula.

## Qué forma usar para cada condición

| En el código | Forma |
|---|---|
| Solo revisa y, si falla, termina con un error (`&&`, `if (...) throw`, `@Valid`, validadores) | `validaciones`: un solo paso con todas las seguidas, en el orden del código |
| Varios datos juntos deciden un resultado (`if` anidados, matriz, motor de reglas) | `caminos` con `reglas`: tabla de decisión, un camino por resultado |
| Cambia a dónde va: otra base, servicio o proceso | `caminos` |

- `validaciones`: la primera que falla termina el flujo. `si` dice cuándo falla y `responde`, qué recibe el usuario. Si una falla y el flujo sigue, es un camino. Si entre dos hay una consulta, haz dos grupos con la consulta en medio.
- `reglas`: una fila por combinación, en el orden en que el código las evalúa. El último valor es el resultado, igual al `si` de un camino. Si un dato no importa, escribe "Cualquiera". No inventes combinaciones que el código no contempla.

## Cada salida del código tiene su paso

Soporte sigue los pasos, no la tabla `errores`. Un error que no nace en un paso no se encuentra al diagnosticar. `errores` resume; los pasos explican.

- **Cuenta las salidas:** cada `return`, `throw` o respuesta de error del endpoint o del método que lo atiende es un paso, una validación o un camino. Incluye lo que pasa **antes** de la lógica: leer el cuerpo y los parámetros de la ruta o la consulta.
- **Abre el código que traduce errores** a respuestas (`h.fallo()`, `@ControllerAdvice`, `@ExceptionHandler`). Cada código que puede dar en este flujo debe salir de un paso; si da uno genérico (500), dilo en `errores`.

**Errores de contrato.** Leer y revisar el cuerpo o los parámetros (`@RequestBody`, `@Valid`, un helper como `httpx.Leer()`) rechaza peticiones mal armadas, no datos mal escritos por el usuario. Un front bien hecho no los provoca; aparecen cuando el front y el back no coinciden, con una app vieja u otro sistema.

- **En el back:** un primer paso de `validaciones`, "Lee la petición", con **cada causa** de rechazo por separado, abriendo el código que lee: tipo de contenido distinto de JSON, campos que no se esperan, contenido de más, cuerpo demasiado grande, campo obligatorio vacío. Nunca lo resumas como "JSON inválido". Si lo usan varias funcionalidades, va una vez en la ficha del módulo y aquí una flecha con `ver`, como cualquier parte compartida.
- **En el front:** no se repite la revisión. Solo qué ve el usuario cuando llega ese error, en el camino de error de la respuesta.
- **En `situacion.cuidado`:** si el back rechaza campos que no conoce, agregar un campo en el front antes que en el back hace fallar **todas** las peticiones. Dilo.
- **Si el rechazo no deja log** (el error se descarta), dilo en `logs` del paso ("Sin log: no queda rastro de la causa") y en `situacion.cuidado`.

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

Ninguna pieza se deduce de para qué sirve un endpoint. Quien lo llama (persona, pantalla, otro sistema, tarea) debe verse en el código: una llamada, un cliente, una propiedad con la dirección, un cron. Búscalo en el código de **ambos** lados; si no está, **pregunta antes de escribir**, con las preguntas juntas. Si nadie lo sabe, usa una pieza "Front por definir" o "Sistema por definir" con `pendiente` (el equipo que debe confirmarla; si no es una pantalla, normalmente `back`), deja `pendiente` en el paso y la duda en `preguntas`. Nunca lo rellenes con lo "normal". No digas que algo no existe si solo revisaste una parte: di dónde buscaste.

Ejemplo: `GET /.well-known/jwks.json` existe, pero nada en el código lo llama. No es "Sistema que verifica accesos": es `{ id: "verif", nombre: "Sistema por definir", tipo: "externo", pendiente: "back" }`, el primer paso `{ de: "verif", a: "api", pendiente: "back" }` y la pregunta "¿Qué sistema pide las llaves?".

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
  // externo = servicio web o cola. tecnologia y repositorio son opcionales.
  // ficha: solo si el módulo tiene ficha porque usan una parte suya varias funcionalidades.
  // pendiente: front | app | back | base | negocio, en una pieza "… por definir": quién debe decir cuál es.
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
        endpoint: "GET /ruta",        // del front al back, solo si "inicia" no es ya ese endpoint
        cola: "pedidos.pagados",      // mensaje a un servicio, sin esperar respuesta
        ver: "Consultar un pedido",   // parte compartida: flujo en la ficha del módulo al que llama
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
