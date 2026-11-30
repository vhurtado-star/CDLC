// Listas de cada sábado: quién viene, equipos por zona, guías, coches y rotación.
import { CONFIG, MODO_DEMO } from '../config.js';
import * as db from '../db.js';
import { store } from '../db.js';
import { app } from '../estado.js';
import { ICONOS } from '../iconos.js';
import { esc, $, fechaLarga, fechaCorta, proximoSabado, sumarDias, hoy, toast, intentar, confirmar, modal, opciones, vacio } from '../ui.js';
import { indiceSabados, avisosEquipo, avisoRotacion, historialAntes, sugerirEquipos, zonaCorta, racha } from '../calc.js';

const est = { buscar: '', verTodos: false };
let ultimaFecha = null;

function contexto(fecha) {
  const idx = indiceSabados();
  const sab = store.data.sabados.find((s) => s.fecha === fecha) || null;
  const equipos = sab ? store.data.equipos.filter((e) => e.sabado_id === sab.id).sort((a, b) => a.orden - b.orden) : [];
  const asist = sab ? store.data.asistencias.filter((a) => a.sabado_id === sab.id).map((a) => ({ ...a, vol: idx.vol.get(a.voluntario_id) })).filter((a) => a.vol) : [];
  const miembrosPor = new Map(equipos.map((e) => [e.id, asist.filter((a) => a.equipo_id === e.id)
    .sort((x, y) => (y.voluntario_id === e.guia_id) - (x.voluntario_id === e.guia_id) || x.vol.nombre.localeCompare(y.vol.nombre, 'es'))]));
  return { idx, sab, equipos, asist, miembrosPor, fecha };
}

export function vistaSabados(main, { params }) {
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(params[0] || '') ? params[0] : proximoSabado();
  if (fecha !== ultimaFecha) { est.buscar = ''; ultimaFecha = fecha; }
  const ctx = contexto(fecha);
  const { sab } = ctx;
  const guardados = [...store.data.sabados].sort((a, b) => (a.fecha < b.fecha ? 1 : -1));

  main.innerHTML = `<div id="vista-sab">
  ${app.encabezado('Sábados', 'Lista de equipos por zona · se guarda para cada sábado')}
  <section class="tarjeta nav-sabado">
    <a class="btn-icono" href="#/sabados/${sumarDias(fecha, -7)}" aria-label="Sábado anterior">‹</a>
    <div class="nav-sabado-centro">
      <p class="fecha-grande">${esc(fechaLarga(fecha))}</p>
      <div class="fila-chips">
        ${fecha === proximoSabado() ? '<span class="chip chip-azul">Próximo sábado</span>' : fecha < hoy() ? '<span class="chip chip-gris">Ya pasó</span>' : ''}
        <select id="sb-ir" class="sel-chico" aria-label="Ir a una lista guardada">
          <option value="">Listas guardadas…</option>${guardados.map((s) => `<option value="${s.fecha}">${esc(fechaLarga(s.fecha))}</option>`).join('')}
        </select>
        <input type="date" id="sb-fecha" class="sel-chico" value="${fecha}" aria-label="Elegir fecha">
      </div>
    </div>
    <a class="btn-icono" href="#/sabados/${sumarDias(fecha, 7)}" aria-label="Sábado siguiente">›</a>
  </section>
  ${sab ? cuerpoLista(ctx) : `<section class="tarjeta centrado">
      <p>Todavía no hay lista para este sábado.</p>
      <button class="btn btn-grande" id="btn-crear">Crear la lista</button>
      <p class="tenue">Se crean los equipos con las mismas zonas del último sábado. Después marcas quién viene y la app te sugiere los equipos.</p>
    </section>`}</div>`;

  $('#sb-ir', main).onchange = (e) => { if (e.target.value) app.ir(`#/sabados/${e.target.value}`); };
  $('#sb-fecha', main).onchange = (e) => { if (e.target.value) app.ir(`#/sabados/${e.target.value}`); };
  if (!sab) { $('#btn-crear', main).onclick = (e) => crearLista(fecha, e.currentTarget); return; }
  conectar($('#vista-sab', main), ctx);
}

