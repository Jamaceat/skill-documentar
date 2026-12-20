/* Dibuja una ficha a partir de FICHA (su datos.js). Para documentar no hace falta abrirlo. */
const MIA = FICHA;            // FICHA cambia al leer las demás fichas para saber quién usa qué
const ID = decodeURIComponent(location.pathname).split("/").slice(-3, -1).join("/"), TIPO = ID.split("/")[0];
document.body.innerHTML = `
<main style="padding-bottom:0"><header id="cabeza"></header></main>
<nav class="indice" aria-label="Secciones"><div>
  <a id="volver" hidden>← Atrás</a><button class="enlace" id="ver-todo" hidden>Ver todo el módulo</button><a href="../../indice.html">Todas las fichas</a>
  <a href="#vistazo">De un vistazo</a><a href="#flujos">Flujos</a><a href="#capas">Por capas</a>
  <a href="#llamadas" id="ir-llamadas">Servicios y procedimientos</a><a href="#parametros">Parámetros</a><a href="#hoy">Cómo está hoy</a>
</div></nav>
<main>
  <div id="completar"></div>
  <section id="usan"></section>
  <h2 id="vistazo">De un vistazo</h2>
  <p class="guia">Todo lo que hace, cómo empieza y qué toca. El nombre lleva a su diagrama.</p>
  <div class="caja tabla" id="t-vistazo"></div>
  <h3 class="capa">Componentes involucrados</h3><p class="guia">Cada componente aparece una sola vez. Haz clic para ver el detalle.</p>
  <div id="toca"></div>

  <h2 id="flujos" class="queda">Flujos</h2>
  <p class="guia queda">La flecha continua pide algo; la punteada es la respuesta. Los recuadros son condiciones: solo ocurre uno de sus caminos. Haz clic en un camino o en una flecha para seguirlo.</p>
  <div class="flujos queda" id="pestanas"></div>
  <div class="caja queda">
    <div class="taller">
      <div>
        <div class="barra"><p id="para"></p><div class="filtros" id="filtros"></div></div>
        <div class="lienzo" id="lienzo"></div>
      </div>
      <div class="lado"><div class="paso">
        <div class="nums" id="nums"></div>
        <div class="texto" id="texto" aria-live="polite"></div>
        <div class="nav"><button class="btn" id="antes">Anterior</button><button class="btn fuerte" id="sigue">Siguiente</button></div>
      </div></div>
    </div>
    <div id="respuesta"></div>
  </div>

  <h2 id="capas">Por capas</h2>
  <p class="guia">Lo mismo, visto según la parte del sistema: lo que ve el usuario, lo que decide y lo que guarda.</p>
  <div id="s-front"><h3 class="capa">Front y app</h3><p class="guia" id="g-front"></p>
  <div class="caja tabla" id="t-front"></div></div>
  <h3 class="capa">Back</h3><p class="guia" id="g-back"></p>
  <div class="caja tabla" id="t-modulos" style="margin-bottom:12px"></div>
  <div class="caja tabla" id="t-back"></div>
  <h3 class="capa">Base de datos</h3><p class="guia" id="g-base"></p>
  <div class="caja tabla" id="t-tablas"></div>

  <section id="llamadas"></section>

  <h2 id="parametros">Parámetros</h2>
  <p class="guia">Valores que cambian el comportamiento sin tocar el código. Nada revisa cómo se escriben: respeta el formato al cambiarlos.</p>
  <div class="caja tabla" id="t-parametros"></div>

  <h2 id="hoy">Cómo está hoy</h2>
  <div class="caja situacion" id="situacion"></div>
  <div id="revision"></div>
</main>`;

const $ = id => document.getElementById(id);
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const txt = t => esc(t).replace(/\s*\[\?\]/g, ' <span class="duda">sin confirmar</span>');
const unicos = a => [...new Set(a)];
const NADA = '<p class="nada">No aplica</p>', GUION = '<span class="nota">No aplica</span>';
const CAPAS = {persona:"Quién inicia", tarea:"Quién inicia", pantalla:"Front", app:"App", back:"Back", base:"Base de datos", externo:"Servicio"};
// módulo = un .jar propio del proyecto; lo que se llama por REST, SOAP o cola es un servicio (tipo externo)
const CLASES = {modulo: ["Módulo", "Módulos"]};
const rotulo = (p, n = 1) => CLASES[p.clase]?.[n > 1 ? 1 : 0] || CAPAS[p.tipo];
const EQUIPOS = {front:"Front", app:"App", back:"Back", base:"Base de datos", negocio:"Negocio"};
const PUNTA = `<defs>${[["p","--suave"],["pa","--acento"],["pm","--medio"]].map(([id,c]) =>
  `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(${c})"/></marker>`).join("")}</defs>`;
const pieza = id => {
  const p = MIA.piezas.find(p => p.id === id);
  if (!p) throw Error(`un paso usa la pieza "${id}", que no está en "piezas"`);
  return p;
};
const letra = i => String.fromCharCode(65 + i);

/* Numera los pasos: 1, 2, 3... y dentro de una condición 3A.1, 3B.1... */
const numerar = (pasos, pre = "", padres = []) => pasos.map((p, i) => {
  const num = pre + (i + 1);
  const hueco = p.pendiente && {corto: "Por documentar", simple: `Falta que ${EQUIPOS[p.pendiente]} complete este paso.`};
  return {...hueco, ...p, num, padres, caminos: p.caminos?.map((c, k) =>
    ({...c, pasos: numerar(c.pasos || [], num + letra(k) + ".", [...padres, [num, k]])}))};
});
const aplanar = ns => ns.flatMap(n => [n, ...(n.caminos || []).flatMap(c => aplanar(c.pasos))]);

let F, f = 0, nodo = "1", ver = "secuencia", capa = "todo", canal = "", caminos = "", elegido = {};

// en diagramas grandes solo se despliega el camino elegido, salvo que se pida verlos todos
const GRANDE = 20;
const despliegue = fl => caminos || (fl.todos.length > GRANDE ? "uno" : "todos");

/* Canal: un flujo con "canales" se recorre por web o por app. "canal" en un paso es el elegido;
   solo: "app" = el paso existe solo ahí; app: {...} = lo que cambia ahí. La numeración no cambia. */
const resolver = (ns, c) => ns.filter(n => !n.solo || n.solo === c).map(n => {
  const r = {...n, ...(c && n[c])};
  if (c) for (const k of ["de", "a", "en"]) if (r[k] === "canal") r[k] = c;
  if (n.caminos) r.caminos = n.caminos.map(o => ({...o, pasos: resolver(o.pasos, c)}));
  return r;
});
const canalDe = fl => fl.canales?.includes(canal) ? canal : fl.canales?.[0] ?? null;

/* Capa: deja solo los pasos que la tocan y las condiciones que los contienen. */
const TIPOS_CAPA = {front: ["pantalla", "app"], back: ["back"], base: ["base"]};
const filtrar = (ns, cual) => ns.flatMap(n => {
  if (!n.caminos) return activas(n).some(id => TIPOS_CAPA[cual].includes(pieza(id).tipo)) ? [n] : [];
  const caminos = n.caminos.map(o => {
    const pasos = filtrar(o.pasos, cual);
    return {...o, pasos, oculto: o.pasos.length > 0 && !pasos.length};
  });
  return cual === "back" || caminos.some(o => o.pasos.length) ? [{...n, caminos}] : [];
});
const vistaDe = (fl, cual) => {
  const todo = resolver(fl.nodos, canalDe(fl)), nodos = cual === "todo" ? todo : filtrar(todo, cual);
  const x = {...fl, nodos, todos: aplanar(nodos)};
  x.piezas = piezasDe(x);
  return x;
};

