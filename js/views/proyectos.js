// Proyectos y tareas por área, con responsable, fecha límite y % de avance.
import { CONFIG } from '../config.js';
import * as db from '../db.js';
import { store } from '../db.js';
import { app } from '../estado.js';
import { esc, $, fecha, fechaCorta, hoy, diasHasta, toast, intentar, confirmar, modal, opciones, datosForm, barra, vacio } from '../ui.js';
import { avanceProyecto, suma } from '../calc.js';

const f = { estatus: 'activo', area: '', soloPendientes: false };
const ESTATUS = [['activo', 'Activo'], ['pausado', 'Pausado'], ['terminado', 'Terminado']];
const norm = (x) => (x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const colorArea = (a) => `area-${CONFIG.AREAS.indexOf(a)}`;

export function vistaProyectos(main, { params }) {
  if (params[0]) return detalle(main, params[0]);
  const proyectos = store.data.proyectos.filter((p) => f.estatus === 'todos' || p.estatus === f.estatus)
    .sort((a, b) => (a.fecha || '9999') < (b.fecha || '9999') ? -1 : 1);
  const yo = norm(store.perfil.nombre);
  const misTareas = store.data.tareas.filter((t) => t.avance < 100 && norm(t.responsable) && (norm(t.responsable).includes(yo) || yo.includes(norm(t.responsable))))
    .sort((a, b) => (a.fecha_limite || '9999') < (b.fecha_limite || '9999') ? -1 : 1);
  const nombreProy = new Map(store.data.proyectos.map((p) => [p.id, p.nombre]));

  main.innerHTML = `
  ${app.encabezado('Proyectos', 'Eventos y proyectos del apostolado · tareas por área', '<button class="btn" id="btn-nuevo-proy">+ Nuevo proyecto</button>')}
  ${misTareas.length ? `<section class="tarjeta">
    <h2>Mis tareas (${misTareas.length})</h2>
    <ul class="lista">${misTareas.slice(0, 8).map((t) => `<li><a href="#/proyectos/${t.proyecto_id}"><b>${esc(t.titulo)}</b> <small class="tenue">· ${esc(nombreProy.get(t.proyecto_id) || '')}</small></a>${chipFecha(t)}</li>`).join('')}</ul>
  </section>` : ''}
  <div class="chips-filtro">${[...ESTATUS, ['todos', 'Todos']].map(([k, t]) => `<button class="chip-btn ${f.estatus === k ? 'activo' : ''}" data-estatus="${k}">${t}</button>`).join('')}</div>
  ${proyectos.length ? `<div class="proyectos">${proyectos.map((p) => {
    const tareas = store.data.tareas.filter((t) => t.proyecto_id === p.id);
    const vencidas = tareas.filter((t) => t.avance < 100 && t.fecha_limite && t.fecha_limite < hoy()).length;
    const av = avanceProyecto(p.id);
    return `<a class="tarjeta proyecto" href="#/proyectos/${p.id}">
      <div class="tarjeta-cab"><h2>${esc(p.nombre)}</h2>${p.fecha ? `<span class="chip">${fecha(p.fecha)}</span>` : ''}</div>
      ${p.descripcion ? `<p class="tenue recorte">${esc(p.descripcion)}</p>` : ''}
      <div class="barra-fila">${barra(av)}<span class="barra-valor">${av}%</span></div>
      <p class="fila-chips"><span class="chip">${tareas.length} tareas</span><span class="chip chip-verde">${tareas.filter((t) => t.avance === 100).length} listas</span>
      ${vencidas ? `<span class="chip chip-rojo">${vencidas} vencidas</span>` : ''}${p.estatus !== 'activo' ? `<span class="chip chip-gris">${p.estatus}</span>` : ''}</p>
    </a>`;
  }).join('')}</div>` : vacio('No hay proyectos aquí. Crea uno con “+ Nuevo proyecto”.')}`;

  $('#btn-nuevo-proy', main).onclick = () => editarProyecto(null);
  main.querySelectorAll('[data-estatus]').forEach((b) => { b.onclick = () => { f.estatus = b.dataset.estatus; app.refrescar(); }; });
}

function chipFecha(t) {
  if (!t.fecha_limite) return `<span class="chip">${t.avance}%</span>`;
  const d = diasHasta(t.fecha_limite);
  const cls = t.avance === 100 ? 'chip-verde' : d < 0 ? 'chip-rojo' : d <= 3 ? 'chip-amarillo' : '';
  return `<span class="chip ${cls}">${t.avance === 100 ? 'Lista' : d < 0 ? `Venció ${fechaCorta(t.fecha_limite)}` : d === 0 ? 'Vence hoy' : fechaCorta(t.fecha_limite)} · ${t.avance}%</span>`;
}

function personas() {
  return [...new Set([...store.data.perfiles.map((p) => p.nombre), ...store.data.voluntarios.filter((v) => v.es_guia).map((v) => v.nombre),
    ...store.data.tareas.map((t) => t.responsable).filter(Boolean)])].sort((a, b) => a.localeCompare(b, 'es'));
}

function detalle(main, id) {
  const p = store.data.proyectos.find((x) => x.id === id);
  if (!p) { main.innerHTML = `${app.encabezado('Proyecto')}${vacio('Este proyecto ya no existe.')}<p><a href="#/proyectos">← Volver</a></p>`; return; }
  const todas = store.data.tareas.filter((t) => t.proyecto_id === id);
  const tareas = todas.filter((t) => (!f.area || t.area === f.area) && (!f.soloPendientes || t.avance < 100))
    .sort((a, b) => (a.avance === 100) - (b.avance === 100) || ((a.fecha_limite || '9999') < (b.fecha_limite || '9999') ? -1 : 1));
  const areasUsadas = CONFIG.AREAS.map((a) => ({ a, t: todas.filter((t) => t.area === a) })).filter((x) => x.t.length);

  main.innerHTML = `
  <p class="migas"><a href="#/proyectos">← Proyectos</a></p>
  ${app.encabezado(p.nombre, `${p.fecha ? `${fecha(p.fecha)} · ` : ''}${ESTATUS.find((e) => e[0] === p.estatus)?.[1] || ''}`, '<button class="btn btn-sec" id="btn-editar-proy">Editar proyecto</button>')}
  <div class="rejilla-2">
    <section class="tarjeta">
      <h2>Avance general</h2>
      <div class="avance-grande"><strong>${avanceProyecto(id)}%</strong>${barra(avanceProyecto(id))}</div>
      ${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ''}
    </section>
    <section class="tarjeta">
      <h2>Por área</h2>
      ${areasUsadas.length ? `<div class="barras">${areasUsadas.map(({ a, t }) => {
        const av = Math.round(suma(t, (x) => x.avance) / t.length);
        return `<div class="barra-fila"><span class="barra-nombre"><i class="punto-area ${colorArea(a)}"></i>${esc(a)}</span>${barra(av)}<span class="barra-valor">${av}%</span></div>`;
      }).join('')}</div>` : vacio('Aún no hay tareas.')}
    </section>
  </div>

  <section class="tarjeta">
    <h2>Nueva tarea</h2>
    <form id="form-tarea" class="form-rejilla" data-conservar autocomplete="off">
      <label class="col-2">¿Qué hay que hacer?<input id="t-titulo" name="titulo" required placeholder="ej. Conseguir piñatas"></label>
      <label>Área<select id="t-area" name="area" required>${opciones(CONFIG.AREAS, f.area, { vacio: 'Elige…' })}</select></label>
      <label>Responsable<input id="t-resp" name="responsable" list="lista-personas" placeholder="¿A quién le toca?">
        <datalist id="lista-personas">${personas().map((n) => `<option value="${esc(n)}">`).join('')}</datalist></label>
      <label>Fecha límite<input id="t-fecha" name="fecha_limite" type="date"></label>
      <label class="col-2">Detalle (opcional)<input id="t-desc" name="descripcion"></label>
      <div class="form-fin col-todo"><button class="btn" type="submit">Agregar tarea</button></div>
    </form>
  </section>

  <section class="tarjeta">
    <div class="tarjeta-cab"><h2>Tareas (${tareas.length})</h2>
      <label class="check"><input type="checkbox" id="t-solo" ${f.soloPendientes ? 'checked' : ''}><span>Solo pendientes</span></label></div>
    <div class="chips-filtro"><button class="chip-btn ${!f.area ? 'activo' : ''}" data-area="">Todas</button>${CONFIG.AREAS.map((a) => `<button class="chip-btn ${f.area === a ? 'activo' : ''}" data-area="${esc(a)}"><i class="punto-area ${colorArea(a)}"></i>${esc(a)}</button>`).join('')}</div>
    ${tareas.length ? `<ul class="tareas">${tareas.map((t) => `
      <li class="tarea ${t.avance === 100 ? 'hecha' : ''}">
        <div class="tarea-info">
          <b>${esc(t.titulo)}</b>
          <div class="fila-chips"><span class="chip ${colorArea(t.area)}">${esc(t.area)}</span><span class="chip">👤 ${esc(t.responsable || 'Sin asignar')}</span>${chipFecha(t)}</div>
          ${t.descripcion ? `<small class="tenue">${esc(t.descripcion)}</small>` : ''}
        </div>
        <div class="tarea-avance">
          <input type="range" min="0" max="100" step="10" value="${t.avance}" data-avance="${t.id}" aria-label="Avance de ${esc(t.titulo)}">
          <output>${t.avance}%</output>
          <button class="btn-texto" data-editar="${t.id}">Editar</button>
        </div>
      </li>`).join('')}</ul>` : vacio('No hay tareas con este filtro.')}
  </section>`;

  $('#btn-editar-proy', main).onclick = () => editarProyecto(p);
  $('#t-solo', main).onchange = (e) => { f.soloPendientes = e.target.checked; app.refrescar(); };
  main.querySelectorAll('[data-area]').forEach((b) => { b.onclick = () => { f.area = b.dataset.area; app.refrescar(); }; });
  main.querySelectorAll('[data-avance]').forEach((r) => {
    r.oninput = () => { r.nextElementSibling.textContent = `${r.value}%`; };
    r.onchange = () => intentar(async () => {
      await db.update('tareas', r.dataset.avance, { avance: Number(r.value), updated_at: new Date().toISOString() });
      if (Number(r.value) === 100) toast('¡Tarea terminada! 🎉');
      app.refrescar();
    });
  });
  main.querySelectorAll('[data-editar]').forEach((b) => { b.onclick = () => editarTarea(store.data.tareas.find((t) => t.id === b.dataset.editar)); });

  const form = $('#form-tarea', main);
  form.onsubmit = (e) => {
    e.preventDefault();
    const d = datosForm(form);
    if (!d.titulo || !d.area) return toast('Escribe la tarea y elige el área', 'error');
    intentar(async () => {
      await db.insert('tareas', { proyecto_id: id, titulo: d.titulo, area: d.area, responsable: d.responsable || null,
        fecha_limite: d.fecha_limite || null, descripcion: d.descripcion || null, creado_por: store.perfil.nombre });
      toast('Tarea agregada'); app.refrescar({ limpiar: ['form-tarea'] });
    }, e.submitter);
  };
}

function editarProyecto(p) {
  modal({
    titulo: p ? 'Editar proyecto' : 'Nuevo proyecto',
    html: `<form class="form-rejilla">
      <label class="col-todo">Nombre<input name="nombre" required value="${esc(p?.nombre || '')}" placeholder="ej. Posada navideña"></label>
      <label>Fecha del evento<input type="date" name="fecha" value="${esc(p?.fecha || '')}"></label>
      ${p ? `<label>Estado<select name="estatus">${opciones(ESTATUS, p.estatus)}</select></label>` : ''}
      <label class="col-todo">Descripción<textarea name="descripcion" rows="3">${esc(p?.descripcion || '')}</textarea></label>
      <div class="acciones-fin col-todo">${p ? '<button type="button" class="btn-texto peligro" data-eliminar>Eliminar proyecto</button>' : ''}<button class="btn" type="submit">Guardar</button></div>
    </form>`,
    alMontar: (m, cerrar) => {
      const form = m.querySelector('form');
      form.onsubmit = (e) => {
        e.preventDefault();
        const d = datosForm(form);
        if (!d.nombre) return toast('Escribe el nombre', 'error');
        intentar(async () => {
          const datos = { nombre: d.nombre, fecha: d.fecha || null, descripcion: d.descripcion || null };
          if (p) { await db.update('proyectos', p.id, { ...datos, estatus: d.estatus }); cerrar(); app.refrescar(); }
          else { const n = await db.insert('proyectos', { ...datos, creado_por: store.perfil.nombre }); cerrar(); app.ir(`#/proyectos/${n.id}`); }
          toast('Guardado');
        }, e.submitter);
      };
      m.querySelector('[data-eliminar]')?.addEventListener('click', async () => {
        if (await confirmar(`¿Eliminar "${p.nombre}" y todas sus tareas?`, { si: 'Eliminar', peligro: true })) {
          intentar(async () => { await db.remove('proyectos', p.id); cerrar(); app.ir('#/proyectos'); });
        }
      });
    },
  });
}

function editarTarea(t) {
  modal({
    titulo: 'Editar tarea',
    html: `<form class="form-rejilla">
      <label class="col-todo">Tarea<input name="titulo" required value="${esc(t.titulo)}"></label>
      <label>Área<select name="area">${opciones(CONFIG.AREAS, t.area)}</select></label>
      <label>Responsable<input name="responsable" list="lista-personas-m" value="${esc(t.responsable || '')}">
        <datalist id="lista-personas-m">${personas().map((n) => `<option value="${esc(n)}">`).join('')}</datalist></label>
      <label>Fecha límite<input type="date" name="fecha_limite" value="${esc(t.fecha_limite || '')}"></label>
      <label>Avance (%)<input type="number" name="avance" min="0" max="100" step="5" value="${t.avance}"></label>
      <label class="col-todo">Detalle<textarea name="descripcion" rows="2">${esc(t.descripcion || '')}</textarea></label>
      <div class="acciones-fin col-todo"><button type="button" class="btn-texto peligro" data-eliminar>Eliminar tarea</button><button class="btn" type="submit">Guardar</button></div>
    </form>`,
    alMontar: (m, cerrar) => {
      const form = m.querySelector('form');
      form.onsubmit = (e) => {
        e.preventDefault();
        const d = datosForm(form);
        const avance = Math.max(0, Math.min(100, parseInt(d.avance, 10) || 0));
        intentar(async () => {
          await db.update('tareas', t.id, { titulo: d.titulo, area: d.area, responsable: d.responsable || null, fecha_limite: d.fecha_limite || null,
            avance, descripcion: d.descripcion || null, updated_at: new Date().toISOString() });
          cerrar(); toast('Guardado'); app.refrescar();
        }, e.submitter);
      };
      m.querySelector('[data-eliminar]').onclick = async () => {
        if (await confirmar(`¿Eliminar la tarea "${t.titulo}"?`, { si: 'Eliminar', peligro: true })) {
          intentar(async () => { await db.remove('tareas', t.id); cerrar(); app.refrescar(); });
        }
      };
    },
  });
}