// ------------------------------------------------------------------ pintar
function cuerpoLista(ctx) {
  const { asist, equipos, miembrosPor, idx, fecha } = ctx;
  const presentes = new Map(asist.map((a) => [a.voluntario_id, a]));
  const hombres = asist.filter((a) => a.vol.sexo === 'H').length;
  const coches = asist.filter((a) => a.lleva_coche).length;
  const sinEquipo = asist.filter((a) => !a.equipo_id);
  const b = norm(est.buscar);
  const activos = store.data.voluntarios.filter((v) => v.activo || presentes.has(v.id))
    .sort((x, y) => (idx.asistenciasPor.get(y.id) || 0) - (idx.asistenciasPor.get(x.id) || 0) || x.nombre.localeCompare(y.nombre, 'es'));
  const filtrados = b ? activos.filter((v) => norm(v.nombre).includes(b)) : activos;
  const mostrar = b || est.verTodos ? filtrados : filtrados.slice(0, 40);
  const exacto = b && activos.some((v) => norm(v.nombre) === b);

  return `
  <section class="tarjeta">
    <div class="tarjeta-cab"><h2>¿Quién viene?</h2>
      <div class="fila-chips"><span class="chip chip-azul">${asist.length} apóstoles</span><span class="chip">${hombres} hombres</span><span class="chip">🚗 ${coches}</span>
      ${sinEquipo.length ? `<span class="chip chip-amarillo">${sinEquipo.length} sin equipo</span>` : ''}</div>
    </div>
    <p class="tenue">Toca un nombre para marcar que viene. Toca 🚗 si ese día trae coche. Los que vienen más seguido salen primero.</p>
    <input id="sb-buscar" class="buscador" type="search" placeholder="Buscar o agregar a alguien nuevo…" value="${esc(est.buscar)}" autocomplete="off">
    <div class="asistencia">
      ${mostrar.map((v) => {
        const a = presentes.get(v.id);
        return `<div class="persona ${a ? 'viene' : ''} ${v.sexo === 'H' ? 'hombre' : ''}">
          <button class="persona-nombre" data-toggle="${v.id}" aria-pressed="${!!a}">${a ? '✓ ' : ''}${esc(v.nombre)}${v.es_guia ? ' <small>guía</small>' : ''}</button>
          ${a ? `<button class="persona-coche ${a.lleva_coche ? 'si' : ''}" data-coche="${a.id}" aria-pressed="${a.lleva_coche}" title="¿Trae coche?">🚗</button>` : ''}
        </div>`;
      }).join('')}
      ${b && !exacto ? `<button class="persona-nueva" id="btn-agregar-nuevo">+ Agregar “${esc(est.buscar.trim())}”</button>` : ''}
      ${!b && !est.verTodos && filtrados.length > 40 ? `<button class="btn-texto" id="btn-ver-todos">Ver todos (${filtrados.length})</button>` : ''}
    </div>
  </section>

  <section class="barra-acciones">
    <button class="btn" id="btn-sugerir">${ICONOS.chispa} Sugerir equipos</button>
    <button class="btn btn-sec" id="btn-whatsapp">${ICONOS.whatsapp} WhatsApp</button>
    <button class="btn btn-sec" id="btn-copiar">${ICONOS.copiar} Copiar texto</button>
    <button class="btn btn-sec" id="btn-link">${ICONOS.enlace} Link para todos</button>
    <button class="btn btn-sec" id="btn-mas-equipo">+ Equipo</button>
  </section>

  ${sinEquipo.length ? `<section class="tarjeta tarjeta-pool">
    <h2>Sin equipo (${sinEquipo.length})</h2>
    <p class="tenue">Toca a cada persona para mandarla a un equipo, o usa “Sugerir equipos”.</p>
    <div class="pool">${sinEquipo.map((a) => `<button class="chip-persona ${a.vol.sexo === 'H' ? 'hombre' : ''}" data-mover="${a.id}">${esc(a.vol.nombre)}${a.lleva_coche ? ' 🚗' : ''}${mini(historialAntes(idx, a.voluntario_id, fecha))}</button>`).join('')}</div>
  </section>` : ''}

  <div class="equipos">${equipos.map((e, i) => tarjetaEquipo(e, i, ctx)).join('')}</div>
  ${!equipos.length ? vacio('No hay equipos. Agrega uno con “+ Equipo”.') : ''}

  <p class="leyenda"><b>Negritas</b> = hombre (mínimo ${CONFIG.MIN_HOMBRES} por equipo) · 🚗 trae coche · Hospitales siempre necesita coche ·
    rotación: <span class="chip chip-amarillo">repite zona</span> <span class="chip chip-rojo">2+ veces seguidas</span> · guías hasta ${CONFIG.LIMITE_GUIA} veces seguidas</p>
  <div class="centrado"><button class="btn-texto peligro" id="btn-borrar-lista">Eliminar la lista de este sábado</button></div>`;
}

