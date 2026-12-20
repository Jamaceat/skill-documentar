// Formato y reglas: ../../REGLAS.md
// Ejemplo hecho desde un proyecto que es solo front, con microfrontends. El back no se ve: queda pendiente.
var FICHA = {
  nombre: "Ver mis pedidos",
  resumen: "Muestra al cliente la lista de sus pedidos y el detalle del que elija.",
  estado: "amarillo",            // verde | amarillo | rojo
  estadoTexto: "Front listo, falta el back",
  ficha: {
    "Último RQ o GP": "RQ-1210 Nueva lista de pedidos",   // se cambia a mano: escribe el nombre entre las comillas
    "Quién la usa": "Clientes de la tienda",
    "Módulo": "mf-pedidos",
    "Responsable": "Equipo Web",
    "Última revisión": "19/12/2026"
  },

  // Cada microfrontend es una pieza, con su nombre real. La aplicación que los carga también.
  piezas: [
    { id: "usuario", nombre: "Cliente",          tipo: "persona" },
    { id: "shell",   nombre: "tienda-shell",     tipo: "pantalla", tecnologia: "Angular", repositorio: "tienda-shell" },
    { id: "lista",   nombre: "mf-pedidos",       tipo: "pantalla", tecnologia: "Angular", repositorio: "mf-pedidos" },
    { id: "detalle", nombre: "mf-detalle",       tipo: "pantalla", tecnologia: "Angular", repositorio: "mf-detalle" },
    { id: "back",    nombre: "Back por definir", tipo: "back", pendiente: "back" }
  ],

  pantallas: [
    { en: "shell",   nombre: "Menú",               ruta: "/",            para: "Entrar a cada sección", codigo: "menu.component" },
    { en: "lista",   nombre: "Mis pedidos",        ruta: "/pedidos",     para: "Ver la lista y elegir uno", codigo: "lista.component" },
    { en: "detalle", nombre: "Detalle del pedido", ruta: "/pedidos/:id", para: "Ver los productos y el estado de un pedido", codigo: "detalle.component" }
  ],

  preguntas: [
    { para: "back", pregunta: "¿GET /pedidos trae todos los pedidos o solo los más recientes?" },
    { para: "back", pregunta: "¿Qué responde GET /pedidos/{id} si el pedido es de otra persona?" }
  ],

  flujos: [
    {
      nombre: "Abrir la lista",
      para: "Cargar el microfrontend de pedidos y mostrar los del cliente",
      inicia: "Al entrar a la pantalla",
      envia: {},
      ejemplo: { pedidos: [ { id: "PD-5521", fecha: "2026-12-10", estado: "ENTREGADO" } ] },   // sale del modelo del front
      pasos: [
        { de: "usuario", a: "shell", corto: "Abre Mis pedidos",
          simple: "El cliente pulsa \"Mis pedidos\" en el menú.", codigo: "menu.component.abrir()" },
        // un microfrontend carga a otro
        { de: "shell", a: "lista", corto: "Carga mf-pedidos",
          simple: "La aplicación principal descarga el microfrontend de pedidos y lo muestra.",
          falla: "Si no se puede descargar, el cliente ve \"Sección no disponible\" y el resto de la página sigue funcionando.",
          codigo: "loadRemoteModule(\"mf-pedidos\")" },
        { de: "lista", a: "lista", corto: "Prepara la lista",
          simple: "Muestra \"Cargando\" y deja la lista vacía.", codigo: "lista.component.ngOnInit()" },
        // como el back no se ve, el codigo es el del front que hace la llamada
        { de: "lista", a: "back", corto: "Pide los pedidos", endpoint: "GET /pedidos",
          simple: "Pide los pedidos del cliente que inició sesión.", codigo: "PedidosApi.listar()" },
        { de: "back", a: "back", pendiente: "back" },
        { de: "back", a: "lista", corto: "Entrega la lista", respuesta: true,
          simple: "Responde los pedidos del cliente." },
        { en: "lista", decision: "¿Qué llegó?", simple: "La pantalla cambia según la respuesta.", codigo: "lista.component.cargar()",
          caminos: [
            { si: "Hay pedidos", condicion: "pedidos.length > 0", pasos: [
              { de: "lista", a: "usuario", corto: "Muestra la lista", respuesta: true,
                simple: "El cliente ve sus pedidos, del más nuevo al más viejo.", codigo: "lista.component" }
            ] },
            { si: "No hay pedidos", condicion: "pedidos.length = 0", pasos: [
              { de: "lista", a: "usuario", corto: "Invita a comprar", respuesta: true,
                simple: "El cliente ve que no tiene pedidos y un botón para ir a la tienda.", codigo: "lista.component" }
            ] },
            { si: "Hubo un error", condicion: "subscribe: error", fin: "El cliente puede pulsar \"Reintentar\".", pasos: [
              { de: "lista", a: "usuario", corto: "Muestra el error", respuesta: true,
                simple: "El cliente ve que no se pudieron cargar sus pedidos.", codigo: "lista.component" }
            ] }
          ] }
      ]
    },
    {
      nombre: "Ver el detalle",
      para: "Pasar de la lista al detalle, que está en otro microfrontend",
      inicia: "Al elegir un pedido",
      envia: {},
      ejemplo: { id: "PD-5521", estado: "ENTREGADO", productos: ["Audífonos"] },
      pasos: [
        { de: "usuario", a: "lista", corto: "Elige un pedido",
          simple: "El cliente pulsa un pedido de la lista.", codigo: "lista.component.elegir()" },
        // cómo se comunican: evento, ruta, servicio compartido o datos en el navegador
        { de: "lista", a: "shell", corto: "Avisa cuál eligió",
          simple: "La lista no abre el detalle: le avisa a la aplicación principal con el evento \"pedido-elegido\".", codigo: "CustomEvent(\"pedido-elegido\")" },
        { de: "shell", a: "detalle", corto: "Carga mf-detalle",
          simple: "La aplicación principal cambia la dirección y carga el microfrontend del detalle.",
          falla: "Si no se puede descargar, el cliente ve \"Sección no disponible\".", codigo: "loadRemoteModule(\"mf-detalle\")" },
        { de: "detalle", a: "detalle", corto: "Toma el número",
          simple: "Lee el número del pedido de la dirección y muestra \"Cargando\".", codigo: "detalle.component.ngOnInit()" },
        { de: "detalle", a: "back", corto: "Pide el detalle", endpoint: "GET /pedidos/{id}",
          simple: "Pide los productos y el estado de ese pedido.", codigo: "PedidosApi.obtener()" },
        { de: "back", a: "back", pendiente: "back" },
        { de: "back", a: "detalle", corto: "Entrega el detalle", respuesta: true,
          simple: "Responde los datos del pedido." },
        { de: "detalle", a: "usuario", corto: "Muestra el detalle", respuesta: true,
          simple: "El cliente ve los productos y el estado.", codigo: "detalle.component" }
      ]
    }
  ],

  transversales: [ { nombre: "Sesión y permisos", ficha: "transversales/sesion-y-permisos" } ],

  situacion: {
    funciona: ["Ver la lista y el detalle", "Si un microfrontend no carga, el resto de la página sigue funcionando"],
    falta:    ["Documentar el back"],
    cuidado:  ["El evento \"pedido-elegido\" lo usan dos microfrontends: si cambia, hay que publicar los dos"]
  }
};
