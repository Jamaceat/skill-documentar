// Una línea por ficha, con su carpeta: "funcionalidades/cancelar-un-pedido".
// El resto del índice lo calcula indice.html.
var FICHAS = [
  "funcionalidades/ver-mis-pedidos",
  "funcionalidades/cancelar-un-pedido",
  "funcionalidades/devolver-un-pedido",
  "funcionalidades/solicitar-un-credito",
];

// Tablas ya clasificadas, para todo el proyecto: "BASE.TABLA". Lo decide una persona, no la IA.
var TABLAS = {
  parametricas: ["PEDIDOS.PARAMETRO", "CREDITOS.PARAMETRO", "EMPRESAS.CONFIGURACION"],
  otras: [
    "PEDIDOS.PEDIDO", "PEDIDOS.FESTIVO", "PEDIDOS.PAGO", "PEDIDOS.DEVOLUCION", "PEDIDOS.AUDITORIA","INVENTARIO.RESERVA",
    "CREDITOS.SOLICITUD", "EMPRESAS.EMPRESA", "EMPRESAS.SOLICITUD_EMPRESA",
  ],
};