const norm = (x) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const mini = (hist) => (hist.length ? ` <small class="historial">${hist.slice(0, 3).map((h) => zonaCorta(h.zona)).join(' · ')}</small>` : '');

function tarjetaEquipo(e, i, ctx) {
  const { idx, equipos, miembrosPor, fecha } = ctx;
  const miembros = miembrosPor.get(e.id) || [];
  const avisos = avisosEquipo(e, miembros, equipos, miembrosPor, idx, fecha);
  const guias = store.data.voluntarios.filter((v) => v.es_guia && v.activo).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const zonas = CONFIG.ZONAS.includes(e.zona) ? CONFIG.ZONAS : [...CONFIG.ZONAS, e.zona];
  const hombres = miembros.filter((m) => m.vol.sexo === 'H').length;
  const nivel = avisos.some((a) => a.nivel === 'rojo') ? 'rojo' : avisos.some((a) => a.nivel === 'amarillo') ? 'amarillo' : 'ok';

  return `<article class="equipo equipo-${nivel}">
    <header class="equipo-cab">
      <span class="equipo-num">${i + 1}</span>
      <select class="equipo-zona" data-zona="${e.id}" aria-label="Zona">${opciones(zonas, e.zona)}<option value="__otra">Otra zona…</option></select>
      <span class="equipo-cuenta">${miembros.length} · ${hombres}H · 🚗${miembros.filter((m) => m.lleva_coche).length}</span>
      <button class="btn-icono" data-borrar-eq="${e.id}" aria-label="Eliminar equipo">✕</button>
    </header>
    <div class="guias" role="group" aria-label="Guía">
      <span class="guias-et">Guía:</span>
      ${guias.map((g) => {
        const otro = equipos.find((x) => x.guia_id === g.id && x.id !== e.id);
        const r = racha(historialAntes(idx, g.id, fecha), e.zona);
        const alerta = r >= CONFIG.LIMITE_GUIA;
        return `<button class="guia ${e.guia_id === g.id ? 'elegido' : ''} ${otro ? 'ocupado' : ''} ${alerta ? 'alerta' : ''}" data-guia="${g.id}" data-eq="${e.id}"
          title="${otro ? `Ya es guía en ${esc(otro.zona)}` : alerta ? `${r} veces seguidas en ${esc(e.zona)}` : ''}">${esc(nombreCorto(g.nombre))}${alerta ? ' ⚠' : ''}</button>`;
      }).join('')}
    </div>
    ${avisos.length ? `<ul class="avisos">${avisos.map((a) => `<li class="aviso-${a.nivel}">${esc(a.texto)}</li>`).join('')}</ul>` : '<p class="ok-equipo">✓ Equipo completo</p>'}
    <ol class="miembros">${miembros.map((m) => {
      const esGuia = m.voluntario_id === e.guia_id;
      const av = avisoRotacion('', historialAntes(idx, m.voluntario_id, fecha), e.zona, esGuia);
      return `<li class="${m.vol.sexo === 'H' ? 'hombre' : ''}">
        <span class="m-nombre">${esc(m.vol.nombre)}${esGuia ? ' <span class="chip chip-azul">guía</span>' : ''}${av ? ` <span class="punto-aviso ${av.nivel}" title="${esc(av.texto.trim())}"></span>` : ''}${mini(historialAntes(idx, m.voluntario_id, fecha))}</span>
        <span class="m-acciones">
          <button class="persona-coche ${m.lleva_coche ? 'si' : ''}" data-coche="${m.id}" aria-pressed="${m.lleva_coche}" title="¿Trae coche?">🚗</button>
          <button class="btn-texto" data-mover="${m.id}">Mover</button>
        </span></li>`;
    }).join('')}</ol>
    <footer class="equipo-pie">
      <button class="btn-texto" data-agregar="${e.id}">+ Agregar persona</button>
      <button class="btn-texto" data-emergencia="${e.id}">${ICONOS.telefono} Emergencias</button>
    </footer>
  </article>`;
}