// camino activo de una condición: el elegido o, si no hay, el primero que no termina el flujo
const acaba = c => c.fin || c.pasos.some(n => n.caminos?.every(acaba));
const camino = n => elegido[n.num] ?? Math.max(n.caminos.findIndex(c => !acaba(c)), 0);

function ruta(ns) {           // pasos que se recorren según los caminos elegidos
  const lista = [];
  for (const n of ns) {
    lista.push(n);
    if (!n.caminos) continue;
    const c = n.caminos[camino(n)], sub = ruta(c.pasos);
    lista.push(...sub.lista);
    if (c.fin || sub.fin) return {lista, fin: sub.fin || c.fin};
  }
  return {lista};
}
const piezasDe = fl => {
  const ids = new Set(fl.todos.flatMap(activas));
  ids.forEach(pieza);
  return MIA.piezas.filter(p => ids.has(p.id));
};
// lo que contesta la pieza llamada; al escribir en una base basta con confirmar
const devuelve = n => n.devuelve || (n.uso === "escribe" ? "Guardado" : "");
const activas = n => n.en ? [n.en] : [n.de, n.a];
const usoDe = (fl, base, tabla) => unicos(fl.todos.filter(n => n.a === base && n.tabla === tabla).map(n => n.uso)).sort().reverse().join(" y ");
const lienzo = (w, h, que, dentro, y0 = 0) =>
  `<svg viewBox="0 ${y0} ${w} ${h-y0}" style="width:${w}px;max-width:100%;min-width:${Math.round(w*.84)}px" role="img" aria-label="${que}">${PUNTA}${dentro}</svg>`;

/* El SVG no parte el texto: se mide con la misma fuente del diagrama para que no se salga de su caja.
   cortar = una línea con "…"; partir = varias líneas, y la última con "…" si aún no cabe. */
const medidor = document.createElement("canvas").getContext("2d");
const medir = (t, px = 14, peso = 400) => {
  medidor.font = `${peso} ${px}px system-ui, "Segoe UI", sans-serif`;
  return medidor.measureText(t).width;
};
const cortar = (t, ancho, px, peso) => {
  t = String(t ?? "");
  if (ancho <= 0 || medir(t, px, peso) <= ancho) return t;
  while (t && medir(t + "…", px, peso) > ancho) t = t.slice(0, -1);
  return t.trimEnd() + "…";
};
const partir = (t, ancho, max, px, peso) => {
  const lineas = [];
  let resto = String(t ?? "").trim();
  while (resto && lineas.length < max - 1 && medir(resto, px, peso) > ancho) {
    const palabras = resto.split(" ");
    let n = 1;
    while (n < palabras.length && medir(palabras.slice(0, n + 1).join(" "), px, peso) <= ancho) n++;
    lineas.push(cortar(palabras.slice(0, n).join(" "), ancho, px, peso));
    resto = palabras.slice(n).join(" ");
  }
  if (resto) lineas.push(cortar(resto, ancho, px, peso));
  return lineas;
};
// texto completo al pasar el mouse, solo si se cortó
const completo = (t, visto) => visto.replace(/\s+/g, " ") !== String(t ?? "").replace(/\s+/g, " ") ? `<title>${esc(t)}</title>` : "";

// pieza pendiente: falta que un equipo diga cuál es; se dibuja punteada y lo dice en vez de la tecnología
const subtitulo = p => p.pendiente ? `Falta definir: ${EQUIPOS[p.pendiente] || p.pendiente}` : p.tecnologia || "";
const lineasPieza = (p, w) => [...partir(p.nombre, w - 16, 2, 14, 600), ...partir(subtitulo(p), w - 16, 2, 12)].length;
function caja(p, x, y, w, h, on) {
  const nombre = partir(p.nombre, w - 16, 2, 14, 600), sub = partir(subtitulo(p), w - 16, 2, 12);
  const alto = nombre.length*17 + sub.length*15, y0 = y - alto/2 + 13;
  const linea = (t, i, clase = "") => `<text ${clase} x="${x}" y="${y0 + i}">${esc(t)}</text>`;
  return `<g class="pieza ${p.pendiente ? "pend" : ""} ${on ? "on" : ""}">${completo(p.nombre, nombre.join(" ")) || completo(subtitulo(p), sub.join(" "))}<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="8"/>
    ${nombre.map((t, i) => linea(t, i*17)).join("")}${sub.map((t, i) => linea(t, nombre.length*17 + i*15 - 1, 'class="tipo"')).join("")}</g>`;
}
// rótulo de la capa (front, back, base de datos...) encima de sus piezas
const banda = (texto, x, w) => `<g class="banda"><rect x="${x}" y="1" width="${w}" height="21" rx="4"/><text x="${x+w/2}" y="16">${texto}</text></g>`;

function mapa(fl, s) {
  const col = {persona:0, tarea:0, pantalla:1, app:1, back:2, base:3, externo:3}, W = 160, pos = {};
  const H = Math.max(62, ...fl.piezas.map(p => lineasPieza(p, W)*16 + 14)), sep = H + 30;
  const grupos = [[],[],[],[]];
  fl.piezas.forEach(p => grupos[col[p.tipo]].push(p));
  const usadas = grupos.filter(g => g.length), ancho = 170 + (usadas.length-1)*230;
  const alto = Math.max(...usadas.map(g => g.length))*sep + 34, on = activas(s);
  usadas.forEach((g, c) => g.forEach((p, i) => pos[p.id] = {x: 85 + c*230, y: alto/2 + 12 + (i - (g.length-1)/2)*sep, c}));
  const linea = (de, a, on) => {
    const A = pos[de], B = pos[a], d = Math.sign(B.c - A.c), v = Math.sign(B.y - A.y);
    const p = d ? [A.x+d*W/2, A.y, B.x-d*W/2, B.y] : [A.x, A.y+v*H/2, B.x, B.y-v*H/2];
    return `<path class="via ${on ? "on" : ""}" d="M${p[0]} ${p[1]}L${p[2]} ${p[3]}" ${on ? 'marker-end="url(#pa)"' : ""}/>`;
  };
  const pares = unicos(fl.todos.filter(n => !n.en && n.de !== n.a).map(n => [n.de, n.a].sort().join("|")));
  return lienzo(ancho, alto, "Mapa de piezas", usadas.map((g, c) => banda((g.some(p => p.clase) ? "Back" : unicos(g.map(p => CAPAS[p.tipo])).join(" y ")).replace("Base de datos y Servicio", "Datos y servicios"), 5 + c*230, W)).join("") + pares.map(k => linea(...k.split("|"))).join("") +
    (!s.en && s.de !== s.a ? linea(s.de, s.a, true) : "") +
    fl.piezas.map(p => caja(p, pos[p.id].x, pos[p.id].y, W, H, on.includes(p.id))).join(""));
}

// marca discreta en los pasos que dejan logs; el detalle sale al pasar el mouse y en el panel
// ↗ = el módulo llamado lo explica en su propia ficha
const marcaLog = n => (n.logs ? '<tspan class="log" dx="6">▤</tspan>' : "") + (n.ver ? '<tspan class="log" dx="6">↗</tspan>' : "");
const avisoLog = n => n.logs ? `<title>Hay logs aquí: ${esc(n.logs)}</title>` : "";
const LARGO = 180;   // ancho de unas 20 letras: lo que puede ocupar un rótulo de flecha aunque la flecha sea corta
const marcas = n => (n.logs ? 18 : 0) + (n.ver ? 18 : 0);   // ancho de ▤ y ↗

