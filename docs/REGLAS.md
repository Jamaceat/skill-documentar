<!-- Versión de las reglas: 5 -->
# Reglas para documentar el estado actual

Cada ficha es una página interactiva. La lee gente externa al proyecto: debe entenderse sin conocer el código.

## Solo funcionalidades, cada una completa

Solo hay una carpeta: `funcionalidades/`. No hay fichas de módulos ni de transversales, y una ficha no enlaza a otra.

**Cada ficha cuenta todo lo que pasa en su funcionalidad, de principio a fin,** aunque otra ficha ya cuente una parte igual: el mismo método, el mismo endpoint, la misma pantalla o el mismo filtro. Lo repetido se repite. Quien la lee no debe abrir otra ficha para entenderla.

- Al documentar, puedes leer el fragmento de otra ficha que ya recorre esa parte para partir de él, pero compruébalo en el código y cópialo en esta.
- Al cambiar una parte repetida, búscala en todos los `datos.js` y cámbiala en todas las fichas donde está. La página lo ayuda: en el panel de cada paso dice en qué otras fichas está el mismo método.

**Qué es una funcionalidad.** Algo que una persona logra con la aplicación, de principio a fin: "Cancelar un pedido", "Pedir un crédito". Se nombra con verbo y objeto, como lo diría el usuario, no como se llama en el código.

No es un endpoint, una pantalla ni una clase: suele usar varios. Abarca todo lo que la aplicación hace para que la persona lo logre, y cada parte es un flujo de la misma ficha:

- las pantallas propias de ese objetivo y lo que cargan al abrirse;
- cada endpoint que esas pantallas llaman;
- lo que la termina después sin la persona: tareas programadas, colas.

**¿Es otra funcionalidad?** Pregúntate si la persona busca lograr otra cosa. Si sí, es otra ficha, aunque use la misma pantalla, endpoint o tablas: "Cancelar" y "Devolver" un pedido son dos. Si es un paso para lograr lo mismo, es un flujo de esta.

**Si empieza en la pantalla de otra funcionalidad** (el botón "Cancelar" está en el detalle de "Ver mis pedidos"), la ficha también cuenta cómo se llega: un primer flujo, "Llegar a la pantalla", con lo que esa pantalla carga al abrirse, aunque la otra ficha lo repita. Solo lo necesario para llegar al botón, no las demás acciones de esa pantalla.

**Si piden algo amplio** ("documenta pedidos" o "documenta el módulo utils"), no hagas una ficha gigante: lista las funcionalidades que ves en el código y pregunta cuáles documentar.

Una carpeta por ficha, en minúsculas y con guiones, con `datos.js` (lo único que se edita) e `index.html` (copia de `diseno/ficha.html`, sin cambios). Cada ficha se anota en `indice.js` con su carpeta: `"funcionalidades/cancelar-un-pedido"`.

- Lee antes `PROYECTO.md`: lo que el equipo ya sabe del proyecto (bases, servicios, consejos). Si el código dice otra cosa, vale el código; avísalo.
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
- Cada módulo es una pieza `back` con `clase: "modulo"`, y lo que hace está explicado paso a paso, aunque otra ficha también lo explique. No hay `ver`, `ficha` ni `transversales`.
- Si cambiaste una parte que también está en otras fichas (mismo `codigo`, endpoint o tabla), la cambiaste en todas.
- Cada `inicia` usa una forma de "Cómo empieza cada flujo", y cada llamada al back lleva su `endpoint`.
- Cada flujo que llama un endpoint tiene `envia`, `ejemplo` y `errores`, o una pregunta.
- Cada salida del código que responde un error tiene su paso, y cada código de `errores` sale de un paso: una validación o un camino, también los que salen de un filtro o de otro módulo.
- Cada pieza `base` sale del datasource que usa este recorrido, sin bases de más, y ninguna pieza `externo` llega por un datasource.
- Buscaste sesión, auditoría, caché, reintentos, transacciones y manejo de errores, y los que actúan aquí están en cada flujo.
- Comillas, comas y llaves bien cerradas.

## Contenido