const nombreCorto = (n) => { const p = n.split(' '); return p.length > 1 && p[0].length > 3 ? `${p[0]} ${p[1][0]}.` : n; };

// ------------------------------------------------------------------ acciones
async function crearLista(fecha, boton) {
  await intentar(async () => {
    const anterior = [...store.data.sabados].filter((s) => s.fecha < fecha).sort((a, b) => (a.fecha < b.fecha ? 1 : -1))[0];
    const zonas = anterior ? store.data.equipos.filter((e) => e.sabado_id === anterior.id).sort((a, b) => a.orden - b.orden).map((e) => e.zona) : [];
    const sab = await db.insert('sabados', { fecha });
    const lista = zonas.length ? zonas : CONFIG.EQUIPOS_POR_DEFECTO;
    for (let i = 0; i < lista.length; i++) await db.insert('equipos', { sabado_id: sab.id, zona: lista[i], orden: i });
    toast('Lista creada. Ahora marca quién viene.');
    app.refrescar();
  }, boton);
}

function conectar(main, ctx) {
  const { sab, fecha } = ctx;
  const buscar = $('#sb-buscar', main);
  buscar.oninput = () => { est.buscar = buscar.value; app.refrescar(); };
  buscar.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); const nuevo = $('#btn-agregar-nuevo'); if (nuevo) nuevo.click(); } };
  $('#btn-ver-todos', main)?.addEventListener('click', () => { est.verTodos = true; app.refrescar(); });
  $('#btn-agregar-nuevo', main)?.addEventListener('click', () => altaRapida(est.buscar.trim(), sab));

  main.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    const d = t.dataset;
    if (d.toggle) return togglePresencia(sab, d.toggle, t);
    if (d.coche) return intentar(async () => {
      const a = store.data.asistencias.find((x) => x.id === d.coche);
      await db.update('asistencias', a.id, { lleva_coche: !a.lleva_coche }); app.refrescar();
    }, t);
    if (d.guia) return elegirGuia(sab, d.eq, d.guia, t);
    if (d.mover) return moverPersona(d.mover, contexto(fecha));
    if (d.agregar) return agregarAEquipo(d.agregar, contexto(fecha));
    if (d.emergencia) return emergencias(d.emergencia, contexto(fecha));
    if (d.borrarEq) return borrarEquipo(d.borrarEq);
  });
  main.querySelectorAll('[data-zona]').forEach((s) => {
    s.onchange = async () => {
      let zona = s.value;
      if (zona === '__otra') { zona = prompt('Nombre de la zona'); if (!zona) { app.refrescar(); return; } }
      intentar(async () => { await db.update('equipos', s.dataset.zona, { zona: zona.trim() }); app.refrescar(); });
    };
  });
  $('#btn-sugerir', main).onclick = (e) => sugerir(contexto(fecha), e.currentTarget);
  $('#btn-mas-equipo', main).onclick = (e) => intentar(async () => {
    const orden = Math.max(-1, ...ctx.equipos.map((x) => x.orden)) + 1;
    const usadas = ctx.equipos.map((x) => x.zona);
    await db.insert('equipos', { sabado_id: sab.id, zona: CONFIG.ZONAS.find((z) => !usadas.includes(z)) || 'Calles', orden });
    app.refrescar();
  }, e.currentTarget);
  $('#btn-whatsapp', main).onclick = () => window.open(`https://wa.me/?text=${encodeURIComponent(textoLista(contexto(fecha)))}`, '_blank');
  $('#btn-copiar', main).onclick = () => copiar(textoLista(contexto(fecha)), 'Lista copiada. Pégala en WhatsApp.');
  $('#btn-link', main).onclick = () => linkPublico(fecha);
  $('#btn-borrar-lista', main).onclick = async () => {
    if (await confirmar(`¿Eliminar la lista del ${fechaLarga(fecha)}? Se borran equipos y asistencia de ese día.`, { si: 'Eliminar lista', peligro: true })) {
      intentar(async () => { await db.remove('sabados', sab.id); toast('Lista eliminada'); app.refrescar(); });
    }
  };
}

