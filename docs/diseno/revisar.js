/* Revisa los datos de una ficha en el navegador. Va antes de datos.js:
   al declarar FICHA aquí, una ficha mal escrita no daña la lectura de las demás. */
var FICHA, FICHAS, TABLAS;

(() => {
  const TIPOS = ["persona", "tarea", "pantalla", "app", "back", "base", "externo"];
  const CAPAS = {pantalla: "Front", app: "App", back: "Back", base: "Base de datos"};
  const EQUIPOS = ["front", "app", "back", "base", "negocio"];
  const unicos = a => [...new Set(a)];
  const esc = t => String(t).replace(/[&<>]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"}[c]));

  /* Lee el datos.js de otra ficha. Van de una en una porque todas usan la misma variable. */
  let turno = Promise.resolve();
  window.leerFicha = (id, raiz = "") => turno = turno.then(() => new Promise(listo => {
    FICHA = undefined;
    const s = document.createElement("script");
    s.src = `${raiz}${id}/datos.js`;
    s.onload = s.onerror = () => { s.remove(); listo(FICHA); };
    document.body.append(s);
  }));

  // todos los pasos en una sola lista, con el mismo número que muestra la página: 6, 6B.2...
  const aplanar = (pasos, pre = "") => (pasos || []).flatMap((p, i) => [{...p, num: pre + (i + 1)},
    ...(p.caminos || []).flatMap((c, k) => aplanar(c.pasos, `${pre}${i + 1}${String.fromCharCode(65 + k)}.`))]);
  /* Cómo empieza un flujo, igual en la ficha y en el índice: [qué lo dispara, ...endpoints que llama].
     El endpoint sale de los pasos. Con varios microfrontends dice en cuál empieza. */
  const INICIOS = ["Al entrar a la pantalla", "Al pulsar ", "Al elegir ", "Al escribir ", "Al recibir el evento ", "Al llegar un mensaje a ", "Automático, ", "Cuando lo llama ", "Desde ", "Por confirmar"];
  window.inicioDe = (F, fl) => {
    const pantallas = F.piezas.filter(p => p.tipo === "pantalla"), en = pantallas.length > 1 && pantallas.find(p => [fl.pasos[0]?.de, fl.pasos[0]?.a].includes(p.id));
    return [(fl.inicia || "Por confirmar") + (en ? `, en ${en.nombre}` : ""), ...unicos(aplanar(fl.pasos).map(p => p.endpoint).filter(Boolean))];
  };
  window.pintarEndpoints = ([cuando, primero, ...mas]) => primero ? `<code>${esc(primero)}</code>${mas.length ? ` <span title="${esc(mas.join(", ")).replace(/"/g, "&quot;")}">+${mas.length} más</span>` : ""}`
    : /^Desde /.test(cuando) ? "" : "Sin endpoint";
  /* Cada ficha cuenta su funcionalidad completa, sin enlaces a otras: un mismo método puede estar en varias.
     Esto encuentra dónde más está cada paso, para cambiarlo en todas. fichas = {"funcionalidades/x": datos} */
  window.compararFichas = fichas => {
    const lugares = new Map(), repetidos = [];
    for (const [id, F] of Object.entries(fichas)) for (const fl of F?.flujos || []) for (const p of aplanar(fl.pasos)) {
      if (!p.codigo || p.respuesta) continue;
      if (!lugares.has(p.codigo)) lugares.set(p.codigo, []);
      lugares.get(p.codigo).push({id, ficha: F.nombre, flujo: fl.nombre, num: p.num});
    }
    // el mismo endpoint en dos fichas y una con una capa pendiente: la otra puede completarla, o quizá cada equipo hizo su ficha
    const rutaDe = t => /^[A-Z]+ \//.test(t || "") ? t.replace(/\{[^}]*\}/g, "{}") : "", visto = new Map();
    const pendiente = id => JSON.stringify(fichas[id] || {}).includes('"pendiente":');
    for (const [id, F] of Object.entries(fichas)) for (const fl of F?.flujos || [])
      unicos(aplanar(fl.pasos).map(p => p.endpoint).map(rutaDe).filter(Boolean)).forEach(r => {
        const otro = visto.get(r);
        if (!otro) visto.set(r, id);
        else if (otro !== id && (pendiente(otro) || pendiente(id))) repetidos.push({id, mensaje: `"${fl.nombre}": ${r} también está en ${otro}, y a una le falta una capa; complétala con lo que dice la otra o, si es la misma funcionalidad, únelas en una sola ficha`});
      });
    // en qué otras fichas está el mismo método: uno por flujo, con el primer paso donde sale
    const tambien = (id, codigo) => (lugares.get(codigo) || []).filter((l, i, a) => l.id !== id && a.findIndex(m => m.id === l.id && m.flujo === l.flujo) === i);
    return {repetidos, tambien};
  };

  /* Devuelve errores, avisos, pendientes y la entrada para el índice (null si no se puede leer). */
  window.revisarFicha = (F, id) => {
    const errores = new Set(), avisos = new Set(), pendientes = new Set();   // Set: un paso se revisa una vez por canal
    const mal = m => { errores.add(m); }, ojo = m => { avisos.add(m); };
    const carpetas = FICHAS || [];
    let entrada = null;
    if (!/^funcionalidades\//.test(id)) mal(`"${id}" debe estar en funcionalidades/: no hay fichas de módulos ni transversales`);
    if (!carpetas.includes(id)) mal(`falta "${id}" en indice.js; sin eso no sale en el índice`);
    try { entrada = revisar(); } catch (e) { mal(e.message); }
    return {id, errores: [...errores], avisos: [...avisos], pendientes: [...pendientes], entrada};

    function revisar() {
      if (!F) throw Error('no se pudo leer datos.js: no existe, tiene un error de escritura o no empieza con "var FICHA = {". Ábrelo en VS Code: marca el error en rojo');
      for (const k of ["pantallas", "tablas", "parametros"]) F[k] ??= [];      // las listas que no aplican se pueden omitir
      F.situacion ??= {};
      const faltan = ["nombre", "resumen", "estadoTexto", "ficha", "piezas", "flujos"].filter(k => !F[k]);
      if (faltan.length) throw Error(`falta ${faltan.map(k => `"${k}"`).join(", ")}`);
      if (!F.flujos.length) throw Error('"flujos" está vacío; necesita al menos uno');
      const fuente = JSON.stringify(F);
      if (!["verde", "amarillo", "rojo"].includes(F.estado)) mal(`estado "${F.estado}" no es verde, amarillo ni rojo`);
      F.piezas.forEach(p => TIPOS.includes(p.tipo) || mal(`la pieza "${p.id}" tiene un tipo desconocido: ${p.tipo}`));
      // pieza por definir: dice qué equipo debe confirmarla y se pinta distinta
      F.piezas.filter(p => p.pendiente && !EQUIPOS.includes(p.pendiente)).forEach(p => mal(`la pieza "${p.id}": "pendiente" debe ser ${EQUIPOS.join(", ")}`));
      F.piezas.filter(p => /por definir/i.test(p.nombre) && !p.pendiente).forEach(p => mal(`la pieza "${p.id}" está por definir; agrega pendiente con el equipo que debe confirmarla: ${EQUIPOS.join(", ")}`));
      const pieza = k => F.piezas.find(p => p.id === k);
      const backs = F.piezas.filter(p => p.tipo === "back");
      F.piezas.filter(p => p.clase && (p.tipo !== "back" || p.clase !== "modulo")).forEach(p => mal(p.clase === "microservicio"
        ? `la pieza "${p.id}": un microservicio no es un módulo; si se le llama por REST, SOAP o cola, usa tipo "externo" y quita "clase"` : `la pieza "${p.id}": "clase" solo va en piezas de tipo back y es "modulo"`));
      if (backs.length > 1) backs.filter(p => !p.clase).forEach(p => ojo(`la pieza "${p.id}": hay varias de tipo back; si es un módulo del proyecto agrega clase: "modulo", y si es otro sistema usa tipo "externo"`));
      F.piezas.filter(p => p.ficha).forEach(p => mal(`la pieza "${p.id}" tiene "ficha", que ya no se usa: lo que hace en esta funcionalidad se explica aquí, paso a paso`));
      // lo que llega por un datasource es una base, no un servicio
      F.piezas.filter(p => p.tipo === "externo" && /oracle|postgres|sql ?server|mysql|mariadb|db2|sybase|informix|mongo|jdbc|base de datos/i.test(p.tecnologia))
        .forEach(p => mal(`la pieza "${p.id}" es un servicio, pero su tecnología es de base de datos (${p.tecnologia}); usa tipo "base", con "tabla" y "uso" en sus pasos`));
      (F.servicios || []).filter(v => /datasource|jdbc|jndi/i.test(`${v.propiedad} ${v.url} ${v.ruta}`))
        .forEach(v => mal(`el servicio "${v.nombre}" sale de un datasource: es una base de datos; quítalo de "servicios" y usa una pieza de tipo base`));
      const tablas = [], parametros = [], externos = [], equipos = [];
      F.piezas.filter(p => EQUIPOS.includes(p.pendiente)).forEach(p => { equipos.push(p.pendiente); pendientes.add(`por definir, para ${p.pendiente}: la pieza "${p.nombre}"`); });
      const {parametricas = [], otras = []} = TABLAS || {}, porClasificar = new Set();
      const clasificar = nombre => parametricas.includes(nombre) || otras.includes(nombre) || porClasificar.add(nombre);
      const servicios = F.servicios || [], usados = new Set();
      servicios.forEach(v => {
        if (!v.nombre || !v.ruta) mal(`el servicio "${v.nombre || v.ruta}" necesita "nombre" y "ruta"`);
        if (!v.propiedad) { if (!v.url) ojo(`el servicio "${v.nombre}" no dice qué propiedad define su dirección`); }
        else if (v.url) ojo(`el servicio "${v.nombre}" tiene "url" y "propiedad"; quita "url", porque depende del perfil`);
      });
      servicios.filter(v => v.propiedad && !v.origen).forEach(v => ojo(`el servicio "${v.nombre}" no dice en qué archivo está su propiedad; agrega "origen"`));
      [...servicios, ...F.parametros].filter(x => /-(dev|des|desarrollo|local|qa|test|pruebas|uat|pre|prod|produccion)\.(ya?ml|properties)/i.test(x.origen))
        .forEach(x => ojo(`"${x.nombre}": "origen" nombra un solo perfil (${x.origen}); escribe {perfil} en su lugar`));
      if (F.transversales) mal('"transversales" ya no se usa: si un filtro, aspecto o interceptor cambia lo que pasa aquí, va como un paso o una validación del flujo');
      (F.preguntas || []).forEach(p => {
        if (!EQUIPOS.includes(p.para) || !p.pregunta) return mal(`cada pregunta necesita "pregunta" y "para": ${EQUIPOS.join(", ")}`);
        equipos.push(p.para);
        pendientes.add(`pregunta para ${p.para}: ${p.pregunta}`);
      });
      if (/\bpaso \d/i.test(fuente)) ojo("un texto menciona un número de paso; cambia si se agregan pasos, mejor nómbralo");
      const esFront = k => ["pantalla", "app"].includes(pieza(k)?.tipo);
      F.pantallas.forEach(p => esFront(p.en) || mal(`la pantalla "${p.nombre}" está en "${p.en}", que no es una pieza de tipo pantalla o app`));

      for (const fl of F.flujos) {
        if (/^(GET|POST|PUT|PATCH|DELETE) /.test(fl.inicia)) mal(`"${fl.nombre}": "inicia" dice qué lo dispara, no el endpoint; pon endpoint: "${fl.inicia}" en el paso que llama al back y en "inicia" algo como: Al pulsar "Guardar"`);
        else if (!INICIOS.some(t => fl.inicia?.startsWith(t))) mal(`"${fl.nombre}": "inicia" (${fl.inicia}) debe empezar por: ${INICIOS.map(t => t.trim()).join(" | ")}`);
        else if (/^Por confirmar/.test(fl.inicia) && !F.preguntas?.length) ojo(`"${fl.nombre}": no se sabe qué lo dispara; agrega una pregunta para quien lo sepa`);
        // los ejemplos son cortos: un archivo se describe y de una lista basta un elemento
        const largo = (v, donde) => {
          if (typeof v === "string" && v.length > 200) ojo(`${donde} tiene un texto de ${v.length} letras; si es un archivo, descríbelo: "(archivo PDF, en Base64)"`);
          if (Array.isArray(v) && v.length > 3) ojo(`${donde} tiene una lista de ${v.length} elementos; deja uno`);
          if (v && typeof v === "object") Object.entries(Array.isArray(v) ? v.slice(0, 1) : v).forEach(([k, x]) => largo(x, Array.isArray(v) ? donde : `${donde}.${k}`));
        };
        for (const k of ["envia", "ejemplo"]) largo(fl[k], `"${fl.nombre}": ${k}`);
      }

      for (const fl of F.flujos) for (const canal of fl.canales || [null]) {
        if (!fl.pasos?.length) { mal(`"${fl.nombre}": no tiene pasos`); continue; }
        if (canal && !esFront(canal)) { mal(`"${fl.nombre}": el canal "${canal}" no es una pieza de tipo pantalla o app`); continue; }
        const usadas = new Set();
        let cuantos = 0;
        const usa = (k, num) => { usadas.add(k); if (!pieza(k)) mal(`"${fl.nombre}", paso ${num}: la pieza "${k}" no existe`); };
        const recorrer = (pasos, pre, prof) => pasos.forEach((crudo, i) => {
          const num = pre + (i + 1), donde = `"${fl.nombre}", paso ${num}`;
          if (crudo.solo && !fl.canales?.includes(crudo.solo)) mal(`${donde}: "solo" apunta a "${crudo.solo}", que no está en "canales"`);
          if (crudo.solo && crudo.solo !== canal) return;
          const p = {...crudo, ...(canal && crudo[canal])};
          if (canal) for (const k of ["de", "a", "en"]) if (p[k] === "canal") p[k] = canal;
          cuantos++;
          if (p.pendiente) {
            if (!EQUIPOS.includes(p.pendiente)) mal(`${donde}: "pendiente" debe ser ${EQUIPOS.join(", ")}`);
            equipos.push(p.pendiente);
            pendientes.add(`por completar, para ${p.pendiente}: ${donde}`);
            p.corto ??= "Por documentar";
            p.simple ??= "Por documentar";
          }
          if (!p.simple) mal(`${donde}: falta "simple"`);
          parametros.push(...(p.parametros || []));
          if (p.logs && (typeof p.logs !== "string" || p.logs.length > 60)) ojo(`${donde}: "logs" debe ser un texto de máximo 60 letras`);
          if (p.validaciones) {
            usa(p.en, num);
            if (!p.corto) mal(`${donde}: falta "corto"`);
            if (p.caminos) mal(`${donde}: usa "validaciones" o "caminos", no los dos`);
            if (!p.validaciones.length) mal(`${donde}: "validaciones" está vacío`);
            if (p.validaciones.some(v => !v.si || !v.responde)) mal(`${donde}: cada validación necesita "si" y "responde"`);
            return;
          }
          if (p.reglas) {
            const {columnas = [], filas = []} = p.reglas, salidas = (p.caminos || []).map(c => c.si);
            if (!columnas.length || !filas.length) mal(`${donde}: "reglas" necesita "columnas" y "filas"`);
            if (filas.some(r => r.length !== columnas.length + 1)) mal(`${donde}: cada fila de "reglas" lleva un valor por columna y al final el resultado`);
            filas.filter(r => !salidas.includes(r.at(-1))).forEach(r => mal(`${donde}: el resultado "${r.at(-1)}" de "reglas" no es el "si" de ningún camino`));
            salidas.filter(x => !filas.some(r => r.at(-1) === x)).forEach(x => ojo(`${donde}: ninguna regla lleva al camino "${x}"`));
          }
          if (p.caminos) {
            usa(p.en, num);
            if (!p.decision) mal(`${donde}: falta "decision"`);
            if (p.caminos.length < 2) mal(`${donde}: una condición necesita al menos dos caminos`);
            if (prof === 2) ojo(`${donde}: más de dos condiciones una dentro de otra; conviene usar "reglas" u otro flujo`);
            p.caminos.forEach((c, k) => {
              if (!c.si) mal(`${donde}: un camino no tiene "si"`);
              if (!c.pasos) mal(`${donde}: al camino "${c.si}" le falta "pasos" (puede ir vacío: [])`);
              recorrer(c.pasos || [], num + String.fromCharCode(65 + k) + ".", prof + 1);
            });
            return;
          }
          if (p.ficha) mal(`${donde}: "ficha" ya no se usa; copia aquí los pasos de esa parte, aunque otra ficha los tenga`);
          if (p.flujo) {
            usa(p.en, num);
            if (!p.corto) mal(`${donde}: falta "corto"`);
            if (!F.flujos.some(x => x.nombre === p.flujo)) mal(`${donde}: no existe el flujo "${p.flujo}" en esta ficha`);
            return;
          }
          usa(p.de, num); usa(p.a, num);
          if (!p.corto) mal(`${donde}: falta "corto"`);
          else if (p.corto.length > 20) ojo(`${donde}: "${p.corto}" pasa de 20 letras`);
          if ((esFront(p.de) || (pieza(p.de)?.tipo === "externo" && !p.cola && /^Cuando lo llama /.test(fl.inicia))) && !p.respuesta && pieza(p.a)?.tipo === "back" && !p.endpoint)
            ojo(`${donde}: no dice qué endpoint llama; agrega "endpoint"`);
          const front = [p.de, p.a].find(esFront);
          if (front && p.codigo && [p.de, p.a].some(k => pieza(k)?.tipo === "persona") && !F.pantallas.some(q => q.en === front && `${p.codigo}.`.startsWith(`${q.codigo}.`)))
            ojo(`${donde}: falta ${p.codigo} en "pantallas"`);
          if (p.servicio) {
            usados.add(p.servicio);
            if (!servicios.some(v => v.nombre === p.servicio)) mal(`${donde}: el servicio "${p.servicio}" no está en "servicios"`);
          }
          const dos = [pieza(p.de), pieza(p.a)], aServicio = !p.respuesta && dos[1]?.tipo === "externo";
          if (aServicio && !p.servicio && !p.cola) ojo(`${donde}: no dice cómo llega a "${dos[1].nombre}"; agrega "servicio" o "cola"`);
          if (aServicio && !p.falla) ojo(`${donde}: no dice qué pasa si "${dos[1].nombre}" falla; agrega "falla"`);
          if (aServicio && /(Repository|Repositorio|Dao|JdbcTemplate)\b/i.test(p.codigo)) ojo(`${donde}: ${p.codigo} parece leer una base, pero "${dos[1].nombre}" está como servicio; revisa si llega por un datasource`);
          if (p.ver) mal(`${donde}: "ver" ya no se usa; explica aquí lo que hace "${dos[1]?.nombre || p.a}", paso a paso`);
          if (p.procedimiento) {
            if (pieza(p.a)?.tipo !== "base") mal(`${donde}: tiene "procedimiento", pero "a" no es una base`);
            else tablas.push(`${pieza(p.a).nombre}.${p.procedimiento}`);
          }
          const pregunta = !p.respuesta && (p.uso === "lee" || p.procedimiento || (aServicio && !p.cola));
          if (pregunta && !p.devuelve) ojo(`${donde}: falta "devuelve"; el diagrama queda sin respuesta`);
          if (p.devuelve?.length > 22) ojo(`${donde}: "${p.devuelve}" pasa de 22 letras`);
          if (pieza(p.a)?.tipo === "externo") externos.push(pieza(p.a).nombre);
          if (p.tabla) {
            if (!["lee", "escribe"].includes(p.uso)) mal(`${donde}: "uso" debe ser "lee" o "escribe"`);
            if (pieza(p.a)?.tipo !== "base") mal(`${donde}: tiene "tabla", pero "a" no es una base`);
            if (!F.tablas.some(t => t.base === p.a && t.tabla === p.tabla)) ojo(`${donde}: falta describir ${p.tabla} en "tablas"`);
            const nombre = `${pieza(p.a)?.nombre}.${p.tabla}`;
            tablas.push(nombre);
            clasificar(nombre);
            if (p.uso === "lee" && parametricas.includes(nombre) && !p.parametros?.length) ojo(`${donde}: lee la tabla paramétrica ${nombre}, pero no dice qué parámetro; agrega "parametros"`);
          } else if (pieza(p.a)?.tipo === "base" && !p.procedimiento) ojo(`${donde}: va a una base, pero no dice qué tabla o procedimiento`);
        });
        recorrer(fl.pasos, "", 0);
        const cortan = fl.pasos.filter(p => p.caminos?.some(c => c.fin) && p.caminos.every(c => c.fin || !c.pasos?.length)).length;
        if (cortan > 2) ojo(`"${fl.nombre}" tiene ${cortan} condiciones que solo revisan y terminan el flujo; agrúpalas en "validaciones"`);
        if (cuantos > 30) ojo(`"${fl.nombre}" tiene ${cuantos} pasos; conviene pasar una parte a otro flujo`);
        const todos = aplanar(fl.pasos);
        if (todos.some(p => p.endpoint) && !todos.some(p => p.pendiente === "back")) {
          for (const k of ["envia", "ejemplo", "errores"]) if (!fl[k]) ojo(`"${fl.nombre}": falta "${k}"; confírmalo o déjalo en "preguntas"`);
          if (![...usadas].some(esFront) && pieza(fl.pasos[0].de)?.tipo !== "externo") ojo(`"${fl.nombre}": no dice quién lo llama; agrega el front, aunque sea pendiente`);
        }
        if (usadas.size > 9) ojo(`"${fl.nombre}" usa ${usadas.size} piezas; conviene partirlo`);
      }

      F.tablas.forEach(t => pieza(t.base) || mal(`la tabla ${t.tabla} usa la base "${t.base}", que no existe`));
      F.parametros.forEach(p => {
        const quien = `el parámetro ${p.nombre}`;
        if (p.tabla) {
          if (pieza(p.base)?.tipo !== "base") mal(`${quien} tiene "tabla", pero su "base" (${p.base}) no es una pieza de tipo base`);
          else {
            const nombre = `${pieza(p.base).nombre}.${p.tabla}`;
            tablas.push(nombre);
            clasificar(nombre);
            if (otras.includes(nombre)) ojo(`${quien} sale de ${nombre}, que en indice.js no está como paramétrica; confirma cuál de los dos está mal`);
          }
          if (!F.tablas.some(t => t.base === p.base && t.tabla === p.tabla)) ojo(`${quien} sale de ${p.tabla}, que falta describir en "tablas"`);
        } else if (!p.origen) ojo(`${quien} no dice de dónde sale; agrega "base" y "tabla", u "origen"`);
        if (p.valor && p.valor !== "(secreto)" && /\.(ya?ml|properties)\b/.test(p.origen)) ojo(`${quien} sale de un archivo de propiedades; quita "valor", porque depende del perfil`);
        if (!p.formato) ojo(`${quien} no dice cómo se escribe; agrega "formato"`);
      });
      F.tablas.filter(t => pieza(t.base)).forEach(t => clasificar(`${pieza(t.base).nombre}.${t.tabla}`));
      if (!F.ficha["Último RQ o GP"]) ojo('falta "Último RQ o GP" en los datos de "ficha"; si no se sabe, escribe "[?]"');
      if (porClasificar.size) ojo(`tablas sin clasificar en "TABLAS" de indice.js (¿son paramétricas?): ${[...porClasificar].join(", ")}`);
      parametricas.filter(n => otras.includes(n)).forEach(n => mal(`la tabla ${n} está en las dos listas de "TABLAS", en indice.js`));
      servicios.filter(v => !usados.has(v.nombre)).forEach(v => ojo(`ningún paso usa el servicio "${v.nombre}"`));
      const declarados = F.parametros.map(p => p.nombre);
      declarados.filter((p, i) => declarados.indexOf(p) !== i).forEach(p => mal(`el parámetro ${p} está repetido; si sale de dos tablas, ponle la tabla delante: TABLA.${p}`));
      unicos(parametros).filter(p => !declarados.includes(p)).forEach(p => mal(`el parámetro ${p} se usa, pero no está en "parametros"`));
      declarados.filter(p => !parametros.includes(p)).forEach(p => ojo(`ningún paso usa el parámetro ${p}`));
      if (/\b\d{1,3}(\.\d{1,3}){3}\b|jdbc:|\/\/[^\/\s"@]+@|\b(password|clave|contraseña|secret|token)"?\s*[=:]\s*\S/i.test(fuente))
        mal("parece tener una IP, contraseña o cadena de conexión; quítala");
      if (new Blob([fuente]).size > 58000) ojo("pasa de 60 KB; revisa si son dos funcionalidades o si sobran pasos internos");

      return {nombre: F.nombre, resumen: F.resumen, modulo: F.ficha["Módulo"] || "", estado: F.estado, estadoTexto: F.estadoTexto, falta: unicos(equipos),
        capas: unicos(F.piezas.map(p => CAPAS[p.tipo]).filter(Boolean)), pantallas: F.pantallas.map(p => p.nombre),
        inicia: F.flujos.map(fl => inicioDe(F, fl)), flujos: F.flujos.map(fl => fl.nombre), tablas: unicos(tablas).sort(), externos: unicos(externos).sort(), parametros: declarados,
        modulos: backs.flatMap(p => [p.nombre, p.repositorio]).filter(Boolean), colas: unicos([...fuente.matchAll(/"cola":"([^"]+)"/g)].map(m => m[1])),
        servicios: servicios.flatMap(v => [v.nombre, v.url, v.ruta, v.propiedad]).filter(Boolean)};
    }
  };

  /* Dibuja el resultado de una o varias revisiones, con un botón para copiarlo y pasárselo a la IA. */
  window.pintarRevision = (caja, revisiones) => {
    const cuenta = (n, uno, varios) => n ? `${n} ${n === 1 ? uno : varios}` : "";
    const lineas = revisiones.flatMap(r => [...r.errores.map(m => ["ERROR", r.id, m]), ...r.avisos.map(m => ["Aviso", r.id, m]), ...r.pendientes.map(m => ["Pendiente", r.id, m])]);
    const total = t => lineas.filter(l => l[0] === t).length;
    const resumen = [cuenta(total("ERROR"), "error", "errores"), cuenta(total("Aviso"), "aviso", "avisos"), cuenta(total("Pendiente"), "pendiente", "pendientes")].filter(Boolean).join(", ");
    if (!lineas.length) { caja.innerHTML = '<p class="nota">Revisión: sin errores ni avisos.</p>'; return; }
    caja.innerHTML = `<details class="caja revision"${total("ERROR") ? " open" : ""}><summary>Revisión para quien documenta: ${resumen}</summary>
      <div><ul>${lineas.map(([t, id, m]) => `<li><strong class="${t === "ERROR" ? "rojo" : t === "Aviso" ? "amarillo" : ""}">${t}</strong> ${esc(id)}: ${esc(m)}</li>`).join("")}</ul>
      <button type="button">Copiar la lista</button></div></details>`;
    const boton = caja.querySelector("button");
    boton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(lineas.map(([t, id, m]) => `${t} ${id}: ${m}`).join("\n"));
        boton.textContent = "Copiada";
      } catch {
        getSelection().selectAllChildren(caja.querySelector("ul"));
        boton.textContent = "Seleccionada: pulsa Ctrl+C";
      }
    });
  };
})();