function secuencia(fl, s) {
  const sep = 168, ancho = Math.max(fl.piezas.length*sep, 520), paso = ancho/fl.piezas.length, on = activas(s);
  const x = id => paso/2 + fl.piezas.findIndex(p => p.id === id)*paso;
  let y = 94, fondos = "", bandas = "";
  fl.piezas.forEach((p, i) => {
    if (i && rotulo(fl.piezas[i-1]) === rotulo(p)) return;
    let n = 1;
    while (fl.piezas[i+n] && rotulo(fl.piezas[i+n]) === rotulo(p)) n++;
    bandas += banda(rotulo(p, n),i*paso + paso/2 - 74, (n-1)*paso + 148);
  });
  const flecha = n => {
    y += 46;
    const a = x(n.de), b = x(n.a), es = n.num === s.num, propio = a === b, yy = y - 8;
    const d = propio ? `M${a} ${yy-8}h34v16h-32` : `M${a} ${yy}H${b + (b > a ? -2 : 2)}`;
    const vuelve = propio ? "" : devuelve(n);
    let vuelta = "";
    if (vuelve) {
      y += 34;
      vuelta = `<path class="flecha" d="M${b} ${y-8}H${a + (a > b ? -2 : 2)}" stroke-dasharray="6 4" marker-end="url(#${es ? "pa" : "p"})"/>
        <text class="vuelta" x="${(a+b)/2}" y="${y-15}">${esc(cortar(vuelve, Math.max(Math.abs(a-b) - 20, LARGO), 13))}</text>`;
    }
    const punta = es ? "pa" : n.pendiente ? "pm" : "p";
    // una flecha corta deja salir su rótulo; solo se corta lo que pasa del largo que permite la regla (20 letras)
    const libre = Math.max((propio ? paso - 30 : Math.abs(a-b) - 20) - medir(n.num + " ", 14, 700) - marcas(n), LARGO);
    const corto = cortar(n.corto, libre, 14, 700);
    return `<g class="msj ${n.pendiente ? "pend" : ""} ${es ? "on" : ""}" data-ir="${n.num}">${avisoLog(n) || completo(n.corto, corto)}<rect class="zona" x="${Math.min(a,b)}" y="${yy-26}" width="${Math.abs(a-b) || 120}" height="${vuelve ? 70 : 36}"/>${vuelta}
      <path class="flecha" d="${d}" ${n.respuesta ? 'stroke-dasharray="6 4"' : ""} marker-end="url(#${punta})"/>
      <text x="${propio ? Math.min(a + 60, ancho - 12 - medir(`${n.num} ${corto}`, 14, 700)/2) : (a+b)/2}" y="${propio ? yy-14 : yy-8}">${n.num} ${esc(corto)}${marcaLog(n)}</text></g>`;
  };
  // paso que continúa en otro flujo u otra ficha
  // validaciones y enlaces ocurren en una sola pieza: van como nota sobre su línea, de unas dos columnas,
  // corrida hacia adentro si la pieza está en un borde (o en el borde de la condición que la contiene)
  const nota = (n, prof) => {
    const borde = 5 + prof*9, w = Math.min(2*paso - 16, ancho - 2*borde);
    return {x0: Math.min(Math.max(x(n.en) - w/2, borde), ancho - borde - w), w};
  };
  const enlace = (n, prof) => {
    const {x0, w} = nota(n, prof), y0 = y + 12, es = n.num === s.num, todo = `${n.num} ${n.corto} ▸ ${n.flujo || "otra ficha"}`, visto = cortar(todo, w - 24, 14, 700);
    y = y0 + 38;
    return `<g class="rotulo enlazado ${es ? "on" : ""}" data-ir="${n.num}">${completo(todo, visto)}<rect x="${x0}" y="${y0}" width="${w}" height="34" rx="5"/>
      <text x="${x0+12}" y="${y0+22}">${esc(visto)}</text></g>`;
  };
  const condicion = (n, prof) => {
    const x0 = 5 + prof*9, w = ancho - 2*x0, y0 = y + 12, es = n.num === s.num;
    const decision = cortar(n.decision, w - 24 - medir(n.num + " ", 14, 700) - marcas(n), 14, 700);
    fondos += `<rect class="fondo" x="${x0}" y="${y0}" width="${w}" height="34"/>`;
    let g = `<g class="rotulo ${es ? "on" : ""}" data-ir="${n.num}">${avisoLog(n) || completo(n.decision, decision)}<rect class="zona" x="${x0}" y="${y0}" width="${w}" height="34"/>
      <text x="${x0+12}" y="${y0+22}">${n.num} ${esc(decision)}${marcaLog(n)}</text></g>`;
    y = y0 + 34;
    n.caminos.forEach((c, i) => {
      const y1 = y, si = i === camino(n), k = fondos.length, rotuloCamino = `${letra(i)}. ${c.si}`, vistoCamino = cortar(rotuloCamino, w - 24, 14, 700);
      y += 28;
      const plegado = !si && c.pasos.length > 0 && despliegue(fl) === "uno";
      const dentro = plegado ? "" : dibujar(c.pasos, prof + 1), cuantos = aplanar(c.pasos).length;
      let cola = "";
      if (plegado) {
        y += 20;
        cola = `<text class="sigue" x="${x0+12}" y="${y-6}">▸ ${cuantos} ${cuantos === 1 ? "paso" : "pasos"}${c.fin ? " y termina" : ""}. Clic para abrir</text>`;
      } else if (c.fin) { y += 26; cola = `<text class="fin" x="${x0+12}" y="${y-6}">■ El flujo termina aquí</text>`; }
      else if (!c.pasos.length) { y += 20; cola = `<text class="sigue" x="${x0+12}" y="${y-6}">${c.oculto ? "Ocurre en otras capas" : "Continúa con el paso siguiente"}</text>`; }
      y += 8;
      // el fondo del camino va antes que los de sus condiciones internas
      fondos = fondos.slice(0, k) + `<rect class="fondo ${si ? "elegida" : ""}" x="${x0}" y="${y1}" width="${w}" height="${y-y1}"/>` + fondos.slice(k);
      g += `<g class="rama ${si ? "elegida" : ""}"><path class="corte" d="M${x0} ${y1}h${w}"/>
        <g class="rotulo" data-camino="${i}" data-de="${n.num}">${completo(rotuloCamino, vistoCamino)}<rect class="zona" x="${x0}" y="${y1}" width="${w}" height="26"/>
        <text x="${x0+12}" y="${y1+20}">${esc(vistoCamino)}</text>${cola}</g>${dentro}</g>`;
    });
    g += `<rect class="marco ${es ? "on" : ""}" x="${x0}" y="${y0}" width="${w}" height="${y-y0}" rx="5" pointer-events="none"/>`;
    y += 4;
    return g;
  };
  // validaciones agrupadas: todas deben cumplirse; la lista sale en el panel
  const validar = (n, prof) => {
    const {x0, w} = nota(n, prof), y0 = y + 12, es = n.num === s.num, cuantas = n.validaciones.length;
    const cuenta = ` (${cuantas} ${cuantas === 1 ? "revisión" : "revisiones"})`;
    const corto = cortar(n.corto, w - 24 - medir(n.num + " " + cuenta, 14, 700) - marcas(n), 14, 700);
    y = y0 + 56;
    return `<g class="rotulo enlazado ${es ? "on" : ""}" data-ir="${n.num}">${avisoLog(n) || completo(n.corto, corto)}<rect x="${x0}" y="${y0}" width="${w}" height="52" rx="5"/>
      <text x="${x0+12}" y="${y0+21}">${n.num} ${esc(corto)}${cuenta}${marcaLog(n)}</text>
      <text class="fin" x="${x0+12}" y="${y0+42}">${esc(cortar("■ Si una falla, el flujo termina aquí", w - 24, 14, 700))}</text></g>`;
  };
  const dibujar = (ns, prof) => ns.map(n => n.caminos ? condicion(n, prof) : n.validaciones ? validar(n, prof) : n.en ? enlace(n, prof) : flecha(n)).join("");
  const cuerpo = dibujar(fl.nodos, 0), alto = y + 14;
  // las piezas van en un dibujo aparte para que sigan a la vista al bajar
  // las cajas crecen si un nombre ocupa dos líneas o la pieza está por definir
  const H = Math.max(54, ...fl.piezas.map(p => lineasPieza(p, 148)*16 + 10));
  return `<div class="cabezas" style="min-width:${Math.round(ancho*.84)}px">${lienzo(ancho, 35 + H, "Piezas que participan",
    bandas + fl.piezas.map(p => caja(p, x(p.id), 33 + H/2, 148, H, on.includes(p.id))).join(""))}</div>` +
    lienzo(ancho, alto, "Diagrama de secuencia", fondos +
      fl.piezas.map(p => `<path class="via" d="M${x(p.id)} 88V${alto}" stroke-dasharray="4 5"/>`).join("") + cuerpo, 88);
}