async function togglePresencia(sab, volId, boton) {
  await intentar(async () => {
    const a = store.data.asistencias.find((x) => x.sabado_id === sab.id && x.voluntario_id === volId);
    if (a) {
      const eqGuia = store.data.equipos.find((e) => e.sabado_id === sab.id && e.guia_id === volId);
      if (eqGuia) await db.update('equipos', eqGuia.id, { guia_id: null });
      await db.remove('asistencias', a.id);
    } else {
      await db.insert('asistencias', { sabado_id: sab.id, voluntario_id: volId, lleva_coche: false });
    }
    app.refrescar();
  }, boton);
}

async function elegirGuia(sab, eqId, volId, boton) {
  await intentar(async () => {
    const eq = store.data.equipos.find((e) => e.id === eqId);
    if (eq.guia_id === volId) { await db.update('equipos', eqId, { guia_id: null }); app.refrescar(); return; }
    const otro = store.data.equipos.find((e) => e.sabado_id === sab.id && e.guia_id === volId && e.id !== eqId);
    if (otro) await db.update('equipos', otro.id, { guia_id: null });
    await db.update('equipos', eqId, { guia_id: volId });
    const a = store.data.asistencias.find((x) => x.sabado_id === sab.id && x.voluntario_id === volId);
    if (a) { if (a.equipo_id !== eqId) await db.update('asistencias', a.id, { equipo_id: eqId }); }
    else await db.insert('asistencias', { sabado_id: sab.id, voluntario_id: volId, equipo_id: eqId, lleva_coche: false });
    app.refrescar();
  }, boton);
}

async function asignar(asisId, eqId) {
  const a = store.data.asistencias.find((x) => x.id === asisId);
  if (!a || a.equipo_id === eqId) return;
  const eqViejo = store.data.equipos.find((e) => e.id === a.equipo_id);
  if (eqViejo?.guia_id === a.voluntario_id) await db.update('equipos', eqViejo.id, { guia_id: null });
  await db.update('asistencias', a.id, { equipo_id: eqId });
}

