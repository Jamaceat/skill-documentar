// Formato y reglas: ../../REGLAS.md
// Ejemplo con el front completo (abrir la pantalla con ngOnInit, llenar, validar y enviar).
// También pasa por otros módulos y servicios:
// - pedidos, calendario y calculos: módulos. Se entra y se explica aquí, paso a paso, aunque otras funcionalidades
//   también los usen. Los dos flujos consultan el pedido: los pasos se repiten en cada uno.
// - reembolsos (REST) e inventario (cola): servicios, no módulos. No se entra en ellos.
// Y muestra lo que actúa alrededor, siempre dentro del flujo:
// - sesión (filtro): validación. Lectura de la petición (@Valid): validación con cada causa.
// - auditoría (aspecto): paso que escribe en su tabla. Caché y reintentos: condiciones.
// - manejo general de errores (@ControllerAdvice): en cada salida de error; el 500, solo en "errores".
var FICHA = {
  nombre: "Devolver un pedido",
  resumen: "Permite que el cliente devuelva un pedido que ya recibió, le regresa el dinero y pone los productos otra vez a la venta.",
  estado: "amarillo",            // verde | amarillo | rojo
  estadoTexto: "Funciona, con problemas conocidos",
  ficha: {
    "Último RQ o GP": "RQ-1180 Devoluciones en línea",   // se cambia a mano: escribe el nombre entre las comillas
    "Quién la usa": "Clientes de la tienda",
    "Módulo": "devoluciones",
    "Responsable": "Equipo de Posventa",
    "Última revisión": "19/12/2026"
  },

  piezas: [
    { id: "usuario", nombre: "Cliente",      tipo: "persona" },
    { id: "web",     nombre: "Portal web",   tipo: "pantalla", tecnologia: "Angular", repositorio: "tienda-web" },
    { id: "dev",     nombre: "devoluciones", tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Recibe la devolución, la valida y coordina a los demás" },
    { id: "pedm",    nombre: "pedidos",      tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Busca el pedido y cuenta los días desde la entrega" },
    { id: "cal",     nombre: "calendario",   tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Cuenta días hábiles, sin festivos" },
    { id: "calc",    nombre: "calculos",     tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Calcula cuánto dinero se regresa" },
    { id: "ped",     nombre: "PEDIDOS",      tipo: "base", tecnologia: "PostgreSQL" },
    { id: "reem",    nombre: "reembolsos",   tipo: "externo", tecnologia: "REST" },
    { id: "inv",     nombre: "inventario",   tipo: "externo", tecnologia: "Cola" }
  ],

  pantallas: [
    { en: "web", nombre: "Devolver pedido", ruta: "/pedidos/:id/devolucion", para: "Pedir la devolución y contar el motivo", codigo: "devolucion.component" }
  ],

  flujos: [
    // Front por dentro: lo que hace la pantalla sola al abrirse, antes de que el usuario pulse algo
    {
      nombre: "Abrir la pantalla",
      para: "Cargar los datos del pedido y mostrar el formulario solo si todavía se puede devolver",
      inicia: "Al entrar a la pantalla",
      envia: {},
      ejemplo: { pedido: "PD-5521", producto: "Audífonos", diasRestantes: 12 },
      campos: { diasRestantes: "0 = ya no se puede devolver" },
      errores: { 401: "La sesión venció", 404: "El pedido no existe", 500: "Cualquier fallo inesperado, ApiExceptionHandler.general()" },
      pasos: [
        { de: "usuario", a: "web", corto: "Abre la pantalla",
          simple: "El cliente pulsa \"Devolver\" en su lista de pedidos.", codigo: "devolucion.component" },
        { en: "web", corto: "Revisa la dirección", simple: "Antes de mostrar nada, se revisa que la dirección sea correcta.", codigo: "PedidoIdGuard.canActivate()",
          validaciones: [ { si: "El número del pedido no es válido", responde: "Vuelve a la lista de pedidos" } ] },
        { de: "web", a: "web", corto: "Prepara la pantalla",
          simple: "Toma el número del pedido de la dirección, deja el formulario vacío y muestra \"Cargando\".", codigo: "devolucion.component.ngOnInit()" },
        // el codigo del paso que cruza al back es el del back; el del front va en el paso siguiente
        { de: "web", a: "dev", corto: "Pide los datos", endpoint: "GET /pedidos/{id}/devolucion",
          simple: "La pantalla pide los datos del pedido sin que el cliente pulse nada.", codigo: "DevolucionController.consultar()" },
        // un filtro que actúa en todas las peticiones, pero aquí puede rechazar: es una validación del flujo
        { en: "dev", corto: "Revisa la sesión", simple: "Antes de todo, el sistema revisa que el cliente haya iniciado sesión.", codigo: "SesionFilter.doFilter()",
          validaciones: [ { si: "No hay sesión o ya venció", responde: "401, la pantalla lleva al inicio de sesión" } ] },
        // pedidos y calendario los usan otras funcionalidades; igual se explican aquí
        { de: "dev", a: "pedm", corto: "Pide el pedido",
          simple: "Se lo pide al módulo de pedidos, en la misma aplicación.", codigo: "PedidoFacade.consultar()" },
        { de: "pedm", a: "ped", corto: "Busca el pedido", devuelve: "Datos del pedido", tabla: "PEDIDO", uso: "lee",
          simple: "Lo busca en la base.", codigo: "PedidoRepository.buscar()" },
        { en: "pedm", decision: "¿Existe el pedido?", simple: "Sin pedido no hay nada que mostrar.", codigo: "PedidoFacade.consultar()",
          caminos: [
            { si: "Sí", condicion: "pedido != null", pasos: [] },
            { si: "No", condicion: "pedido == null", fin: "La pantalla muestra el error.", pasos: [
              { de: "pedm", a: "web", corto: "Avisa que no existe", respuesta: true,
                simple: "Responde 404: el pedido no existe.", codigo: "ApiExceptionHandler.noEncontrado()" }
            ] }
          ] },
        { de: "pedm", a: "cal", corto: "Cuenta los días",
          simple: "Pide cuántos días hábiles pasaron desde la entrega.", codigo: "CalendarioService.contar()" },
        // caché (@Cacheable): sin pasos si ya está en memoria
        { en: "cal", decision: "¿Festivos en memoria?", simple: "Los festivos se guardan un día en memoria para no leerlos cada vez.", codigo: "FestivoService.delAnio()",
          caminos: [
            { si: "Sí", condicion: "leídos hace menos de 24 h", pasos: [] },
            { si: "No", condicion: "sin leer o vencidos", pasos: [
              { de: "cal", a: "ped", corto: "Lee los festivos", devuelve: "Festivos del año", tabla: "FESTIVO", uso: "lee",
                simple: "Los festivos no cuentan como días hábiles.", codigo: "FestivoRepository.delAnio()" }
            ] }
          ] },
        { de: "pedm", a: "dev", corto: "Entrega el pedido", respuesta: true,
          simple: "Devuelve el pedido, su estado y los días hábiles que pasaron.", codigo: "PedidoFacade.consultar()" },
        { de: "dev", a: "ped", corto: "Lee el plazo", devuelve: "Días permitidos", tabla: "PARAMETRO", uso: "lee",
          simple: "Con el plazo se calcula cuántos días le quedan al cliente.", codigo: "ParametroService.obtener()", parametros: ["DIAS_DEVOLUCION"] },
        { de: "dev", a: "web", corto: "Entrega los datos", respuesta: true,
          simple: "Responde el producto y los días que quedan.", codigo: "DevolucionController.consultar()" },
        { en: "web", decision: "¿Llegaron los datos?", simple: "La pantalla espera la respuesta para saber qué mostrar.", codigo: "devolucion.component.cargar()",
          caminos: [
            { si: "Sí", condicion: "subscribe: next", pasos: [
              { de: "web", a: "web", corto: "Llena la pantalla",
                simple: "Quita \"Cargando\" y pone el producto y los días que quedan.", codigo: "devolucion.component.mostrar()" }
            ] },
            { si: "No, hubo un error", condicion: "subscribe: error", fin: "El cliente puede pulsar \"Reintentar\" o volver a sus pedidos.", pasos: [
              { de: "web", a: "usuario", corto: "Muestra el error", respuesta: true,
                simple: "Quita \"Cargando\" y dice que no se pudo consultar el pedido.", codigo: "devolucion.component.mostrarError()" }
            ] }
          ] },
        { en: "web", decision: "¿Le quedan días?", simple: "Así el cliente no llena un formulario que va a ser rechazado.", codigo: "devolucion.component.puedeDevolver()",
          caminos: [
            { si: "Sí", condicion: "diasRestantes > 0", pasos: [
              { de: "web", a: "usuario", corto: "Muestra formulario", respuesta: true,
                simple: "El cliente ya puede escribir el motivo.", codigo: "devolucion.component" }
            ] },
            { si: "No", condicion: "diasRestantes = 0", fin: "No se puede pedir la devolución desde aquí.", pasos: [
              { de: "web", a: "usuario", corto: "Avisa que venció", respuesta: true,
                simple: "En lugar del formulario, el cliente ve que el plazo terminó.", codigo: "devolucion.component" }
            ] }
          ] }
      ]
    },
    {
      nombre: "Pedir una devolución",
      para: "Validar la devolución, pedir el reembolso y avisar a inventario",
      inicia: "Al pulsar \"Confirmar\"",
      envia: { motivo: "Llegó dañado" },
      ejemplo: { devolucion: "DV-310", estado: "APROBADA" },
      campos: { estado: "APROBADA = ya se pidió el reembolso, EN_TRAMITE = el servicio de reembolsos no contestó" },
      errores: { 400: "La petición está mal armada o el motivo no es válido", 401: "La sesión venció", 404: "El pedido no existe", 409: "El pedido no se ha entregado",
        415: "La petición no es JSON", 422: "Ya pasó el plazo para devolver", 500: "Cualquier fallo inesperado, ApiExceptionHandler.general()" },
      pasos: [
        { de: "usuario", a: "web", corto: "Pide devolver",
          simple: "El cliente escribe el motivo y pulsa \"Confirmar\".", codigo: "devolucion.component.enviar()" },
        // validaciones del front: se revisan antes de llamar al back
        { en: "web", corto: "Revisa el formulario", simple: "La pantalla revisa el motivo antes de enviarlo.", codigo: "devolucion.component.enviar()",
          validaciones: [
            { si: "El motivo está vacío", responde: "\"Cuéntanos el motivo\", debajo del campo", codigo: "Validators.required" },
            { si: "El motivo tiene menos de 10 letras", responde: "\"Escribe un poco más\", debajo del campo", codigo: "Validators.minLength(10)" }
          ] },
        { de: "web", a: "web", corto: "Bloquea el botón",
          simple: "Desactiva \"Confirmar\" para que no se envíe dos veces.", codigo: "devolucion.component.enviar()" },
        { de: "web", a: "dev", corto: "Envía la solicitud", endpoint: "POST /pedidos/{id}/devolucion",
          simple: "Se envían el pedido y el motivo.", falla: "Si no hay conexión, el botón se activa otra vez y el cliente ve \"Intenta de nuevo\".", codigo: "DevolucionController.crear()" },
        { en: "dev", corto: "Revisa la sesión", simple: "Antes de todo, el sistema revisa que el cliente haya iniciado sesión.", codigo: "SesionFilter.doFilter()",
          validaciones: [ { si: "No hay sesión o ya venció", responde: "401, la pantalla lleva al inicio de sesión" } ] },
        { en: "dev", corto: "Lee la petición", simple: "Revisa que lo enviado esté bien armado. Con el portal al día no debería fallar. Si falla, no queda log.", codigo: "DevolucionController.crear()",
          validaciones: [
            { si: "Lo enviado no es JSON", responde: "415, \"Intenta de nuevo\"", codigo: "ApiExceptionHandler.tipoNoValido()" },
            { si: "El JSON está mal escrito o vacío", responde: "400, \"Intenta de nuevo\"", codigo: "ApiExceptionHandler.noLegible()" },
            { si: "El motivo está vacío o pasa de 500 letras", responde: "400, \"Revisa el motivo\"", codigo: "DevolucionRequest.motivo" }
          ] },
        // aspecto: no se ve siguiendo las llamadas; sale de la anotación @Auditable. "Abrir la pantalla" no la tiene
        { de: "dev", a: "ped", corto: "Guarda auditoría", tabla: "AUDITORIA", uso: "escribe",
          simple: "Anota quién pidió la devolución y cuándo. Queda guardado aunque después se rechace.", codigo: "AuditoriaAspect.registrar()" },
        // los mismos pasos de "Abrir la pantalla": se repiten, para que este flujo se entienda solo
        { de: "dev", a: "pedm", corto: "Pide el pedido",
          simple: "El módulo de devoluciones no lee los pedidos directamente: se los pide al módulo de pedidos, en la misma aplicación.", codigo: "PedidoFacade.consultar()" },
        { de: "pedm", a: "ped", corto: "Busca el pedido", devuelve: "Datos del pedido", tabla: "PEDIDO", uso: "lee",
          simple: "Lo busca en la base.", codigo: "PedidoRepository.buscar()" },
        { en: "pedm", decision: "¿Existe el pedido?", simple: "Sin pedido no hay nada que devolver.", codigo: "PedidoFacade.consultar()",
          caminos: [
            { si: "Sí", condicion: "pedido != null", pasos: [] },
            { si: "No", condicion: "pedido == null", fin: "El cliente ve que el pedido no existe.", pasos: [
              { de: "pedm", a: "web", corto: "Avisa que no existe", respuesta: true,
                simple: "Responde 404: el pedido no existe.", codigo: "ApiExceptionHandler.noEncontrado()" }
            ] }
          ] },
        { de: "pedm", a: "cal", corto: "Cuenta los días",
          simple: "Pide cuántos días hábiles pasaron desde la entrega.", codigo: "CalendarioService.contar()" },
        // caché (@Cacheable): sin pasos si ya está en memoria
        { en: "cal", decision: "¿Festivos en memoria?", simple: "Los festivos se guardan un día en memoria para no leerlos cada vez.", codigo: "FestivoService.delAnio()",
          caminos: [
            { si: "Sí", condicion: "leídos hace menos de 24 h", pasos: [] },
            { si: "No", condicion: "sin leer o vencidos", pasos: [
              { de: "cal", a: "ped", corto: "Lee los festivos", devuelve: "Festivos del año", tabla: "FESTIVO", uso: "lee",
                simple: "Los festivos no cuentan como días hábiles.", codigo: "FestivoRepository.delAnio()" }
            ] }
          ] },
        { de: "pedm", a: "dev", corto: "Entrega el pedido", respuesta: true,
          simple: "Devuelve el pedido, su estado y los días hábiles que pasaron.", codigo: "PedidoFacade.consultar()" },
        { de: "dev", a: "ped", corto: "Lee el plazo", devuelve: "Días permitidos", tabla: "PARAMETRO", uso: "lee",
          simple: "El sistema mira cuántos días hay para devolver.", codigo: "ParametroService.obtener()", parametros: ["DIAS_DEVOLUCION"] },
        { en: "dev", corto: "Valida la devolución", simple: "El sistema revisa que el pedido se pueda devolver.", codigo: "DevolucionService.validar()",
          parametros: ["DIAS_DEVOLUCION"], validaciones: [
            { si: "El pedido no se ha entregado", responde: "409, \"Todavía no lo has recibido\"", codigo: "EntregaValidator.validar()" },
            { si: "Ya pasaron los días permitidos", responde: "422, \"El plazo terminó\"", codigo: "PlazoValidator.validar()" }
          ] },
        // parte propia: solo la usa esta funcionalidad, así que se sigue el recorrido dentro del módulo
        { de: "dev", a: "calc", corto: "Pide el valor", simple: "Pide calcular cuánto dinero se regresa.", codigo: "ReembolsoCalculator.calcular()" },
        { de: "calc", a: "ped", corto: "Busca lo pagado", devuelve: "Valor y descuentos", tabla: "PAGO", uso: "lee",
          simple: "Se busca cuánto pagó el cliente y qué descuentos tuvo.", codigo: "PagoRepository.buscar()" },
        { de: "calc", a: "dev", corto: "Entrega el valor", respuesta: true,
          simple: "El valor es lo que pagó, sin contar los descuentos.", codigo: "ReembolsoCalculator.calcular()" },
        // servicio: se anota qué se pide y qué contesta, sin entrar
        { de: "dev", a: "reem", corto: "Pide el reembolso", devuelve: "Reembolso aceptado", servicio: "Pedir reembolso",
          simple: "Aquí se sale de la aplicación: otro sistema se encarga de regresar el dinero.",
          falla: "Si no contesta, no se sabe si alcanzó a recibirlo. Se intenta otra vez.",
          codigo: "ReembolsoClient.solicitar()", logs: "cuando reembolsos falla o no contesta, con el pedido" },
        // reintento (@Retryable): cuántas veces y qué pasa si se repite lo que ya había llegado
        { en: "dev", decision: "¿Contestó a la primera?", simple: "Si reembolsos no contesta, el sistema insiste solo antes de rendirse.", codigo: "ReembolsoClient.solicitar()",
          caminos: [
            { si: "Sí", condicion: "sin FeignException", pasos: [] },
            { si: "No", condicion: "FeignException, maxAttempts = 3", pasos: [
              { de: "dev", a: "reem", corto: "Pide otra vez", devuelve: "Aceptado o no", servicio: "Pedir reembolso",
                simple: "Repite el mismo pedido hasta 2 veces más.",
                falla: "Si el primero sí había llegado, el dinero se puede regresar dos veces.", codigo: "ReembolsoClient.solicitar()" }
            ] }
          ] },
        { en: "dev", decision: "¿Reembolsos contestó?",
          simple: "Sin esa respuesta no se puede dar por aprobada la devolución.", codigo: "DevolucionService.resolver()",
          caminos: [
            { si: "Sí", condicion: "codigo = 202", pasos: [
              { de: "dev", a: "ped", corto: "Guarda aprobada", tabla: "DEVOLUCION", uso: "escribe",
                simple: "La devolución queda aprobada.", codigo: "DevolucionRepository.aprobar()" },
              { de: "dev", a: "inv", corto: "Avisa a inventario", cola: "devoluciones.aprobadas",
                simple: "Deja un mensaje para que inventario sume las unidades. No espera a que lo haga.",
                falla: "Si el mensaje no sale, el cliente recibe su dinero, pero los productos no vuelven a la venta.",
                codigo: "DevolucionPublisher.publicar()", logs: "cuando no se puede dejar el mensaje" }
            ] },
            { si: "No contestó", condicion: "FeignException", fin: "La devolución queda en trámite y alguien debe revisarla.", pasos: [
              { de: "dev", a: "ped", corto: "Guarda en trámite", tabla: "DEVOLUCION", uso: "escribe",
                simple: "Se guarda para no perder la solicitud.", codigo: "DevolucionRepository.dejarEnTramite()" },
              { de: "dev", a: "web", corto: "Avisa en trámite", respuesta: true,
                simple: "El cliente ve que su devolución está en trámite.", codigo: "DevolucionController.crear()" }
            ] }
          ] },
        { de: "dev", a: "web", corto: "Confirma", respuesta: true,
          simple: "El sistema responde que la devolución fue aprobada.", codigo: "DevolucionController.crear()" },
        { de: "web", a: "usuario", corto: "Muestra resultado", respuesta: true,
          simple: "El cliente ve que le van a regresar el dinero.", codigo: "devolucion.component" }
      ]
    }
  ],

  // Todas las tablas de los pasos, también las que tocan los otros módulos.
  tablas: [
    { base: "ped", tabla: "PEDIDO",     para: "Cada pedido, su estado y cuándo se entregó" },
    { base: "ped", tabla: "FESTIVO",    para: "Días festivos de cada año" },
    { base: "ped", tabla: "PAGO",       para: "Cuánto pagó el cliente por cada pedido" },
    { base: "ped", tabla: "DEVOLUCION", para: "Cada devolución y cómo va" },
    { base: "ped", tabla: "AUDITORIA",  para: "Quién pidió cada devolución y cuándo" },
    { base: "ped", tabla: "PARAMETRO",  para: "Valores que cambian el comportamiento sin tocar código" }
  ],

  servicios: [
    { nombre: "Pedir reembolso", ruta: "POST /v1/reembolsos", propiedad: "reembolsos.url", origen: "ws-{perfil}.properties" }
  ],

  parametros: [
    { nombre: "DIAS_DEVOLUCION", base: "ped", tabla: "PARAMETRO", valor: "30",
      formato: "Días hábiles, número entero", siEstaMal: "Falla al leerlo y nadie puede devolver.", controla: "Cuántos días hay para devolver un pedido",
      siCambia: "Si se baja, se rechazan devoluciones que antes se aceptaban.",
      cuando: "En cada devolución: el cambio es inmediato", codigo: "ParametroService.obtener()" }
  ],

  situacion: {
    funciona: ["Pedir la devolución desde el portal web", "Sumar las unidades sin hacer esperar al cliente"],
    falla:    ["Si reembolsos no contesta, la devolución queda en trámite hasta que alguien la revise"],
    falta:    ["Retomar sin ayuda las devoluciones que quedaron en trámite"],
    cuidado:  ["Inventario depende del formato del mensaje: cambiarlo obliga a actualizar los dos sistemas",
               "Los reintentos pueden regresar el dinero dos veces si reembolsos recibió el primero, pero no contestó",
               "Un festivo nuevo tarda hasta un día en contar, por la copia en memoria",
               "Si la petición llega mal armada no queda log: la causa solo se ve en la respuesta"]
  }
};