- **No inventes.** Lo que no se comprobó en el código lleva `[?]` al final del texto y se muestra como "sin confirmar".
- **Nunca** contraseñas, IP, cadenas de conexión ni datos reales de clientes.
- `simple`, `para`, `falla` y `fin` van en lenguaje cotidiano, sin nombres de clases ni siglas. Una o dos frases.
- `corto` es el texto de la flecha: 2 o 3 palabras, máximo 20 letras.
- Una parte repetida se escribe igual en todas las fichas (mismo `codigo`, `tabla` y `corto`): así se encuentra al buscarla.
- **Toda pregunta muestra su respuesta:** `devuelve` dice qué contesta la base o el servicio, en máximo 22 letras. Al escribir en una base se dibuja "Guardado" solo. No crees un paso aparte para esa respuesta.
- `codigo` es solo `Clase.metodo()`. No pegues código.
- Documenta solo las condiciones que cambian **a dónde va** o **qué resultado da**.
- `envia` y `ejemplo` son cortos: de una lista, un solo elemento. Explica en `campos` solo los que confunden. El detalle completo va en `contrato`.
- **Archivos y textos largos** (Base64, PDF, imagen, XML): nunca pegues el contenido; descríbelo entre paréntesis, con cómo viaja: `foto: "(archivo JPG o PNG, máximo 5 MB, en Base64)"`, `"(archivo PDF, en multipart/form-data)"`. Si la respuesta es el archivo: `ejemplo: { archivo: "(descarga de un PDF)" }`. El tipo y el tamaño, solo si están en el código.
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
| Guard o resolver de la ruta | `validaciones` en la pantalla, aunque sea igual en todas (sesión) |
| Interceptor HTTP que cambia lo que ve el usuario (lleva al inicio de sesión con un 401) | En el camino de error de la respuesta |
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
- Lo que hace una librería propia del front o la parte de un microfrontend que usan varias funcionalidades se explica aquí, igual que un módulo del back.
- Si el código de uno no está abierto, deja su paso con `pendiente: "front"`.

## Módulos y servicios

| Qué es | Cómo se reconoce | Pieza | En el paso |
|---|---|---|---|
| **Módulo:** un `.jar` propio del proyecto | Está en los `<modules>` del `pom.xml` (o en `settings.gradle`) y se le llama por un método | `back`, `clase: "modulo"` | `codigo` y `devuelve` |
| **Servicio web,** REST o SOAP, aunque sea de la misma empresa | `@FeignClient`, `RestTemplate`, `WebClient`, `WebServiceTemplate`, una dirección `http` en un archivo de propiedades. Si es `jdbc:` o un datasource, es una base | `externo` | `servicio`, `devuelve` y `falla` |
| **Servicio por cola** | `KafkaTemplate`, `RabbitTemplate`, `JmsTemplate` | `externo` | `cola: "nombre"` y `falla`, sin `devuelve` |
| **Librería de terceros** (Spring, Lombok) | No es código del proyecto | No se documenta | |

- Una pieza por módulo, con su nombre real y `para` (qué hace aquí), aunque compartan repositorio y base. **No pongas un proyecto de varios módulos como un solo "Back".** Si el proyecto no tiene módulos, sí es una sola pieza "Back", sin `clase`.
- **A un servicio no se entra:** anota qué se le pide, qué contesta y en `falla` qué queda a medias, porque lo ya guardado no se deshace solo.

**A un módulo sí se entra, siempre.** Sigue el recorrido de esta funcionalidad dentro de él, paso a paso, con el módulo como una pieza más, aunque otras funcionalidades también lo llamen. No hace falta buscar quién más lo usa.

- Sigue solo lo que hace en esta funcionalidad, no el módulo completo.
- **El módulo llama a otro módulo:** entra también, igual.
- Un método que solo da formato a una fecha o un texto no es un paso. Uno que envía, guarda, consulta o decide, sí, aunque el módulo se llame `utils`.
- Si el código de un módulo no está en el espacio de trabajo, no supongas qué hace: deja una pregunta.

## Bases de datos: salen de los datasource

**Es una base, nunca un servicio, todo a lo que se llega por un datasource,** aunque sea de otro equipo, esté en otro servidor o la clase se llame `...Client` o `...Service`. Decide cómo se conecta, no el nombre: abre la clase que hace la llamada hasta ver si usa JDBC o HTTP.

**Solo los de esta funcionalidad.** El proyecto puede tener más datasource: no los documentes ni los menciones.

1. **Parte del recorrido:** anota cada clase del flujo que lee o guarda datos, también en los otros módulos.
2. **Busca el datasource de cada una,** antes de escribir las piezas. Si hay varios, no supongas el principal: lo dicen `basePackages` y `entityManagerFactoryRef` de `@EnableJpaRepositories`, `@MapperScan`, `@Qualifier` o el `JdbcTemplate` que recibe la clase. Si no aparece ahí, busca `datasource`, `jdbc`, `jndi`, `DataSource`, `persistence.xml`, `AbstractRoutingDataSource` y `MongoTemplate`, también en la configuración del servidor. De los archivos de propiedades mira solo los nombres, nunca los valores, con una tarea de VS Code: `git --no-pager grep -hoiE --untracked "^[^#=:]*(datasource|jdbc|jndi)[^=:]*" -- "*.properties" "*.yml" "*.yaml"`.
3. **Una pieza `base` por cada base del recorrido.** `nombre`: el de la base o esquema (`@Table(schema = …)`, el `DataSource`, el JNDI). `tecnologia`: la del driver o dialecto. Si el nombre no queda claro, o no sabes si dos datasource son la misma base, pregunta.