function filaDestino(e, ctx, volId, nombre) {
  const m = ctx.miembrosPor.get(e.id) || [];
  const g = ctx.idx.vol.get(e.guia_id);
  const av = avisoRotacion(nombre, historialAntes(ctx.idx, volId, ctx.fecha), e.zona, false);
  return `<button class="destino" data-destino="${e.id}">
    <span><b>${esc(e.zona)}</b> <small class="tenue">${g ? `· ${esc(g.nombre)}` : '· sin guía'} · ${m.length} personas · ${m.filter((x) => x.vol.sexo === 'H').length}H · 🚗${m.filter((x) => x.lleva_coche).length}</small></span>
    ${av ? `<span class="aviso-${av.nivel} aviso-mini">${esc(av.nivel === 'rojo' ? 'Varias veces seguidas aquí' : 'Estuvo aquí la última vez')}</span>` : '<span class="aviso-ok aviso-mini">✓</span>'}
  </button>`;
}

function moverPersona(asisId, ctx) {
  const a = ctx.asist.find((x) => x.id === asisId); if (!a) return;
  const hist = historialAntes(ctx.idx, a.voluntario_id, ctx.fecha);
  modal({
    titulo: `¿A dónde va ${a.vol.nombre}?`,
    html: `${hist.length ? `<p class="tenue">Últimas veces: ${hist.slice(0, 4).map((h) => `${esc(h.zona)} (${fechaCorta(h.fecha)})`).join(' · ')}</p>` : '<p class="tenue">Primera vez que viene.</p>'}
      <div class="destinos">${ctx.equipos.filter((e) => e.id !== a.equipo_id).map((e) => filaDestino(e, ctx, a.voluntario_id, a.vol.nombre)).join('')}</div>
      ${a.equipo_id ? '<button class="btn btn-sec" data-destino="">Quitar del equipo (queda sin equipo)</button>' : ''}`,
    alMontar: (m, cerrar) => m.addEventListener('click', (e) => {
      const b = e.target.closest('[data-destino]'); if (!b) return;
      intentar(async () => { await asignar(a.id, b.dataset.destino || null); cerrar(); app.refrescar(); }, b);
    }),
  });
}

function agregarAEquipo(eqId, ctx) {
  const e = ctx.equipos.find((x) => x.id === eqId);
  const sinEquipo = ctx.asist.filter((a) => !a.equipo_id);
  const presentes = new Set(ctx.asist.map((a) => a.voluntario_id));
  const otros = store.data.voluntarios.filter((v) => v.activo && !presentes.has(v.id)).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const fila = (vol, attr) => {
    const av = avisoRotacion('', historialAntes(ctx.idx, vol.id, ctx.fecha), e.zona, false);
    return `<button class="destino ${vol.sexo === 'H' ? 'hombre' : ''}" ${attr}><span>${esc(vol.nombre)}${mini(historialAntes(ctx.idx, vol.id, ctx.fecha))}</span>
      ${av ? `<span class="aviso-${av.nivel} aviso-mini">${av.nivel === 'rojo' ? 'Varias veces aquí' : 'Repite zona'}</span>` : ''}</button>`;
  };
  modal({
    titulo: `Agregar a ${e.zona}`,
    html: `${sinEquipo.length ? `<h4>Vienen y no tienen equipo</h4><div class="destinos">${sinEquipo.map((a) => fila(a.vol, `data-asis="${a.id}"`)).join('')}</div>` : '<p class="tenue">Todos los que vienen ya tienen equipo.</p>'}
      <h4>Otros voluntarios</h4><input class="buscador" id="ag-buscar" placeholder="Buscar…" autocomplete="off">
      <div class="destinos" id="ag-otros">${otros.map((v) => fila(v, `data-vol="${v.id}" data-nombre="${esc(norm(v.nombre))}"`)).join('')}</div>`,
    alMontar: (m, cerrar) => {
      m.querySelector('#ag-buscar').oninput = (ev) => {
        const q = norm(ev.target.value);
        m.querySelectorAll('#ag-otros [data-vol]').forEach((b) => { b.hidden = q && !b.dataset.nombre.includes(q); });
      };
      m.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-asis],[data-vol]'); if (!b) return;
        intentar(async () => {
          if (b.dataset.asis) await asignar(b.dataset.asis, eqId);
          else await db.insert('asistencias', { sabado_id: ctx.sab.id, voluntario_id: b.dataset.vol, equipo_id: eqId, lleva_coche: false });
          b.remove(); app.refrescar(); toast('Agregado');
          if (!m.querySelector('[data-asis],[data-vol]:not([hidden])')) cerrar();
        }, b);
      });
    },
  });
}