function destino(c) {
  const ids = unicos(aplanar(c.pasos).filter(n => !n.en).map(n => n.a)).map(pieza).filter(p => ["base","externo"].includes(p.tipo));
  const va = ids.length ? "Va a " + new Intl.ListFormat("es").format(ids.map(p => p.nombre)) : c.oculto ? "Ocurre en otras capas"
    : c.fin ? "" : c.pasos.length ? "Sigue por otro camino" : "Continúa normal";
  return [va, c.fin && "El flujo termina"].filter(Boolean).join(". ");
}

const grupo = (titulo, dato, actual, opciones) => `<fieldset class="vistas" aria-label="${titulo}">${opciones.map(([v, t, no]) =>
  `<button data-${dato}="${v}" aria-pressed="${v === actual}" ${no ? "disabled" : ""}>${esc(t)}</button>`).join("")}</fieldset>`;

// tabla con lo que cambia entre portal web y app
function diferencias(fl) {
  const cambian = (fl.canales || []).length < 2 ? [] : aplanar(fl.nodos).filter(n => n.solo || fl.canales.some(c => n[c]));
  if (!cambian.length) return "";
  const nombres = fl.canales.map(c => esc(pieza(c).nombre));
  return `<details open><summary><strong>Qué cambia entre ${nombres.join(" y ")}</strong></summary><div class="tabla">${
    tabla(["Paso", ...nombres], cambian.map(n => [`${n.num} ${esc(n.corto || n.decision)}`, ...fl.canales.map(c => {
      const [m] = resolver([n], c);
      return m ? `${txt(m.simple)}${m.codigo ? `<span class="nota"><code>${esc(m.codigo)}</code></span>` : ""}` : '<span class="nota">No ocurre</span>';
    })]))}</div></details>`;
}

// lo que necesita saber quien llama al flujo: qué envía, qué recibe y qué errores puede dar
function conexion(fl) {
  const http = /^(GET|POST|PUT|PATCH|DELETE) /.test(fl.inicia), duda = '<p><span class="duda">sin confirmar</span></p>';
  if (!http && !fl.ejemplo) return "";
  const json = o => `<pre>${esc(JSON.stringify(o, null, 2))}</pre>`;
  const pares = o => `<dl>${Object.entries(o).map(([k, v]) => `<dt><code>${esc(k)}</code></dt><dd>${txt(v)}</dd>`).join("")}</dl>`;
  const errores = !fl.errores ? duda : Object.keys(fl.errores).length ? pares(fl.errores) : "<p>Ninguno especial</p>";
  return `<details><summary><strong>Conexión:</strong> qué se envía, qué responde y qué errores da</summary><div class="dentro">
    <div><h3>Se envía</h3>${fl.envia ? (Object.keys(fl.envia).length ? json(fl.envia) : "<p>Nada, solo la dirección</p>") : duda}</div>
    <div><h3>Responde</h3>${fl.ejemplo ? json(fl.ejemplo) : duda}${pares(fl.campos || {})}
      ${/^https?:/.test(MIA.contrato) ? `<p><a href="${esc(MIA.contrato)}">Ver todos los campos en Swagger</a></p>` : ""}</div>
    <div><h3>Errores</h3>${errores}</div></div></details>`;
}

// pasos sin documentar y preguntas abiertas, agrupados por quién debe resolverlos
function porCompletar() {
  const filas = Object.entries(EQUIPOS).map(([k, nombre]) => {
    const pasos = F.flatMap((fl, i) => unicos(fl.todos.filter(n => n.pendiente === k).map(n => n.num)).map(num =>
      `Documentar <button class="enlace" data-flujo="${i}" data-ir="${num}" data-bajar>${esc(fl.nombre)}, paso ${num}</button>`));
    const dudas = (MIA.preguntas || []).filter(p => p.para === k).map(p => txt(p.pregunta));
    const piezas = MIA.piezas.filter(p => p.pendiente === k).map(p => `Definir quién es <strong>${esc(p.nombre)}</strong>`);
    return [nombre, [...piezas, ...dudas, ...pasos]];
  }).filter(([, l]) => l.length);
  return filas.length ? `<section class="caja falta"><h2>Por completar</h2>${filas.map(([n, l]) => `<div><h3>${n}</h3>${lista(l)}</div>`).join("")}</section>` : "";
}

// enlace a otra ficha, al flujo y paso exactos si se saben
const aFicha = (id, flujo, paso) => `../../${esc(id)}/index.html${flujo ? "#flujo=" + encodeURIComponent(flujo) + (paso ? "&paso=" + paso : "") : ""}`;
// paso que usa una parte compartida de un módulo: se explica una sola vez, en la ficha de ese módulo
const porDentro = s => s.ver && !s.en && pieza(s.a).ficha ? `<p><a href="${aFicha(pieza(s.a).ficha, s.ver)}">Ver cómo lo hace ${esc(pieza(s.a).nombre)}</a></p>` : "";

const validacionesDe = s => s.validaciones ? `<p class="nota">Se revisan en orden y todas deben cumplirse. La primera que falla termina el flujo.</p>
  <ol class="mini">${s.validaciones.map(v => `<li><strong>${txt(v.si)}</strong><span class="nota">Responde: ${txt(v.responde)}</span>${
    v.codigo ? `<span class="nota"><code>${esc(v.codigo)}</code></span>` : ""}</li>`).join("")}</ol>` : "";
// tabla de decisión: la última columna es el camino que se sigue, y al hacer clic se elige
const reglasDe = s => s.reglas ? `<div class="mini"><table><thead><tr>${[...s.reglas.columnas, "Resultado"].map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${
  s.reglas.filas.map(fila => {
    const k = s.caminos.findIndex(c => c.si === fila.at(-1));
    return `<tr class="${k === camino(s) ? "elegida" : ""}">${fila.slice(0, -1).map(t => `<td>${txt(t)}</td>`).join("")}<td><button class="enlace" data-camino="${k}" data-de="${s.num}">${txt(fila.at(-1))}</button></td></tr>`;
  }).join("")}</tbody></table></div>` : "";

