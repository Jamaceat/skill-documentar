// Formato y reglas: ../../REGLAS.md
var FICHA = {
  nombre: "Solicitud de crédito",
  resumen: "Permite que una persona o empresa pida un crédito desde la web y reciba una respuesta en el momento.",
  estado: "amarillo",            // verde | amarillo | rojo
  estadoTexto: "Funciona, con problemas conocidos",
  ficha: {
    "Último RQ o GP": "RQ-1024 Crédito para empresas",   // se cambia a mano: escribe el nombre entre las comillas
    "Quién la usa": "Clientes y asesores",
    "Módulo": "creditos",
    "Responsable": "Equipo de Créditos",
    "Última revisión": "18/12/2026"
  },

  // tipo: persona | tarea | pantalla | app | back | base | externo
  piezas: [
    { id: "usuario",  nombre: "Cliente",           tipo: "persona" },
    { id: "tarea",    nombre: "Tarea nocturna",    tipo: "tarea" },
    { id: "pantalla", nombre: "Web créditos",      tipo: "pantalla", tecnologia: "Angular",     repositorio: "creditos-web" },
    { id: "back",     nombre: "creditos",          tipo: "back",     clase: "modulo", tecnologia: "Spring Boot", repositorio: "creditos-api", para: "Recibe la solicitud, la valida y decide" },
    { id: "bd",       nombre: "CREDITOS",          tipo: "base",     tecnologia: "Oracle" },
    { id: "bdemp",    nombre: "EMPRESAS",          tipo: "base",     tecnologia: "SQL Server" },
    { id: "buro",     nombre: "Central de riesgo", tipo: "externo",  tecnologia: "REST" }
  ],

  pantallas: [
    { en: "pantalla", nombre: "Formulario de solicitud", ruta: "/creditos/nuevo",     para: "Pedir el crédito",            codigo: "solicitud-credito.component" },
    { en: "pantalla", nombre: "Resultado",               ruta: "/creditos/resultado", para: "Ver la decisión y el radicado", codigo: "resultado-credito.component" },
    { en: "pantalla", nombre: "Consulta",                ruta: "/creditos/consulta",  para: "Buscar una solicitud por radicado", codigo: "consulta-credito.component" }
  ],

  flujos: [
    {
      nombre: "Pedir un crédito",
      para: "Registrar una solicitud nueva y decidir si se aprueba",
      inicia: "Al pulsar \"Enviar\"",
      envia: { tipoCliente: "N", monto: 10000000, meses: 24 },
      errores: { 400: "La petición está mal armada, o el monto o el plazo no son válidos", 422: "El monto supera el máximo permitido" },
      ejemplo: { radicado: "CR-10293", estado: 2, cuota: 412500 },
      campos: { estado: "1 = pendiente, 2 = aprobado, 3 = rechazado", cuota: "Valor mensual en pesos, ya incluye seguro" },
      pasos: [
        { de: "usuario", a: "pantalla", corto: "Llena el formulario",
          simple: "El cliente escribe cuánto dinero necesita y a cuántos meses lo quiere pagar.",
          codigo: "solicitud-credito.component" },
        { de: "pantalla", a: "back", corto: "Envía solicitud", endpoint: "POST /creditos",
          simple: "La pantalla envía la solicitud al sistema.", codigo: "CreditoController.crear()" },
        { en: "back", corto: "Lee la petición", simple: "Revisa que lo enviado esté bien armado.", codigo: "CreditoController.crear()", validaciones: [
            { si: "El JSON está mal escrito o vacío", responde: "400, sin detalle" },
            { si: "El tipo de cliente no es N ni J", responde: "400, \"Tipo de cliente inválido\"", codigo: "CreditoRequest.tipoCliente" } ] },
        { de: "back", a: "bd", corto: "Lee el máximo", devuelve: "Monto máximo", tabla: "PARAMETRO", uso: "lee",
          simple: "El sistema revisa cuál es el monto máximo permitido.",
          codigo: "ParametroService.obtener()", parametros: ["MONTO_MAXIMO"] },
        { en: "back", corto: "Valida la solicitud", simple: "El sistema revisa que la solicitud esté completa y dentro de lo permitido.",
          codigo: "CreditoService.validar()", parametros: ["MONTO_MAXIMO"], logs: "solicitudes rechazadas y por qué",
          validaciones: [
            { si: "El monto es cero o negativo", responde: "400, \"Monto inválido\"", codigo: "MontoValidator.validar()" },
            { si: "El plazo no es de 6 a 60 meses", responde: "400, \"Plazo inválido\"", codigo: "PlazoValidator.validar()" },
            { si: "El monto supera el máximo permitido", responde: "422, \"Pide un monto menor\"", codigo: "CreditoService.validarMonto()" }
          ] },
        { de: "back", a: "buro", corto: "Consulta el puntaje", devuelve: "Puntaje del cliente",
          simple: "El sistema le pregunta a la central de riesgo si el cliente paga bien sus deudas.",
          falla: "Si la central no contesta a tiempo, la solicitud se guarda como pendiente y la retoma la tarea nocturna.",
          codigo: "BuroClient.consultarPuntaje()", parametros: ["buro.timeout"],
          servicio: "Consultar puntaje", logs: "cuando la central no contesta, con el radicado" },
        { en: "back", decision: "¿Cómo queda la solicitud?",
          simple: "El resultado depende de si la central contestó, del puntaje y del monto.",
          codigo: "CreditoService.decidir()", parametros: ["PUNTAJE_MINIMO"],
          reglas: { columnas: ["Central", "Puntaje", "Monto"], filas: [
            ["No contestó", "Cualquiera", "Cualquiera", "Pendiente"],
            ["Contestó", "Menor al mínimo", "Cualquiera", "Rechazada"],
            ["Contestó", "Desde el mínimo", "Hasta 20 millones", "Aprobada"],
            ["Contestó", "Desde el mínimo", "Más de 20 millones", "Pendiente"]
          ] },
          caminos: [ { si: "Aprobada", pasos: [] }, { si: "Rechazada", pasos: [] }, { si: "Pendiente", pasos: [] } ] },
        { en: "back", decision: "¿Quién pide el crédito?",
          simple: "Las personas y las empresas se guardan en bases de datos distintas.",
          codigo: "CreditoService.decidirYGuardar()",
          caminos: [
            { si: "Una persona", condicion: "tipoCliente = \"N\"", pasos: [
              { de: "back", a: "bd", corto: "Guarda solicitud", tabla: "SOLICITUD", uso: "escribe",
                simple: "La solicitud se guarda con su resultado.", codigo: "PersonaRepository.guardar()" }
            ] },
            { si: "Una empresa", condicion: "tipoCliente = \"J\"", pasos: [
              { de: "back", a: "bdemp", corto: "Busca la empresa", devuelve: "Datos de la empresa", tabla: "EMPRESA", uso: "lee",
                simple: "El sistema confirma que la empresa esté registrada y activa.",
                codigo: "EmpresaRepository.buscarPorNit()" },
              { de: "back", a: "bdemp", corto: "Guarda solicitud", devuelve: "Radicado", procedimiento: "dbo.GUARDAR_SOLICITUD",
                simple: "La solicitud se guarda con su resultado.", codigo: "EmpresaRepository.guardar()" }
            ] }
          ] },
        { de: "back", a: "pantalla", corto: "Devuelve resultado", respuesta: true,
          simple: "El sistema devuelve la decisión y un número de radicado.", codigo: "CreditoController.crear()" },
        { de: "pantalla", a: "usuario", corto: "Muestra radicado", respuesta: true,
          simple: "El cliente ve si fue aprobado y su número de radicado.", codigo: "resultado-credito.component" }
      ]
    },
    {
      nombre: "Consultar una solicitud",
      para: "Ver en qué va una solicitud ya creada",
      inicia: "Al escribir el radicado",
      envia: {},
      errores: { 404: "El radicado no existe" },
      ejemplo: { radicado: "CR-10293", estado: 1 },
      campos: { estado: "1 = pendiente, 2 = aprobado, 3 = rechazado" },
      pasos: [
        { de: "usuario", a: "pantalla", corto: "Escribe el radicado",
          simple: "El cliente escribe el número que recibió al pedir el crédito.", codigo: "consulta-credito.component" },
        { de: "pantalla", a: "back", corto: "Pide el estado", endpoint: "GET /creditos/{radicado}",
          simple: "La pantalla le pide al sistema los datos de esa solicitud.", codigo: "CreditoController.consultar()" },
        { en: "back", decision: "¿Cómo empieza el radicado?",
          simple: "Las primeras letras indican en qué base de datos buscar.", codigo: "ConsultaService.buscar()",
          caminos: [
            { si: "CR: es de una persona", condicion: "radicado.startsWith(\"CR\")", pasos: [
              { de: "back", a: "bd", corto: "Busca solicitud", devuelve: "Datos de la solicitud", tabla: "SOLICITUD", uso: "lee",
                simple: "Busca la solicitud entre las de personas.", codigo: "PersonaRepository.buscar()" }
            ] },
            { si: "EM: es de una empresa", condicion: "radicado.startsWith(\"EM\")", pasos: [
              { de: "back", a: "bdemp", corto: "Busca solicitud", devuelve: "Datos de la solicitud", tabla: "SOLICITUD_EMPRESA", uso: "lee",
                simple: "Busca la solicitud entre las de empresas.", codigo: "EmpresaRepository.buscar()" }
            ] }
          ] },
        { en: "back", corto: "Revisa que exista", simple: "Sin solicitud no hay estado que mostrar.", codigo: "ConsultaService.buscar()",
          validaciones: [ { si: "El radicado no existe o no empieza por CR ni EM", responde: "404, \"Solicitud no encontrada\"" } ] },
        { de: "back", a: "pantalla", corto: "Devuelve el estado", respuesta: true,
          simple: "El sistema devuelve el estado de la solicitud.", codigo: "CreditoController.consultar()" },
        { de: "pantalla", a: "usuario", corto: "Muestra el estado", respuesta: true,
          simple: "El cliente ve si está pendiente, aprobada o rechazada.", codigo: "consulta-credito.component" }
      ]
    },
    {
      nombre: "Retomar pendientes",
      para: "Resolver las solicitudes que quedaron sin respuesta de la central de riesgo",
      inicia: "Automático, 2:00 a. m.",
      pasos: [
        { de: "tarea", a: "back", corto: "Inicia el proceso",
          simple: "Cada madrugada el proceso arranca solo, sin que nadie lo pida.", codigo: "PendientesJob.ejecutar()", logs: "inicio de la tarea" },
        { de: "back", a: "bd", corto: "Busca pendientes", devuelve: "Lista de pendientes", tabla: "SOLICITUD", uso: "lee",
          simple: "Busca las solicitudes de personas que quedaron pendientes.", codigo: "PersonaRepository.pendientes()" },
        { de: "back", a: "buro", corto: "Consulta el puntaje", devuelve: "Puntaje del cliente",
          simple: "Vuelve a preguntarle a la central de riesgo por cada cliente.",
          falla: "La solicitud sigue pendiente y se intenta otra vez la noche siguiente.",
          codigo: "BuroClient.consultarPuntaje()", parametros: ["buro.timeout"], servicio: "Consultar puntaje" },
        { en: "back", decision: "¿La central contestó?",
          simple: "Depende de si la central de riesgo ya está disponible.", codigo: "PendientesJob.procesar()",
          caminos: [
            { si: "Sí", condicion: "respuesta != null", pasos: [
              { de: "back", a: "bd", corto: "Actualiza estado", tabla: "SOLICITUD", uso: "escribe",
                simple: "Aprueba o rechaza la solicitud y guarda el resultado.",
                codigo: "PersonaRepository.actualizar()", parametros: ["PUNTAJE_MINIMO"] }
            ] },
            { si: "No", condicion: "respuesta == null", pasos: [], fin: "Queda pendiente y se intenta de nuevo la noche siguiente." }
          ] }
      ]
    }
  ],

  // Quién lee o escribe cada tabla se calcula solo desde los pasos.
  tablas: [
    { base: "bd",    tabla: "SOLICITUD",         para: "Solicitudes de personas y su resultado" },
    { base: "bd",    tabla: "PARAMETRO",         para: "Valores que cambian el comportamiento sin tocar código" },
    { base: "bdemp", tabla: "EMPRESA",           para: "Empresas registradas" },
    { base: "bdemp", tabla: "SOLICITUD_EMPRESA", para: "Solicitudes de empresas y su resultado" },
    { base: "bdemp", tabla: "CONFIGURACION",     para: "Reglas para aprobar, que se leen al arrancar" }
  ],

  servicios: [
    { nombre: "Consultar puntaje", ruta: "POST /v1/ejemplo", propiedad: "buro.url", origen: "ws-{perfil}.properties" }
  ],

  parametros: [
    { nombre: "MONTO_MAXIMO", base: "bd", tabla: "PARAMETRO", filtro: "MODULO = 'CREDITOS'", valor: "50000000",
      formato: "Solo números enteros, en pesos, sin puntos ni símbolos", siEstaMal: "Falla al leerlo y nadie puede pedir créditos.", controla: "Lo máximo que se puede pedir",
      siCambia: "Si se baja, se rechazan solicitudes que hoy pasan.",
      cuando: "En cada solicitud: el cambio es inmediato", codigo: "ParametroService.obtener()" },
    { nombre: "PUNTAJE_MINIMO", base: "bdemp", tabla: "CONFIGURACION", valor: "650",
      formato: "Número entero de 0 a 1000", siEstaMal: "El sistema no arranca [?]", controla: "Desde qué puntaje se aprueba",
      siCambia: "Si se sube, se aprueban menos créditos.",
      cuando: "Al arrancar: hay que reiniciar", codigo: "ReglasConfig.cargar()" },
    { nombre: "buro.timeout", origen: "application.yml",
      formato: "Segundos, número entero", siEstaMal: "El sistema no arranca.", controla: "Segundos que se espera a la central de riesgo",
      siCambia: "Si se sube, hay menos pendientes pero el cliente espera más.",
      cuando: "Al arrancar: hay que reiniciar", codigo: "BuroClient.init()" }
  ],

  situacion: {
    funciona: ["Pedir un crédito de principio a fin", "Consultar una solicitud por su radicado"],
    falla:    ["Si el cliente hace doble clic en Enviar, se crean dos solicitudes"],
    falta:    ["La tarea nocturna todavía no retoma solicitudes de empresas"],
    cuidado:  ["Reportes lee directamente la tabla SOLICITUD: cambiar sus columnas lo daña [?]"]
  },

  contrato: ""                   // enlace a Swagger / OpenAPI, si existe
};
