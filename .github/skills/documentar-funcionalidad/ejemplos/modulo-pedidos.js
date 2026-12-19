// Formato y reglas: ../../REGLAS.md
// Ejemplo de módulo: va en modulos/pedidos/. Cada flujo es algo que ofrece a los demás.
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
    { id: "pedm", nombre: "pedidos",        tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Busca el pedido y arma la respuesta" },
    { id: "cal",  nombre: "calendario",     tipo: "back", clase: "modulo", tecnologia: "Spring Boot", repositorio: "tienda-core", para: "Cuenta días hábiles", ficha: "modulos/calendario" },
    { id: "ped",  nombre: "PEDIDOS",        tipo: "base", tecnologia: "PostgreSQL" }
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
    }
  ],

  tablas: [ { base: "ped", tabla: "PEDIDO", para: "Cada pedido, su estado y cuándo se entregó" } ],

  situacion: { funciona: ["Consultar un pedido desde otro módulo"], cuidado: ["Si cambia lo que devuelve, hay que revisar a todos los que lo usan"] }
};
