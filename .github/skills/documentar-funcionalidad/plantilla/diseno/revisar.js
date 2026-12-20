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
  // "Utils Comunes" -> "modulos/utils-comunes"
  const carpetaDe = p => p.ficha || "modulos/" + (p.nombre || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, "-");
  // fichas a las que se llega desde otra
  window.enlazadas = F => unicos([...(F?.piezas || []).map(p => p.ficha), ...(F?.flujos || []).flatMap(fl => aplanar(fl.pasos)).map(p => p.ficha)].filter(Boolean));

  /* Une las fichas por sus flujos: qué usa cada uno y quién lo usa a él. fichas = {"modulos/pedidos": datos}
     usa = lo que se explica en otra ficha ("ver"); propias = partes de un módulo explicadas en el mismo flujo */
  window.conectarFichas = fichas => {
    const nodos = new Map(), rotos = [], clave = (id, flujo) => `${id}|${flujo}`;
    for (const [id, F] of Object.entries(fichas)) for (const fl of F?.flujos || []) {
      const usa = [], cosas = [], propias = [], explica = [], pieza = k => F.piezas?.find(p => p.id === k) || {};
      for (const p of aplanar(fl.pasos)) {
        const a = pieza(p.a), va = (ficha, flujo) => usa.push({k: clave(ficha, flujo), num: p.num});
        if (p.ver && a.ficha) {
          va(a.ficha, p.ver);
          if (fichas[a.ficha] && !fichas[a.ficha].flujos?.some(x => x.nombre === p.ver)) rotos.push({id, mensaje: `"${fl.nombre}": "ver" apunta a "${p.ver}", que no es un flujo de ${a.ficha}`});
        } else if ((a.clase === "modulo" || (a.tipo === "pantalla" && a.ficha)) && p.de !== p.a && !p.respuesta && carpetaDe(a) !== id)
          propias.push({modulo: carpetaDe(a), nombre: a.nombre, que: p.codigo || p.corto, num: p.num, codigo: pieza(p.de).tipo === "back" && p.codigo});
        if (p.codigo && !p.ver && !p.respuesta) explica.push(p);
        if (p.en && p.flujo) va(id, p.flujo);
        if (p.en && p.ficha) fichas[p.ficha]?.flujos?.forEach(x => va(p.ficha, x.nombre));
        if (p.tabla || p.procedimiento) cosas.push(`${a.nombre}.${p.tabla || p.procedimiento}`);
        if (a.tipo === "externo") cosas.push(a.nombre);
      }
      nodos.set(clave(id, fl.nombre), {id, flujo: fl.nombre, inicia: fl.inicia, endpoints: unicos(aplanar(fl.pasos).map(p => p.endpoint).filter(Boolean)), ficha: F.nombre, usa, propias, explica, cosas: unicos(cosas)});
    }
    const usadoPor = k => [...nodos].filter(([, n]) => n.usa.some(u => u.k === k)).map(([c]) => c);
    const seguir = (inicio, vecinos) => {       // un Set no repite: los módulos que se llaman entre sí no lo enredan
      const vistos = new Set(inicio);
      for (const k of vistos) vecinos(k).forEach(x => vistos.add(x));
      return [...vistos].filter(k => !inicio.includes(k)).map(k => nodos.get(k)).filter(Boolean);
    };
    const deFicha = id => [...nodos].filter(([, n]) => n.id === id).map(([k]) => k);
    const todos = [...nodos.values()], esModulo = n => n.id.startsWith("modulos/");
    const conPropias = id => todos.filter(n => n.id !== id && n.propias.some(x => x.modulo === id));
    // dónde se aplica una función compartida: en qué paso de cada funcionalidad, aunque llegue a través de otros módulos
    const sitios = (id, flujo) => {
      const meta = clave(id, flujo), suben = seguir([meta], usadoPor), claves = new Set([meta, ...suben.map(n => clave(n.id, n.flujo))]);
      const casos = suben.filter(n => n.id !== id).map(n => {
        const us = n.usa.filter(u => claves.has(u.k) && nodos.get(u.k)?.id !== n.id);
        return {...n, nums: unicos(us.map(u => u.num)), por: unicos(us.filter(u => u.k !== meta && nodos.get(u.k)?.id !== id).map(u => nodos.get(u.k).ficha))};
      }).filter(n => n.nums.length);
      const finales = casos.filter(n => !esModulo(n));
      return finales.length ? finales : casos;
    };
    // el mismo método explicado en dos fichas, o explicado aquí cuando el módulo ya lo tiene
    const repetidos = [], dueno = new Map();
    const yaEsta = (n, codigo) => todos.find(m => esModulo(m) && m.id !== n.id && m.inicia === codigo);
    todos.forEach(n => n.explica.forEach(x => {
      const ya = yaEsta(n, x.codigo);
      if (ya) repetidos.push({id: n.id, mensaje: `"${n.flujo}", paso ${x.num}: ${x.codigo} ya se explica en ${ya.id}; deja solo la flecha con ver: "${ya.flujo}"`});
    }));
    todos.forEach(n => n.propias.filter(x => x.codigo && !yaEsta(n, x.codigo)).forEach(x => {
      const k = `${x.modulo}|${x.codigo}`, otro = dueno.get(k);
      if (!otro) dueno.set(k, n);
      else if (otro.id !== n.id) repetidos.push({id: n.id, mensaje: `"${n.flujo}", paso ${x.num}: ${x.codigo} también se explica en ${otro.id}; como lo usan varias, va una sola vez en ${x.modulo}`});
    }));
    // el mismo endpoint en dos funcionalidades y una con una capa pendiente: quizá cada equipo hizo su ficha
    const rutaDe = t => /^[A-Z]+ \//.test(t) ? t.replace(/\{[^}]*\}/g, "{}") : "", visto = new Map();
    const pendiente = id => JSON.stringify(fichas[id]).includes('"pendiente":');
    todos.filter(n => n.id.startsWith("funcionalidades/")).forEach(n => unicos([n.inicia, ...n.endpoints].map(rutaDe).filter(Boolean)).forEach(r => {
      const otro = visto.get(r);
      if (!otro) visto.set(r, n.id);
      else if (otro !== n.id && (pendiente(otro) || pendiente(n.id))) repetidos.push({id: n.id, mensaje: `"${n.flujo}": ${r} también está en ${otro}, y a una le falta una capa; si es la misma funcionalidad, únelas en una sola ficha`});
    }));
    return {rotos, repetidos, sitios,
      propias: id => conPropias(id).flatMap(n => unicos(n.propias.filter(x => x.modulo === id).map(x => x.que)).map(que =>
        ({...n, que, nums: n.propias.filter(x => x.modulo === id && x.que === que).map(x => x.num)}))),
      alcanza: id => seguir(deFicha(id), k => nodos.get(k)?.usa.map(u => u.k) || []).filter(n => n.id !== id),
      usan: id => unicos([...seguir(deFicha(id), usadoPor).filter(n => n.id !== id), ...conPropias(id)]),
      interno: id => {
        const quienes = [...deFicha(id).flatMap(usadoPor).map(k => nodos.get(k)).filter(n => n.id !== id), ...conPropias(id)];
        return quienes.length > 0 && quienes.every(esModulo);
      }};
  };

  /* Devuelve errores, avisos, pendientes y la entrada para el índice (null si no se puede leer). */
  window.revisarFicha = (F, id) => {
    const errores = new Set(), avisos = new Set(), pendientes = new Set();   // Set: un paso se revisa una vez por canal
    const mal = m => { errores.add(m); }, ojo = m => { avisos.add(m); };
    const carpetas = FICHAS || [];
    let entrada = null;
    if (!/^(funcionalidades|modulos|transversales)\//.test(id)) mal(`"${id}" debe estar en funcionalidades/, modulos/ o transversales/`);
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
      F.piezas.filter(p => p.ficha && !carpetas.includes(p.ficha)).forEach(p => mal(`la pieza "${p.id}" enlaza "${p.ficha}", que no está en indice.js`));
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
      (F.transversales || []).forEach(t => {
        if (!t.nombre) mal('cada transversal necesita "nombre"');
        if (t.ficha && !carpetas.includes(t.ficha)) mal(`"transversales" enlaza la ficha "${t.ficha}", que no existe`);
      });
      (F.preguntas || []).forEach(p => {
        if (!EQUIPOS.includes(p.para) || !p.pregunta) return mal(`cada pregunta necesita "pregunta" y "para": ${EQUIPOS.join(", ")}`);
        equipos.push(p.para);
        pendientes.add(`pregunta para ${p.para}: ${p.pregunta}`);
      });
      if (/\bpaso \d/i.test(fuente)) ojo("un texto menciona un número de paso; cambia si se agregan pasos, mejor nómbralo");
      const esFront = k => ["pantalla", "app"].includes(pieza(k)?.tipo);
      F.pantallas.forEach(p => esFront(p.en) || mal(`la pantalla "${p.nombre}" está en "${p.en}", que no es una pieza de tipo pantalla o app`));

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
          if (p.ficha || p.flujo) {
            usa(p.en, num);
            if (!p.corto) mal(`${donde}: falta "corto"`);
            if (p.ficha ? !carpetas.includes(p.ficha) : !F.flujos.some(x => x.nombre === p.flujo)) mal(`${donde}: no existe "${p.ficha || p.flujo}"`);
            return;
          }
          usa(p.de, num); usa(p.a, num);
          if (!p.corto) mal(`${donde}: falta "corto"`);
          else if (p.corto.length > 20) ojo(`${donde}: "${p.corto}" pasa de 20 letras`);
          if (esFront(p.de) && !p.respuesta && pieza(p.a)?.tipo === "back" && !p.endpoint && !/^[A-Z]+ \//.test(fl.inicia)) ojo(`${donde}: no dice qué endpoint llama la pantalla; agrega "endpoint"`);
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
          if (p.ver && !dos[1]?.ficha) mal(`${donde}: tiene "ver", pero la pieza "${p.a}" no tiene "ficha"`);
          // sin "ver" vale si la parte se explica aquí: entonces el módulo hace algo en este flujo
          if (p.de !== p.a && !p.respuesta && !p.ver && dos[1]?.ficha && dos[0]?.tipo === "back" && !aplanar(fl.pasos).some(x => x.en === p.a || (x.de === p.a && !x.respuesta)))
            ojo(`${donde}: agrega "ver" con el flujo de ${dos[1].ficha} que usa, o explica aquí lo que hace`);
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
        if (/^(GET|POST|PUT|PATCH|DELETE) /.test(fl.inicia)) {
          for (const k of ["envia", "ejemplo", "errores"]) if (!fl[k]) ojo(`"${fl.nombre}": falta "${k}"; confírmalo o déjalo en "preguntas"`);
          if (id.startsWith("funcionalidades/") && ![...usadas].some(esFront) &&pieza(fl.pasos[0].de)?.tipo !== "externo") ojo(`"${fl.nombre}": no dice quién lo llama; agrega el front, aunque sea pendiente`);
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
      if (new Blob([fuente]).size > 28000) ojo("pasa de 30 KB; quizá son dos funcionalidades");

      return {nombre: F.nombre, resumen: F.resumen, modulo: F.ficha["Módulo"] || "", estado: F.estado, estadoTexto: F.estadoTexto, falta: unicos(equipos),
        capas: unicos(F.piezas.map(p => CAPAS[p.tipo]).filter(Boolean)), pantallas: F.pantallas.map(p => p.nombre),
        endpoints: F.flujos.flatMap(fl => aplanar(fl.pasos)).map(p => p.endpoint).filter(Boolean),      // solo para buscar
        inicia: F.flujos.map(fl => fl.inicia), flujos: F.flujos.map(fl => fl.nombre), tablas: unicos(tablas).sort(), externos: unicos(externos).sort(), parametros: declarados,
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
