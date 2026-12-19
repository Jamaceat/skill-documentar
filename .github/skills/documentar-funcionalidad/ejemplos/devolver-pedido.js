// Formato y reglas: ../../REGLAS.md
// Ejemplo que pasa por otros módulos: dos tienen su propia ficha y uno (reembolsos) todavía no.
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

  // ficha: carpeta del módulo, si ya está documentado
  piezas: [
    { id: "usuario", nombre: "Cliente",      tipo: "persona" },
    { id: "web",     nombre: "Portal web",   tipo: "pantalla", tecnologia: "Angular", repositorio: "tienda-web" },
    { id: "dev",     nombre: "devoluciones", tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Recibe la devolución, la valida y coordina a los demás" },
    { id: "pedm",    nombre: "pedidos",      tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Entrega los datos del pedido", ficha: "modulos/pedidos" },
    { id: "reem",    nombre: "reembolsos",   tipo: "back", clase: "microservicio", tecnologia: "Spring Boot", repositorio: "reembolsos-api", para: "Regresa el dinero al cliente" },
    { id: "invm",    nombre: "inventario",   tipo: "back", clase: "microservicio", tecnologia: "Spring Boot", repositorio: "inventario-api", para: "Suma otra vez las unidades devueltas", ficha: "modulos/inventario" },
    { id: "ped",     nombre: "PEDIDOS",      tipo: "base", tecnologia: "PostgreSQL" }
  ],

  pantallas: [
    { en: "web", nombre: "Devolver pedido", ruta: "/pedidos/:id/devolucion", para: "Pedir la devolución y contar el motivo", codigo: "devolucion.component" }
  ],

  flujos: [
    {
      nombre: "Pedir una devolución",
      para: "Validar la devolución, pedir el reembolso y avisar a inventario",
      inicia: "POST /pedidos/{id}/devolucion",
      envia: { motivo: "Llegó dañado" },
      ejemplo: { devolucion: "DV-310", estado: "APROBADA" },
      campos: { estado: "APROBADA = ya se pidió el reembolso, EN_TRAMITE = el microservicio de reembolsos no contestó" },
      errores: { 404: "El pedido no existe", 409: "El pedido no se ha entregado", 422: "Ya pasó el plazo para devolver" },
      pasos: [
        { de: "usuario", a: "web", corto: "Pide devolver",
          simple: "El cliente entra a su pedido, escribe el motivo y confirma.", codigo: "devolucion.component" },
        { de: "web", a: "dev", corto: "Envía la solicitud",
          simple: "Se envían el pedido y el motivo.", codigo: "DevolucionController.crear()" },
        // ver: flujo de la ficha de ese módulo. Lo que hace por dentro no se repite aquí.
        { de: "dev", a: "pedm", corto: "Pide el pedido", devuelve: "Pedido y días pasados", ver: "Consultar un pedido",
          simple: "El módulo de devoluciones no lee los pedidos directamente: se los pide al módulo de pedidos, en la misma aplicación.", codigo: "PedidoFacade.consultar()" },
        { de: "dev", a: "ped", corto: "Lee el plazo", devuelve: "Días permitidos", tabla: "PARAMETRO", uso: "lee",
          simple: "El sistema mira cuántos días hay para devolver.", codigo: "ParametroService.obtener()", parametros: ["DIAS_DEVOLUCION"] },
        { en: "dev", corto: "Valida la devolución", simple: "El sistema revisa que el pedido se pueda devolver.", codigo: "DevolucionService.validar()",
          parametros: ["DIAS_DEVOLUCION"], validaciones: [
            { si: "El pedido no se ha entregado", responde: "409, \"Todavía no lo has recibido\"", codigo: "EntregaValidator.validar()" },
            { si: "Ya pasaron los días permitidos", responde: "422, \"El plazo terminó\"", codigo: "PlazoValidator.validar()" }
          ] },
        { de: "dev", a: "reem", corto: "Pide el reembolso", devuelve: "Reembolso aceptado", servicio: "Pedir reembolso",
          simple: "Aquí se sale de la aplicación: otro microservicio se encarga de regresar el dinero.",
          falla: "Si no contesta, no se sabe si alcanzó a recibirlo. La devolución queda en trámite.",
          codigo: "ReembolsoClient.solicitar()", logs: "cuando reembolsos falla o no contesta, con el pedido" },
        { en: "dev", decision: "¿Reembolsos contestó?",
          simple: "Sin esa respuesta no se puede dar por aprobada la devolución.", codigo: "DevolucionService.resolver()",
          caminos: [
            { si: "Sí", condicion: "codigo = 202", pasos: [
              { de: "dev", a: "ped", corto: "Guarda aprobada", tabla: "DEVOLUCION", uso: "escribe",
                simple: "La devolución queda aprobada.", codigo: "DevolucionRepository.aprobar()" },
              { de: "dev", a: "invm", corto: "Avisa a inventario", cola: "devoluciones.aprobadas", ver: "Sumar lo devuelto",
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

  // Solo las tablas que toca esta funcionalidad. Las de los otros módulos salen solas, de sus fichas.
  tablas: [
    { base: "ped", tabla: "DEVOLUCION", para: "Cada devolución y cómo va" },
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

  transversales: [ { nombre: "Sesión y permisos", ficha: "transversales/sesion-y-permisos" } ],

  situacion: {
    funciona: ["Pedir la devolución desde el portal web", "Sumar las unidades sin hacer esperar al cliente"],
    falla:    ["Si reembolsos no contesta, la devolución queda en trámite hasta que alguien la revise"],
    falta:    ["Reintentar solo las devoluciones en trámite"],
    cuidado:  ["Inventario depende del formato del mensaje: cambiarlo obliga a actualizar los dos microservicios"]
  }
};
