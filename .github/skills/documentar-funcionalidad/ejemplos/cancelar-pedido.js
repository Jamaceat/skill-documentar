// Formato y reglas: ../../REGLAS.md
// Ejemplo de entrega: el back está documentado y el front falta por completar.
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
    { id: "front",   nombre: "Front por definir", tipo: "pantalla" },
    { id: "back",    nombre: "pedidos",           tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Cancela el pedido y libera sus productos" },
    { id: "ped",     nombre: "PEDIDOS",           tipo: "base", tecnologia: "PostgreSQL" },
    { id: "inv",     nombre: "INVENTARIO",        tipo: "base", tecnologia: "Oracle" }
  ],

  pantallas: [],

  preguntas: [
    { para: "front", pregunta: "¿Se puede cancelar desde el portal web, desde la app o desde ambos?" },
    { para: "front", pregunta: "¿Qué ve el cliente si el pedido ya salió de la bodega (error 409)?" },
    { para: "front", pregunta: "¿Se pide confirmar antes de cancelar?" },
    { para: "negocio", pregunta: "¿Cómo se devuelve el dinero si el pedido ya estaba pagado?" }
  ],

  flujos: [
    {
      nombre: "Cancelar un pedido",
      para: "Anular el pedido y liberar sus productos",
      inicia: "POST /pedidos/{id}/cancelacion",
      envia: { motivo: "Ya no lo necesito" },
      ejemplo: { pedido: "PD-5521", estado: "CANCELADO" },
      errores: { 404: "El pedido no existe", 409: "El pedido ya salió de la bodega" },
      pasos: [
        { de: "usuario", a: "front", pendiente: "front" },
        { de: "front", a: "back", corto: "Pide cancelar",
          simple: "Se envía el pedido que se quiere cancelar y el motivo.", codigo: "CancelacionController.cancelar()" },
        { de: "back", a: "ped", corto: "Busca el pedido", devuelve: "Datos del pedido", tabla: "PEDIDO", uso: "lee",
          simple: "El sistema revisa en qué estado va el pedido.", codigo: "PedidoRepository.buscar()" },
        { en: "back", decision: "¿Ya salió de la bodega?",
          simple: "Un pedido en camino no se puede cancelar.", codigo: "CancelacionService.validar()",
          caminos: [
            { si: "Sí", condicion: "estado = \"DESPACHADO\"", fin: "El pedido sigue su camino.", pasos: [
              { de: "back", a: "front", corto: "Avisa que no puede", respuesta: true,
                simple: "El sistema responde que ya es tarde para cancelar.", codigo: "PedidoDespachadoException" }
            ] },
            { si: "No", condicion: "estado != \"DESPACHADO\"", pasos: [
              { de: "back", a: "ped", corto: "Marca cancelado", tabla: "PEDIDO", uso: "escribe",
                simple: "El pedido queda cancelado con su motivo.", codigo: "PedidoRepository.cancelar()" },
              { de: "back", a: "inv", corto: "Libera unidades", tabla: "RESERVA", uso: "escribe",
                simple: "Los productos vuelven a estar disponibles.", codigo: "ReservaService.liberar()" }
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

  parametros: [],

  situacion: {
    funciona: ["Cancelar desde el back, con sus validaciones"],
    falla:    [],
    falta:    ["La pantalla para que el cliente pueda cancelar"],
    cuidado:  []
  },

  contrato: ""                   // enlace a Swagger / OpenAPI, si existe
};