- Llegan por datasource: `JdbcTemplate`, `EntityManager`, `JpaRepository`, `@Mapper` de MyBatis, `SimpleJdbcCall`, `@Procedure`. El paso lleva `tabla` y `uso`, o `procedimiento`; nunca `servicio`.
- **Enlace entre bases** (`TABLA@ENLACE`, un sinónimo): la otra también es una pieza `base`. Si no sabes cuál es, pregunta.
- **Una ficha que ya la tiene como servicio está mal:** cambia la pieza a `tipo: "base"`, sus pasos a `tabla` y `uso`, quítala de `servicios` y clasifica sus tablas. Búscala en las demás fichas y corrígela también.

## Cómo empieza cada flujo

`inicia` dice **qué lo dispara**, nunca el endpoint. El endpoint va en `endpoint`, en el paso que llama al back, y la página lo muestra debajo. Es igual en back, front y microfrontends. Usa solo estas formas:

| Qué lo dispara | `inicia` |
|---|---|
| Se abre la pantalla (`ngOnInit`) | `Al entrar a la pantalla` |
| El usuario hace algo | `Al pulsar "Cancelar"`, `Al elegir un pedido`, `Al escribir el radicado` |
| Otro microfrontend le avisa | `Al recibir el evento "pedido-elegido"` |
| Tarea programada | `Automático, 2:00 a. m.` |
| Cola u otro sistema | `Al llegar un mensaje a pedidos.pagados`, `Cuando lo llama facturación` |
| Otro flujo de esta ficha | `Desde "Pagar un pedido"` |
| No se ve en el código (solo está el back) | `Por confirmar`, con una pregunta para el front |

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

- **En el back:** un primer paso de `validaciones`, "Lee la petición", con **cada causa** de rechazo por separado, abriendo el código que lee: tipo de contenido distinto de JSON, campos que no se esperan, contenido de más, cuerpo demasiado grande, campo obligatorio vacío. Nunca lo resumas como "JSON inválido". Va en cada flujo que lee una petición, aunque el código que lee sea común a todos.
- **En el front:** no se repite la revisión. Solo qué ve el usuario cuando llega ese error, en el camino de error de la respuesta.
- **En `situacion.cuidado`:** si el back rechaza campos que no conoce, agregar un campo en el front antes que en el back hace fallar **todas** las peticiones. Dilo.
- **Si el rechazo no deja log** (el error se descarta), dilo en `simple` del paso y en `situacion.cuidado`. No uses `logs`: marcaría el paso como si dejara uno.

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

## Lo que actúa alrededor: filtros, aspectos, interceptores y logs

No tienen ficha propia. Pregunta clave: si se quita, ¿cambia lo que le pasa al usuario o a los datos de **esta** funcionalidad? Si sí, va en el flujo, aunque actúe igual en todas.

| Caso | Ejemplo | Dónde va |
|---|---|---|
| Puede rechazar la petición | Sesión, permisos, un rol | `validaciones` al inicio del flujo, con lo que responde (401, 403) |
| Traduce errores a respuestas | `@ControllerAdvice`, manejo general de errores | En cada salida de error, como dice "Cada salida del código tiene su paso", y en `errores` |
| Guarda algo de cada petición | Auditoría en una tabla | Siempre: paso que escribe en esa tabla. Di si queda guardado aunque el flujo falle |
| Caché | `@Cacheable`, un mapa en memoria | Condición "¿… en memoria?": "Sí", sin pasos; "No", con la lectura. Cuánto dura, en `simple`; el efecto de un dato viejo, en `situacion.cuidado` |
| Reintento | `@Retryable`, Resilience4j | Condición después de la llamada: "No" repite el paso, con cuántas veces. Si repetir puede duplicar algo (un cobro), en `falla` y en `situacion.cuidado` |
| Deshace lo guardado | `@Transactional` | En `falla` del paso que puede fallar: qué se deshace y qué no (servicios, colas, otra base) |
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
  // pendiente: front | app | back | base | negocio, en una pieza "… por definir": quién debe decir cuál es.
  piezas: [
    { id: "back", nombre: "pagos", tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Cobra el pedido" },
    { id: "ped", nombre: "pedidos", tipo: "back", clase: "modulo", para: "Entrega el pedido" }
  ],

  // en: id de una pieza de tipo pantalla o app
  pantallas: [ { en: "web", nombre: "", ruta: "/ruta", para: "", codigo: "nombre.component" } ],

  // para: front | app | back | base | negocio. Se borra al responderla.
  preguntas: [ { para: "front", pregunta: "" } ],

  flujos: [ {
    nombre: "", para: "",
    inicia: "Al pulsar \"Pagar\"",   // qué lo dispara, nunca el endpoint: ver "Cómo empieza cada flujo"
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
        endpoint: "GET /ruta",        // siempre que el front u otro sistema llama al back
        cola: "pedidos.pagados",      // mensaje a un servicio, sin esperar respuesta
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
  situacion: { funciona: [], falla: [], falta: [], cuidado: [] },
  contrato: ""                   // enlace a Swagger / OpenAPI
};
```
