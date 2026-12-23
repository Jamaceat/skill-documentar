// Formato y reglas: ../../REGLAS.md
// Ejemplo de entrega: el back está documentado y el front falta por completar.
// También: pasa por el módulo utils, que usan otras funcionalidades. Igual se explica aquí, paso a paso.
var FICHA = {
  nombre: "Cancelar un pedido",
  resumen: "Permite que el cliente cancele un pedido que todavía no ha salido de la bodega.",
  estado: "amarillo",            // verde | amarillo | rojo
  estadoTexto: "Back listo, falta el front",
  ficha: {
    "Último RQ o GP": "GP-0087 Cancelación en línea",   // se cambia a mano: escribe el nombre entre las comillas
    "Quién la usa": "Clientes de la tienda",
    "Módulo": "pedidos",
    "Responsable": "Equipo de Pedidos",
    "Última revisión": "18/12/2026"
  },

  // tipo: persona | tarea | pantalla | app | back | base | externo
  piezas: [
    { id: "usuario", nombre: "Cliente",           tipo: "persona" },
    { id: "front",   nombre: "Front por definir", tipo: "pantalla", pendiente: "front" },
    { id: "back",    nombre: "pedidos",           tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Revisa si se puede cancelar, cancela el pedido y libera sus productos" },
    { id: "utils",   nombre: "utils",             tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Arma y envía el correo al cliente" },
    { id: "ped",     nombre: "PEDIDOS",           tipo: "base", tecnologia: "PostgreSQL" },
    { id: "inv",     nombre: "INVENTARIO",        tipo: "base", tecnologia: "Oracle" },
    { id: "correo",  nombre: "correos",           tipo: "externo", tecnologia: "REST" }
  ],

  pantallas: [],

  preguntas: [
    { para: "front", pregunta: "¿Se puede cancelar desde el portal web, desde la app o desde ambos? ¿Con qué botón?" },
    { para: "front", pregunta: "¿Qué ve el cliente si el pedido ya salió de la bodega (error 409)?" },
    { para: "front", pregunta: "¿Se pide confirmar antes de cancelar?" },
    { para: "negocio", pregunta: "¿Cómo se devuelve el dinero si el pedido ya estaba pagado?" }
  ],

  flujos: [
    {
      nombre: "Cancelar un pedido",
      para: "Anular el pedido y liberar sus productos",
      inicia: "Por confirmar",   // qué lo dispara lo sabe el front; el endpoint va en el paso
      envia: { motivo: "Ya no lo necesito" },
      ejemplo: { pedido: "PD-5521", estado: "CANCELADO" },
      errores: { 400: "La petición está mal armada o no trae motivo", 404: "El pedido no existe", 409: "El pedido ya salió de la bodega" },
      pasos: [
        { de: "usuario", a: "front", pendiente: "front" },
        { de: "front", a: "back", corto: "Pide cancelar", endpoint: "POST /pedidos/{id}/cancelacion",
          simple: "Se envía el pedido que se quiere cancelar y el motivo.", codigo: "CancelacionController.cancelar()" },
        { en: "back", corto: "Lee la petición", simple: "Revisa que lo enviado esté bien armado.", codigo: "CancelacionController.cancelar()", validaciones: [
            { si: "El JSON está mal escrito o vacío", responde: "400, sin detalle" },
            { si: "Falta el motivo", responde: "400, \"El motivo es obligatorio\"", codigo: "CancelacionRequest.motivo" } ] },
        { de: "back", a: "ped", corto: "Busca el pedido", devuelve: "Datos del pedido", tabla: "PEDIDO", uso: "lee",
          simple: "El sistema revisa en qué estado va el pedido.", codigo: "PedidoRepository.buscar()" },
        { en: "back", corto: "Revisa que exista", simple: "Sin pedido no hay nada que cancelar.", codigo: "CancelacionService.validar()",
          validaciones: [ { si: "El pedido no existe", responde: "404, \"Pedido no encontrado\"" } ] },
        { en: "back", decision: "¿Ya salió de la bodega?",
          simple: "Un pedido en camino no se puede cancelar.", codigo: "CancelacionService.validar()",
          caminos: [
            { si: "Sí", condicion: "estado = \"DESPACHADO\"", fin: "El pedido sigue su camino.", pasos: [
              { de: "back", a: "front", corto: "Avisa que no puede", respuesta: true,
                simple: "Responde 409: ya es tarde para cancelar.", codigo: "PedidoDespachadoException" }
            ] },
            { si: "No", condicion: "estado != \"DESPACHADO\"", pasos: [
              { de: "back", a: "ped", corto: "Marca cancelado", tabla: "PEDIDO", uso: "escribe",
                simple: "El pedido queda cancelado con su motivo.", codigo: "PedidoRepository.cancelar()" },
              { de: "back", a: "inv", corto: "Libera unidades", tabla: "RESERVA", uso: "escribe",
                simple: "Los productos vuelven a estar disponibles para todos.", codigo: "ReservaService.liberar()" },
              // otras funcionalidades también envían correos con utils: no importa, se explica aquí lo que hace en esta
              { de: "back", a: "utils", corto: "Pide el correo",
                simple: "Le pide a utils avisar al cliente que su pedido quedó cancelado.", codigo: "EmailService.enviar()" },
              { de: "utils", a: "correo", corto: "Envía el correo", devuelve: "Enviado o no", servicio: "Enviar correo",
                simple: "Arma el mensaje con la plantilla de cancelación y se lo entrega al sistema de correos.",
                falla: "El pedido queda cancelado, pero el cliente no recibe el correo.", codigo: "EmailClient.enviar()",
                logs: "cuando el sistema de correos falla, con el pedido" }
            ] }
          ] },
        { de: "back", a: "front", corto: "Confirma", respuesta: true,
          simple: "El sistema responde que el pedido quedó cancelado.", codigo: "CancelacionController.cancelar()" },
        { de: "front", a: "usuario", pendiente: "front", respuesta: true }
      ]
    }
  ],

  // Quién lee o escribe cada tabla se calcula solo desde los pasos.
  tablas: [
    { base: "ped", tabla: "PEDIDO",  para: "Cada pedido y su estado" },
    { base: "inv", tabla: "RESERVA", para: "Unidades apartadas para cada pedido" }
  ],

  servicios: [
    { nombre: "Enviar correo", ruta: "POST /v1/correos", propiedad: "correos.url", origen: "application.yml" }
  ],

  parametros: [],

  situacion: {
    funciona: ["Cancelar desde el back, con sus validaciones"],
    falla:    [],
    falta:    ["La pantalla para que el cliente pueda cancelar"],
    cuidado:  []
  },

  contrato: ""                   // enlace a Swagger / OpenAPI, si existe
};