function pintar() {
  const hay = cual => vistaDe(F[f], cual).todos.length > 0;
  if (!hay(capa)) capa = "todo";
  const fl = vistaDe(F[f], capa), r = ruta(fl.nodos);
  let i = r.lista.findIndex(n => n.num === nodo);
  if (i < 0) { i = 0; nodo = r.lista[0].num; }
  const s = r.lista[i], ultimo = i === r.lista.length - 1;
  $("filtros").innerHTML = (fl.canales?.length > 1 ? grupo("Por dónde entra", "canal", canalDe(fl), fl.canales.map(c => [c, pieza(c).nombre])) : "") +
    grupo("Capa", "capa", capa, [["todo", "Todo junto"], ["front", "Front"], ["back", "Back"], ["base", "Base de datos"]].map(([v, t]) => [v, t, !hay(v)])) +
    grupo("Tipo de diagrama", "ver", ver, [["secuencia", "Secuencia"], ["mapa", "Mapa simple"]]) +
    (ver === "secuencia" && fl.todos.some(n => n.caminos) ? grupo("Caminos", "caminos", despliegue(fl), [["todos", "Todos los caminos"], ["uno", "Solo el elegido"]]) : "");
  document.querySelectorAll("[data-flujo]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.flujo === f));
  $("para").innerHTML = txt(fl.para) + (ver === "secuencia" && fl.todos.some(n => n.logs) ? '<span class="nota">▤ = deja logs</span>' : "") +
    (ver === "secuencia" && fl.todos.some(n => n.ver) ? '<span class="nota">↗ = se explica en la ficha de ese módulo</span>' : "");
  $("lienzo").innerHTML = ver === "mapa" ? mapa(fl, s) : secuencia(fl, s);
  $("nums").innerHTML = r.lista.map(n => `<button data-ir="${n.num}" aria-label="Paso ${n.num}: ${esc(n.corto || n.decision)}" ${n === s ? 'aria-current="step"' : ""}>${n.num}</button>`).join("");
  const c = s.caminos?.[camino(s)], dato = (t, d) => d ? `<div><dt>${t}</dt><dd>${d}</dd></div>` : "";
  $("texto").innerHTML = `<h3>${s.num} ${txt(s.corto || s.decision)}</h3><p>${txt(s.simple)}</p>` +
    porDentro(s) + (s.ficha ? `<p><a href="${aFicha(s.ficha)}">Abrir la otra ficha</a></p>`
      : s.flujo ? `<p><button class="enlace" data-flujo="${F.findIndex(x => x.nombre === s.flujo)}" data-bajar>Abrir "${esc(s.flujo)}"</button></p>` : "") +
    (s.solo ? `<p><strong>Solo en ${esc(pieza(s.solo).nombre)}.</strong></p>` : "") +
    (s.caminos ? `<div class="opciones">${s.caminos.map((o, k) =>
      `<button class="opcion" data-camino="${k}" data-de="${s.num}" aria-pressed="${o === c}">${letra(k)}. ${txt(o.si)}<span>${esc(destino(o))}</span></button>`).join("")}</div>` : "") +
    reglasDe(s) + validacionesDe(s) +
    (s.falla ? `<p><strong>¿Y si algo sale mal?</strong> ${txt(s.falla)}</p>` : "") +
    (ultimo && r.fin ? `<p class="alto"><strong>El flujo termina aquí.</strong> ${txt(r.fin)}</p>` : "") +
    `<dl class="datos-paso">${dato("Condición", c?.condicion && `<code>${esc(c.condicion)}</code>`)}
      ${dato("Base de datos", s.tabla && `${s.uso === "lee" ? "Lee" : "Escribe en"} <code>${esc(pieza(s.a).nombre)}.${esc(s.tabla)}</code>`)}
      ${dato("Procedimiento", s.procedimiento && `<code>${esc(pieza(s.a).nombre)}.${esc(s.procedimiento)}</code>`)}
      ${dato("Endpoint que llama", s.endpoint && `<code>${esc(s.endpoint)}</code>`)}
      ${dato("Servicio que llama", s.servicio && `<code>${esc(direccion(s.servicio))}</code>`)}
      ${dato("Mensaje en la cola", s.cola && `<code>${esc(s.cola)}</code><span class="nota">Quien lo envía no espera respuesta.</span>`)}
      ${dato("Qué devuelve", txt(devuelve(s)))}
      ${dato("En el código", s.codigo && `<code>${esc(s.codigo)}</code>`)}
      ${dato("Depende del parámetro", s.parametros?.map(botonParam).join(", "))}</dl>` +
    (s.logs ? `<p class="nota">Hay logs aquí: ${txt(s.logs)}</p>` : "");
  $("antes").disabled = i === 0;
  $("sigue").disabled = ultimo;
  $("antes").dataset.ir = r.lista[i-1]?.num ?? "";
  $("sigue").dataset.ir = r.lista[i+1]?.num ?? "";
  if (!document.querySelector(`#respuesta [data-f="${f}"]`)) $("respuesta").innerHTML = `<span data-f="${f}" hidden></span>` + diferencias(F[f]) + conexion(fl);
  const L = $("lienzo"), m = L.querySelector(".msj.on, .rotulo.on") || L.querySelector(".pieza.on");
  if (m && L.scrollWidth > L.clientWidth) {
    const a = m.getBoundingClientRect(), b = L.getBoundingClientRect();
    L.scrollLeft += a.left + a.width/2 - b.left - b.width/2;
  }
  if (m && L.scrollHeight > L.clientHeight) {
    const a = m.getBoundingClientRect(), b = L.getBoundingClientRect();
    if (a.top < b.top + 100 || a.bottom > b.bottom - 10) L.scrollTop += a.top - b.top - b.height/2;
  }
  history.replaceState(null, "", `#flujo=${f+1}&paso=${nodo}&ver=${ver}&capa=${capa}${fl.canales ? "&canal=" + canalDe(fl) : ""}${origenes.length && !enfocado() ? "&todo=1" : ""}${conOrigen(origenes)}`);
}

// "POST /v1/x" + "www.servicio.com" = "POST www.servicio.com/v1/x"; sin url se muestra la propiedad
const direccion = nombre => {
  const v = (MIA.servicios || []).find(v => v.nombre === nombre);
  if (!v) return nombre;
  const base = v.url || (v.propiedad ? `{${v.propiedad}}` : ""), m = /^([A-Z]+) (\/.*)$/.exec(v.ruta || "");
  return m ? `${m[1]} ${base}${m[2]}` : [base, v.ruta].filter(Boolean).join(" ");
};
// archivo de propiedades; "ws-{perfil}.properties" = hay uno por perfil
const archivo = t => /\.(ya?ml|properties)\b/.test(t) ? `<code>${esc(t.replace(/\s*\[\?\]/, ""))}</code>${t.includes("[?]") ? txt("[?]") : ""}${t.includes("{perfil}") ? '<span class="nota">Uno por perfil</span>' : ""}` : txt(t);
const botonParam = p => `<button class="enlace" data-param="${esc(p)}">${esc(p)}</button>`;
const tabla = (cab, filas) => filas.length ? `<table><thead><tr>${cab.map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${
  filas.map(([a, ...r]) => `<tr><th scope="row">${a}</th>${r.map(c => `<td>${c || GUION}</td>`).join("")}</tr>`).join("")}</tbody></table>` : NADA;
const lista = a => a.length ? `<ul>${a.map(i => `<li>${i}</li>`).join("")}</ul>` : "";

function fijo() {
  const esFront = p => ["pantalla", "app"].includes(p.tipo);
  document.title = MIA.nombre;
  document.body.dataset.tipo = TIPO;
  $("cabeza").style.setProperty("--tipo", `var(--${TIPO})`);
  $("cabeza").innerHTML = `<p class="nota" id="clase">${{modulos: "Módulo", transversales: "Transversal"}[TIPO] || "Funcionalidad"}</p><h1>${esc(MIA.nombre)}</h1><p class="resumen">${txt(MIA.resumen)}</p>
    <p class="estado ${esc(MIA.estado)}">${esc(MIA.estadoTexto)}</p>
    <dl class="ficha">${Object.entries(MIA.ficha).map(([k,v]) => `<div><dt>${esc(k)}</dt><dd>${txt(v)}</dd></div>`).join("")}${
      MIA.transversales?.length ? `<div><dt>Transversales utilizados</dt><dd>${MIA.transversales.map(t => t.ficha ? `<a href="${aFicha(t.ficha)}">${esc(t.nombre)}</a>` : txt(t.nombre)).join(", ")}</dd></div>` : ""}</dl>`;
  $("pestanas").innerHTML = F.map((fl, i) => `<button class="opcion" data-flujo="${i}">${esc(fl.nombre)}<span>${esc(fl.inicia)}</span></button>`).join("");

  $("t-vistazo").innerHTML = tabla(["Qué hace", "Cómo empieza", "Tablas y procedimientos", "Servicios", "Parámetros"], F.map((fl, i) => {
    const usos = unicos(fl.todos.filter(n => n.tabla).map(n => n.a + "|" + n.tabla)).map(k => k.split("|"));
    return [`<button class="enlace" data-flujo="${i}" data-bajar>${esc(fl.nombre)}</button><span class="nota">${txt(fl.para)}</span>` +
        (fl.piezas.some(esFront) ? `<span class="nota">Desde: ${esc(fl.piezas.filter(esFront).map(p => p.nombre).join(" y "))}</span>` : ""),
      /^(GET|POST|PUT|PATCH|DELETE) /.test(fl.inicia) ? `<code>${esc(fl.inicia)}</code>` : txt(fl.inicia),
      lista([...usos.map(([b, t]) => `<code>${esc(pieza(b).nombre)}.${esc(t)}</code> ${usoDe(fl, b, t)}`),
        ...unicos(fl.todos.filter(n => n.procedimiento).map(n => `<code>${esc(pieza(n.a).nombre)}.${esc(n.procedimiento)}</code> ejecuta`))]),
      lista(fl.piezas.filter(p => p.tipo === "externo").map(p => esc(p.nombre))),
      lista(unicos(fl.todos.flatMap(n => n.parametros || [])).map(botonParam))];
  }));

  // por capas
  const esBack = p => p.tipo === "back", esBase = p => p.tipo === "base";
  const guia = filtro => MIA.piezas.filter(filtro).map(p => `<strong>${esc(p.nombre)}</strong>` +
    ([p.tecnologia, p.repositorio && "repositorio " + p.repositorio].filter(Boolean).map(t => ": " + txt(t))[0] || "") +
    (p.tecnologia && p.repositorio ? `, repositorio <code>${esc(p.repositorio)}</code>` : "")).join(" · ");
  const bajar = (fl, i) => `<button class="enlace" data-flujo="${i}" data-bajar>${esc(fl.nombre)}</button>`;
  $("completar").innerHTML = porCompletar();
  const toca = (n, filtro) => activas(n).map(pieza).some(filtro);
  $("s-front").hidden = !MIA.piezas.some(esFront);
  $("g-front").innerHTML = guia(esFront);
  $("g-back").innerHTML = guia(esBack);
  $("g-base").innerHTML = guia(esBase);
  const backs = MIA.piezas.filter(esBack);
  $("t-modulos").hidden = !backs.some(p => p.clase);
  $("t-modulos").innerHTML = tabla(["Módulo", "Repositorio", "Qué hace aquí", "Flujos que pasan por él"], backs.map(p =>
    [`<strong id="modulo-${esc(p.id)}" tabindex="-1">${p.ficha ? `<a href="${aFicha(p.ficha)}">${esc(p.nombre)}</a>` : esc(p.nombre)}</strong>`, p.repositorio && `<code>${esc(p.repositorio)}</code>`, txt(p.para),
     lista(F.map((fl, i) => fl.piezas.includes(p) && bajar(fl, i)).filter(Boolean))]));
  $("t-front").innerHTML = tabla(["Pantalla", "Dónde está", "Ruta", "En el código", "Flujos que la usan"], (MIA.pantallas || []).map(p =>
    [`<strong>${esc(p.nombre)}</strong><span class="nota">${txt(p.para)}</span>`, esc(pieza(p.en).nombre), p.ruta && `<code>${esc(p.ruta)}</code>`, p.codigo && `<code>${esc(p.codigo)}</code>`,
     lista(F.map((fl, i) => fl.todos.some(n => `${n.codigo}.`.startsWith(`${p.codigo}.`) && toca(n, q => q.id === p.en)) && bajar(fl, i)).filter(Boolean))]));
  $("t-back").innerHTML = tabla(["Endpoint o proceso", "Flujo", "Empieza en", "Clases que participan"], F.map((fl, i) => [fl, i, fl.todos.filter(n => n.codigo && toca(n, esBack)).map(n => n.codigo)])
    .filter(([, , c]) => c.length).map(([fl, i, c]) =>
      [(/^[A-Z]+ \//.test(fl.inicia) ? `<code>${esc(fl.inicia)}</code>` : txt(fl.inicia)) + unicos(fl.todos.map(n => n.endpoint).filter(Boolean)).map(t => `<br><code>${esc(t)}</code>`).join(""), bajar(fl, i), `<code>${esc(c[0])}</code>`,
       unicos(c.map(t => t.split(".")[0])).map(t => `<code>${esc(t)}</code>`).join(" ")]));

  const declaradas = [...MIA.tablas];
  F.flatMap(fl => fl.todos).filter(n => n.tabla).forEach(n => {
    if (!declaradas.some(t => t.base === n.a && t.tabla === n.tabla)) declaradas.push({base: n.a, tabla: n.tabla, para: "Falta describirla [?]"});
  });
  MIA.parametros.filter(p => p.tabla && !declaradas.some(t => t.base === p.base && t.tabla === p.tabla))
    .forEach(p => declaradas.push({base: p.base, tabla: p.tabla, para: "Falta describirla [?]"}));
  const completo = t => `${pieza(t.base).nombre}.${t.tabla}`;
  const esParam = nombre => TABLAS?.parametricas?.includes(nombre), esOtra = nombre => TABLAS?.otras?.includes(nombre);
  $("t-tablas").innerHTML = tabla(["Base", "Tabla", "Para qué sirve", "Quién la usa"], declaradas.map(t =>
    [esc(pieza(t.base).nombre), `<code id="tabla-${esc(completo(t))}" tabindex="-1">${esc(t.tabla)}</code>${esParam(completo(t)) ? '<br><span class="sello">Paramétrica</span>' : ""}`, txt(t.para) +
       (MIA.parametros.some(p => p.base === t.base && p.tabla === t.tabla) ? `<span class="nota">Parámetros: ${MIA.parametros.filter(p => p.base === t.base && p.tabla === t.tabla).map(p => botonParam(p.nombre)).join(", ")}</span>` : ""),
     lista(F.map((fl, i) => [usoDe(fl, t.base, t.tabla), fl, i]).filter(u => u[0]).map(([u, fl, i]) =>
       `<button class="enlace" data-flujo="${i}" data-bajar>${esc(fl.nombre)}</button> ${u}`))]));

  // servicios web y procedimientos: la sección solo sale si hay alguno
  const todos = F.flatMap((fl, i) => fl.todos.map(n => ({n, fl, i})));
  const codigos = us => unicos(us.map(u => u.n.codigo).filter(Boolean)).map(c => `<code>${esc(c)}</code>`).join(" ");
  const pasos = us => lista(unicos(us.map(({n, fl, i}) => `<button class="enlace" data-flujo="${i}" data-ir="${n.num}" data-bajar>${esc(fl.nombre)}, paso ${n.num}</button>`)));
  const servicios = (MIA.servicios || []).map(v => {
    const us = todos.filter(u => u.n.servicio === v.nombre);
    return [`<strong>${esc(v.nombre)}</strong>`, `<code>${esc(direccion(v.nombre))}</code>`,
      v.propiedad ? `<code>${esc(v.propiedad)}</code>` : v.url ? "Fija en el código" : txt("[?]"),
      v.origen ? archivo(v.origen) : v.propiedad ? txt("[?]") : "", codigos(us), pasos(us)];
  });
  const conProc = todos.filter(u => u.n.procedimiento), clave = u => `${pieza(u.n.a).nombre}.${u.n.procedimiento}`;
  const procedimientos = unicos(conProc.map(clave)).map(k => {
    const us = conProc.filter(u => clave(u) === k);
    return [`<code>${esc(k)}</code>`, lista(unicos(us.map(u => txt(u.n.simple)))), codigos(us), pasos(us)];
  });
  const hay = servicios.length + procedimientos.length > 0;
  $("ir-llamadas").hidden = !hay;
  $("llamadas").innerHTML = hay ? `<h2>Servicios y procedimientos</h2><p class="guia">Lo que se llama fuera del código de esta aplicación.${servicios.length ? " Lo que va entre llaves es una propiedad: su valor depende del perfil que se ejecute." : ""}</p>` +
    (servicios.length ? `<h3 class="capa">Servicios web</h3><div class="caja tabla">${tabla(["Servicio", "Dirección", "Propiedad que la define", "Archivo", "En el código", "Dónde se usa"], servicios)}</div>` : "") +
    (procedimientos.length ? `<h3 class="capa">Procedimientos de base de datos</h3><div class="caja tabla">${tabla(["Procedimiento", "Para qué se llama", "En el código", "Dónde se usa"], procedimientos)}</div>` : "") : "";

  // todo lo que toca, una sola vez; la clasificación de las tablas sale de TABLAS, en indice.js
  const unicas = unicos(declaradas.map(completo)).sort();
  const fila = (titulo, cosas) => cosas.length ? `<div><strong>${titulo} (${cosas.length}):</strong>${cosas.join("")}</div>` : "";
  const ficha = (dato, valor, nombre = valor, clase = "") => `<button class="ficha-tabla ${clase}" data-${dato}="${esc(valor)}">${esc(nombre)}</button>`;
  const deTablas = (filtro, clase) => unicas.filter(filtro).map(n => ficha("tabla", n, n, clase));
  const deBacks = clase => backs.filter(p => p.clase === clase).map(p => backs.some(b => b.clase) ? ficha("modulo", p.id, p.nombre) : `<a class="ficha-tabla" href="#capas">${esc(p.nombre)}</a>`);
  const alPaso = (nombre, u) => `<button class="ficha-tabla" data-flujo="${u.i}" data-ir="${u.n.num}" data-bajar>${esc(nombre)}</button>`;
  const externos = unicos(F.flatMap(fl => fl.piezas).filter(p => p.tipo === "externo"));
  $("toca").innerHTML = `<div class="caja resumen-tablas">${
    fila("Módulos", deBacks("modulo"))}${fila("Back", deBacks())}${
    fila("Tablas paramétricas", deTablas(esParam, "param"))}${fila("Otras tablas", deTablas(n => !esParam(n) && esOtra(n)))}${
    fila("Tablas sin clasificar", deTablas(n => !esParam(n) && !esOtra(n)))}${
    fila("Procedimientos", unicos(conProc.map(clave)).map(n => `<a class="ficha-tabla" href="#llamadas">${esc(n)}</a>`))}${
    fila("Colas", unicos(todos.map(u => u.n.cola).filter(Boolean)).map(c => alPaso(c, todos.find(u => u.n.cola === c))))}${
    fila("Servicios", externos.map(p => alPaso(p.nombre, todos.find(u => activas(u.n).includes(p.id)))))}</div>`;

  const origen = p => (p.tabla ? `<code>${esc(pieza(p.base).nombre)}.${esc(p.tabla)}</code>` : archivo(p.origen || "[?]")) +
    (p.filtro ? `<span class="nota">Fila: <code>${esc(p.filtro)}</code></span>` : "");
  const delPerfil = p => p.origen && !p.valor ? `<code>{${esc(p.nombre)}}</code><span class="nota">Depende del perfil que se ejecute</span>` : "";
  const valor = p => (p.valor ? `<code>${esc(p.valor)}</code>` : delPerfil(p)) + `<span class="nota"><strong>Formato:</strong> ${txt(p.formato || "[?]")}</span>` +
    (p.siEstaMal ? `<span class="nota"><strong>Si está mal escrito:</strong> ${txt(p.siEstaMal)}</span>` : "");
  $("t-parametros").innerHTML = tabla(["Parámetro", "De dónde sale", "Valor y cómo escribirlo", "Qué controla", "Cuándo se lee", "Dónde influye"], MIA.parametros.map(p =>
    [`<code id="param-${esc(p.nombre)}" tabindex="-1">${esc(p.nombre)}</code>`, origen(p), valor(p),
     `${txt(p.controla)}<span class="nota">${txt(p.siCambia)}</span>`, `${txt(p.cuando)}<span class="nota"><code>${esc(p.codigo)}</code></span>`,
     lista(F.flatMap((fl, i) => unicos(fl.todos.filter(n => n.parametros?.includes(p.nombre)).map(n => n.num)).map(num =>
       `<button class="enlace" data-flujo="${i}" data-ir="${num}" data-bajar>${esc(fl.nombre)}, paso ${num}</button>`)))]));

  $("situacion").innerHTML = [["funciona","Funciona","verde"],["falla","Falla","rojo"],["falta","Falta","amarillo"],["cuidado","Cuidado al tocarla",""]]
    .map(([k,t,c]) => `<div><h3 class="${c}">${t}</h3>${lista((MIA.situacion[k] || []).map(txt)) || "<p>Nada por ahora</p>"}</div>`).join("");
}

/* Lo que depende de otras fichas. Una funcionalidad lee solo los módulos que alcanza;
   un módulo o un transversal las lee todas, para saber quién lo usa. */
async function conexiones() {
  const fichas = {[ID]: MIA}, faltan = TIPO === "funcionalidades" ? enlazadas(MIA) : [...FICHAS || []];
  for (const id of faltan) {
    if (id in fichas) continue;
    fichas[id] = await leerFicha(id, "../../");
    if (TIPO === "funcionalidades") faltan.push(...enlazadas(fichas[id]));
  }
  const red = conectarFichas(fichas);
  const lejos = red.alcanza(ID);
  $("toca").firstElementChild.insertAdjacentHTML("beforeend", unicos(lejos.map(n => n.id)).map(id => {
    const ns = lejos.filter(n => n.id === id), cosas = unicos(ns.flatMap(n => n.cosas));
    return `<div><strong>A través de <a href="${aFicha(id, ns[0].flujo)}">${esc(ns[0].ficha)}</a>:</strong>${cosas.map(c =>
      `<span class="ficha-tabla ${TABLAS?.parametricas?.includes(c) ? "param" : ""}">${esc(c)}</span>`).join("") || '<span class="nota">no toca tablas</span>'}</div>`;
  }).join(""));
  if (TIPO === "modulos") {
    if (red.interno(ID)) $("clase").textContent = "Módulo interno: solo lo llaman otros módulos";
    const inicio = n => (/^[A-Z]+ \//.test(n.inicia) ? `<code>${esc(n.inicia)}</code>` : txt(n.inicia)) + n.endpoints.map(t => `<br><code>${esc(t)}</code>`).join("");
    const lugar = n => n.nums.map(num => `<a href="${aFicha(n.id, n.flujo, num)}">${esc(n.ficha)}, paso ${num}</a>`).join("<br>") +
      `<span class="nota">${esc(n.flujo)}</span>${n.por?.length ? `<span class="nota">A través de: ${esc(n.por.join(", "))}</span>` : ""}`;
    const compartidas = MIA.flujos.flatMap((fl, i) => {
      const parte = `<button class="enlace" data-flujo="${i}" data-bajar>${esc(fl.nombre)}</button>`, donde = red.sitios(ID, fl.nombre);
      return donde.length ? donde.map(n => [parte, inicio(n), lugar(n), "Aquí"]) : [[parte, "", "Ninguna ficha la usa todavía", "Aquí"]];
    });
    const propias = red.propias(ID).map(n => [`<code>${esc(n.que)}</code>`, inicio(n), lugar(n), n.id.startsWith("modulos/") ? "En ese módulo" : "En esa funcionalidad"]);
    $("usan").innerHTML = `<h2>Dónde se aplica este módulo</h2><p class="guia">Lo que puede verse afectado si lo cambias. Solo aparece lo documentado hasta ahora. Lo que usan varias funcionalidades se explica aquí; lo que usa una sola, en ella.</p><div class="caja tabla">${
      tabla(["Parte que se usa", "Endpoint o inicio", "Dónde se aplica", "Dónde se explica"], [...compartidas, ...propias])}</div>`;
  }
  if (TIPO === "transversales") $("usan").innerHTML = `<h2>Dónde actúa</h2><div class="caja resumen-tablas"><div>${
    Object.entries(fichas).filter(([, x]) => x?.transversales?.some(t => t.ficha === ID)).map(([id, x]) => `<a class="ficha-tabla" href="${aFicha(id)}">${esc(x.nombre)}</a>`).join("") || "Ninguna ficha lo nombra todavía"}</div></div>`;
  red.rotos.filter(r => r.id === ID).forEach(r => revision.errores.push(r.mensaje));
}

/* Volver: al abrir otra ficha, la dirección lleva de dónde se viene (ficha, paso y altura de la página).
   Es una lista, para poder volver varias veces: calendario → pedidos → devolver un pedido. */
let origenes = [];
const conOrigen = lista => lista.length ? "&desde=" + encodeURIComponent(JSON.stringify(lista)) : "";
function leerOrigen(texto) {
  try { origenes = JSON.parse(texto) || []; } catch { origenes = []; }
  if (!Array.isArray(origenes)) origenes = [];
  const o = origenes.at(-1);
  if (!o) return;
  $("volver").hidden = false;
  $("volver").title = `Volver a ${o.nombre}`;
  $("volver").setAttribute("href", `../../${o.id}/index.html#${o.donde}${conOrigen(origenes.slice(0, -1))}`);
}
// Enfocado: quien llega a un módulo desde un paso ve solo el flujo que venía siguiendo
const enfocado = () => document.body.classList.contains("enfocado");
const enfocar = si => { document.body.classList.toggle("enfocado", si); $("ver-todo").hidden = !si; };
$("ver-todo").addEventListener("click", () => { enfocar(false); pintar(); scrollTo(0, 0); });
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="../../"]'), [ruta, resto] = a?.getAttribute("href").split("#") || [];
  if (!a || a.id === "volver" || !ruta.endsWith("/index.html")) return;
  const canalAhora = canalDe(F[f]), donde = `flujo=${encodeURIComponent(F[f].nombre)}&paso=${nodo}&ver=${ver}&capa=${capa}${canalAhora ? "&canal=" + canalAhora : ""}${enfocado() ? "" : "&todo=1"}&y=${Math.round(scrollY)}`;
  const limpio = (resto || "").replace(/&?desde=.*/, "");
  a.setAttribute("href", `${ruta}#${limpio}${conOrigen([...origenes, {id: ID, nombre: MIA.nombre, donde}].slice(-5))}`);
});

