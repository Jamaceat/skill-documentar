// Formato y reglas: ../../REGLAS.md
// Ejemplo de módulo: va en modulos/pedidos/. Cada flujo es una parte que usan varias funcionalidades.
var FICHA = {
  nombre: "Módulo pedidos",
  resumen: "Guarda los pedidos y los entrega a los módulos que los necesitan.",
  estado: "verde",               // verde | amarillo | rojo
  estadoTexto: "Funciona bien",
  ficha: {
    "Último RQ o GP": "RQ-1180 Devoluciones en línea",   // se cambia a mano: escribe el nombre entre las comillas
    "Responsable": "Equipo de Pedidos",
    "Última revisión": "19/12/2026"
  },

  // Quien lo llama es siempre una pieza genérica: la página ya calcula quiénes son.
  piezas: [
    { id: "otro", nombre: "Quien lo llama", tipo: "persona" },
    { id: "pedm", nombre: "pedidos",        tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Busca los pedidos y los cancela" },
    { id: "cal",  nombre: "calendario",     tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Cuenta días hábiles", ficha: "modulos/calendario" },
    { id: "ped",  nombre: "PEDIDOS",        tipo: "base", tecnologia: "PostgreSQL" },
    { id: "inv",  nombre: "INVENTARIO",     tipo: "base", tecnologia: "Oracle" }
  ],

  flujos: [
    {
      nombre: "Consultar un pedido",
      para: "Entregar un pedido y cuántos días hábiles pasaron desde la entrega",
      inicia: "PedidoFacade.consultar()",
      pasos: [
        { de: "otro", a: "pedm", corto: "Pide un pedido",
          simple: "Otro módulo pide un pedido por su número.", codigo: "PedidoFacade.consultar()" },
        { de: "pedm", a: "ped", corto: "Busca el pedido", devuelve: "Datos del pedido", tabla: "PEDIDO", uso: "lee",
          simple: "El sistema lo busca en la base.", falla: "Si no existe, quien lo pidió recibe un error.", codigo: "PedidoRepository.buscar()" },
        { de: "pedm", a: "cal", corto: "Cuenta los días", devuelve: "Días hábiles", ver: "Contar días hábiles",
          simple: "Pide cuántos días hábiles pasaron desde la entrega.", codigo: "CalendarioService.contar()" },
        { de: "pedm", a: "otro", corto: "Entrega el pedido", respuesta: true,
          simple: "Devuelve el pedido, su estado y los días que pasaron.", codigo: "PedidoFacade.consultar()" }
      ]
    },
    // La usan una funcionalidad que empieza en este módulo (cancelar un pedido) y otra que lo llama desde pagos.
    // Aquí no se nombra a ninguna: las dos enlazan esta explicación.
    {
      nombre: "Cancelar y liberar productos",
      para: "Dejar un pedido cancelado y poner sus productos otra vez a la venta",
      inicia: "PedidoService.cancelar()",
      pasos: [
        { de: "otro", a: "pedm", corto: "Pide cancelar",
          simple: "Recibe el pedido y el motivo. Quien lo pide ya revisó que se pueda cancelar.", codigo: "PedidoService.cancelar()" },
        { de: "pedm", a: "ped", corto: "Marca cancelado", tabla: "PEDIDO", uso: "escribe",
          simple: "El pedido queda cancelado con su motivo.", codigo: "PedidoRepository.cancelar()" },
        { de: "pedm", a: "inv", corto: "Libera unidades", tabla: "RESERVA", uso: "escribe",
          simple: "Los productos vuelven a estar disponibles para todos.", codigo: "ReservaService.liberar()" },
        { de: "pedm", a: "otro", corto: "Confirma", respuesta: true,
          simple: "Responde que el pedido quedó cancelado.", codigo: "PedidoService.cancelar()" }
      ]
    }
  ],

  tablas: [
    { base: "ped", tabla: "PEDIDO",  para: "Cada pedido, su estado y cuándo se entregó" },
    { base: "inv", tabla: "RESERVA", para: "Unidades apartadas para cada pedido" }
  ],

  situacion: { funciona: ["Consultar un pedido desde otro módulo", "Cancelar un pedido y liberar sus productos"], cuidado: ["Si cambia lo que devuelve, hay que revisar a todos los que lo usan"] }
};
