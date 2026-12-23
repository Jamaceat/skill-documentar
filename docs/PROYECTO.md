# Lo que la IA debe saber de este proyecto

Lo escribe el equipo, a mano. La IA lo lee antes de documentar y nunca lo cambia sin permiso. Llena solo lo que sepas y borra lo que no uses: corto es mejor.

**Nunca pongas** contraseñas, IP, cadenas de conexión ni datos de clientes.

Los textos entre `<!--` y `-->` son ejemplos: la IA no los toma en cuenta.

## Bases de datos

| Base | Tecnología | Cómo se reconoce en el código | Qué guarda |
|---|---|---|---|

<!-- | PEDIDOS | Oracle | datasource "pedidosDS", paquete com.tienda.pedidos | Pedidos y devoluciones |
     | MAESTRA | SQL Server | la clase ClienteMaestroClient: parece un servicio, pero es una base | Clientes de toda la empresa | -->

## Servicios y colas

| Servicio | Cómo se reconoce en el código | Para qué sirve |
|---|---|---|

<!-- | reembolsos | ReembolsoClient, propiedad reembolsos.url | Regresa el dinero. Es de otro equipo | -->

## Módulos, microfrontends y repositorios

<!-- - `utils` es un módulo propio, no una librería: hay que entrar en él.
     - El front de pagos está en otro repositorio, mf-pagos, que no está abierto aquí. -->

## Palabras del negocio

<!-- - "Radicado": el número que recibe el cliente al hacer una solicitud.
     - "GP": gestión de problema. "RQ": requerimiento. -->

## Consejos

Dónde buscar, qué evitar y qué suele confundir.

<!-- - Los permisos los revisa PermisoAspect, con la anotación @Permiso.
     - El paquete `legacy` ya no se usa: no lo documentes.
     - Los errores se traducen en ApiExceptionHandler, del módulo comun. -->