function altaRapida(nombre, sab) {
  modal({
    titulo: 'Voluntario nuevo',
    html: `<form class="form-rejilla">
      <label class="col-todo">Nombre completo<input name="nombre" required value="${esc(nombre)}" autocapitalize="words"></label>
      <fieldset class="segmentado col-todo"><legend>Es…</legend>
        <label><input type="radio" name="sexo" value="M" required><span>Mujer</span></label>
        <label><input type="radio" name="sexo" value="H"><span>Hombre</span></label>
      </fieldset>
      <label class="check col-todo"><input type="checkbox" name="coche"><span>🚗 Hoy trae coche</span></label>
      <p class="tenue col-todo">Sus datos de contacto y de emergencia se pueden completar después en Voluntarios (o con el formulario).</p>
      <div class="acciones-fin col-todo"><button class="btn" type="submit">Agregar y marcar que viene</button></div></form>`,
    alMontar: (m, cerrar) => {
      const f = m.querySelector('form');
      f.onsubmit = (e) => {
        e.preventDefault();
        const nom = f.nombre.value.trim(); const sexo = f.sexo.value;
        if (!nom || !sexo) return toast('Escribe el nombre y elige mujer u hombre', 'error');
        intentar(async () => {
          const v = await db.insert('voluntarios', { nombre: nom, sexo, tiene_coche: f.coche.checked });
          await db.insert('asistencias', { sabado_id: sab.id, voluntario_id: v.id, lleva_coche: f.coche.checked });
          est.buscar = ''; cerrar(); toast(`${nom} agregado`); app.refrescar();
        }, e.submitter);
      };
    },
  });
}

function emergencias(eqId, ctx) {
  const e = ctx.equipos.find((x) => x.id === eqId);
  const miembros = ctx.miembrosPor.get(eqId) || [];
  const tel = (t) => (t ? `<a class="tel" href="tel:${esc(t.replace(/[^\d+]/g, ''))}">${ICONOS.telefono} ${esc(t)}</a>` : '<span class="tenue">—</span>');
  modal({
    titulo: `Emergencias · ${e.zona}`,
    html: miembros.length ? `<ul class="lista-emerg">${miembros.map((m) => `<li>
        <div class="emerg-nombre"><b>${esc(m.vol.nombre)}</b> ${tel(m.vol.telefono)}</div>
        ${m.vol.contacto_nombre || m.vol.contacto_telefono ? `<div>Contacto: ${esc(m.vol.contacto_nombre || '')}${m.vol.contacto_parentesco ? ` (${esc(m.vol.contacto_parentesco)})` : ''} ${tel(m.vol.contacto_telefono)}</div>` : '<div class="tenue">Sin contacto de emergencia registrado</div>'}
        ${m.vol.condiciones_medicas ? `<div class="aviso-amarillo aviso-mini">⚕ ${esc(m.vol.condiciones_medicas)}</div>` : ''}
      </li>`).join('')}</ul><p class="tenue">Esta información solo la ven las personas con cuenta.</p>` : vacio('Este equipo no tiene personas todavía.'),
  });
}

async function borrarEquipo(eqId) {
  if (!(await confirmar('¿Eliminar este equipo? Sus integrantes quedan “sin equipo”.', { si: 'Eliminar', peligro: true }))) return;
  intentar(async () => { await db.remove('equipos', eqId); app.refrescar(); });
}