function ir(num) {          // va a un paso; si está dentro de un camino, lo elige
  const n = F[f].todos.find(n => n.num === num);
  if (!n) return;
  const abrir = () => n.padres.forEach(([d, k]) => elegido[d] = k);
  const esta = lista => lista.some(m => m.num === num);
  abrir();
  if (n.solo) canal = n.solo;
  if (!esta(vistaDe(F[f], capa).todos)) capa = "todo";
  // si un camino elegido antes corta el flujo y no deja llegar, se descarta
  if (!esta(ruta(vistaDe(F[f], capa).nodos).lista)) { elegido = {}; abrir(); }
  nodo = num;
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-ver],[data-capa],[data-canal],[data-caminos],[data-flujo],[data-camino],[data-ir],[data-param],[data-tabla],[data-modulo]");
  if (!b) return;
  const d = b.dataset;
  const destinoDe = ["param", "tabla", "modulo"].find(k => d[k]);
  if (destinoDe) {
    if (enfocado()) { enfocar(false); pintar(); }      // el detalle está en una sección oculta
    const p = $(`${destinoDe}-${d[destinoDe]}`);
    if (p) { p.scrollIntoView({block: "center"}); p.focus({preventScroll: true}); }
    return;
  }
  if (d.ver) ver = d.ver;
  if (d.capa) capa = d.capa;
  if (d.canal) canal = d.canal;
  if (d.caminos) caminos = d.caminos;
  if ("bajar" in d) capa = "todo";
  if (d.flujo) { if (f !== +d.flujo) elegido = {}; f = +d.flujo; nodo = "1"; }
  if (d.camino) { ir(d.de); elegido[d.de] = +d.camino; }
  if (d.ir) ir(d.ir);
  const enPanel = b.closest("#texto, #nums");
  pintar();
  if (enPanel) (d.camino ? $("texto").querySelector(`[data-camino="${d.camino}"]`) : $("nums").querySelector("[aria-current]"))?.focus();
  const filtro = ["ver", "capa", "canal", "caminos"].find(k => d[k]);
  if (filtro) $("filtros").querySelector(`[data-${filtro}="${d[filtro]}"]`)?.focus();
  if ("bajar" in d) $("flujos").scrollIntoView();
});