async function sugerir(ctx, boton) {
  if (!ctx.asist.length) return toast('Primero marca quién viene', 'error');
  if (!ctx.equipos.length) return toast('Agrega al menos un equipo', 'error');
  const asignados = ctx.asist.filter((a) => a.equipo_id).length;
  if (asignados && !(await confirmar(`Se van a reacomodar los ${ctx.asist.length} apóstoles que vienen (incluidos los ${asignados} que ya tienen equipo). ¿Continuar?`, { si: 'Sugerir equipos' }))) return;
  await intentar(async () => {
    const { asignacion, guias } = sugerirEquipos(ctx.equipos, ctx.asist, ctx.idx, ctx.fecha);
    const cambiosEq = ctx.equipos.filter((e) => (guias.get(e.id) || null) !== e.guia_id)
      .map((e) => db.update('equipos', e.id, { guia_id: guias.get(e.id) || null }));
    const cambiosAs = ctx.asist.filter((a) => (asignacion.get(a.voluntario_id) || null) !== a.equipo_id)
      .map((a) => db.update('asistencias', a.id, { equipo_id: asignacion.get(a.voluntario_id) || null }));
    await Promise.all([...cambiosEq, ...cambiosAs]);
    const faltanGuias = ctx.equipos.length - guias.size;
    toast(faltanGuias > 0 ? `Listo. Faltan ${faltanGuias} guía(s): no vinieron suficientes.` : 'Equipos sugeridos. Revisa los avisos y ajusta lo que quieras.');
    app.refrescar();
  }, boton);
}

// ------------------------------------------------------------------ compartir
function textoLista(ctx) {
  const lineas = ['*CRISTO DE LA CALLE*', `*${fechaLarga(ctx.fecha).replace(/^./, (c) => c.toUpperCase())}*`, ''];
  ctx.equipos.forEach((e) => {
    const g = ctx.idx.vol.get(e.guia_id);
    lineas.push(`📍 *${e.zona.toUpperCase()}*${g ? ` · Guía: ${g.nombre}` : ''}`);
    (ctx.miembrosPor.get(e.id) || []).forEach((m, i) => {
      const n = m.vol.sexo === 'H' ? `*${m.vol.nombre}*` : m.vol.nombre;
      lineas.push(`${i + 1}. ${n}${m.lleva_coche ? ' 🚗' : ''}`);
    });
    lineas.push('');
  });
  lineas.push('_Negritas: hombres · 🚗 lleva coche_');
  return lineas.join('\n');
}

async function copiar(texto, msg) {
  try { await navigator.clipboard.writeText(texto); toast(msg); }
  catch {
    modal({ titulo: 'Copiar', html: `<textarea class="area-copiar" rows="12" readonly>${esc(texto)}</textarea><p class="tenue">Mantén presionado para copiar.</p>`,
      alMontar: (m) => m.querySelector('textarea').select() });
  }
}

function linkPublico(fecha) {
  const base = location.href.split('#')[0].replace(/index\.html$/, '').replace(/[^/]*$/, '');
  const url = `${base}lista.html?f=${fecha}`;
  modal({
    titulo: 'Link para todos',
    html: `<p>Cualquier persona con este link puede ver la lista de este sábado (solo nombres y zonas, sin teléfonos). Mándalo al grupo de WhatsApp.</p>
      <div class="link-caja"><input readonly value="${esc(url)}" id="link-pub"><button class="btn btn-chico" id="btn-copiar-link">Copiar</button></div>
      ${MODO_DEMO ? '<p class="aviso aviso-amarillo">En modo demostración el link no muestra datos: funciona cuando la app ya está conectada a Supabase.</p>' : ''}
      <div class="acciones-fin"><a class="btn btn-sec" href="${esc(url)}" target="_blank" rel="noopener">Abrir</a>
      <a class="btn" href="https://wa.me/?text=${encodeURIComponent(`Lista del ${fechaLarga(fecha)}: ${url}`)}" target="_blank" rel="noopener">${ICONOS.whatsapp} Enviar por WhatsApp</a></div>`,
    alMontar: (m) => { m.querySelector('#btn-copiar-link').onclick = () => copiar(url, 'Link copiado'); },
  });
}