const revision = revisarFicha(MIA, ID);
try {
  F = MIA.flujos.map(fl => {
    const nodos = numerar(fl.pasos);
    const x = {...fl, nodos, todos: (fl.canales || [null]).flatMap(c => aplanar(resolver(nodos, c)))};
    x.piezas = piezasDe(x);
    return x;
  });
  const h = new URLSearchParams(location.hash.slice(1));
  const porNombre = F.findIndex(fl => fl.nombre === h.get("flujo"));   // así llegan los enlaces desde otras fichas
  f = porNombre >= 0 ? porNombre : Math.min(Math.max((parseInt(h.get("flujo")) || 1) - 1, 0), F.length - 1);
  if (h.get("ver") === "mapa") ver = "mapa";
  if (TIPOS_CAPA[h.get("capa")]) capa = h.get("capa");
  canal = h.get("canal") || "";
  leerOrigen(h.get("desde"));
  enfocar(TIPO === "modulos" && origenes.length > 0 && h.has("flujo") && !h.has("todo"));
  if (h.get("paso")) ir(h.get("paso"));
  const ancla = /^#\w+$/.test(location.hash) && $(location.hash.slice(1));
  fijo();
  pintar();
  const mostrarRevision = () => pintarRevision($("revision"), [{...revision, pendientes: []}]);   // lo pendiente ya sale en "Por completar"
  const llegar = () => h.has("y") ? scrollTo(0, +h.get("y")) : (ancla || (porNombre >= 0 && $("flujos")))?.scrollIntoView?.();
  mostrarRevision();
  llegar();
  conexiones().then(() => { mostrarRevision(); llegar(); });
} catch (err) {
  if (!revision.errores.length) revision.errores.push(err.message);
  document.body.innerHTML = `<main><h1>Esta ficha no se puede mostrar</h1><p class="resumen">Corrige los errores de datos.js y vuelve a cargar la página.</p><div id="revision"></div></main>`;
  pintarRevision($("revision"), [revision]);
  throw err;
}
