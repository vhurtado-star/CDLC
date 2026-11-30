// Directorio de voluntarios (apóstoles) con contactos de emergencia.
import { MODO_DEMO } from '../config.js';
import * as db from '../db.js';
import { store } from '../db.js';
import { app } from '../estado.js';
import { ICONOS } from '../iconos.js';
import { esc, $, fechaCorta, toast, intentar, confirmar, modal, datosForm, vacio } from '../ui.js';
import { indiceSabados, zonaCorta } from '../calc.js';

const f = { buscar: '', filtro: 'activos' };
const FILTROS = [['activos', 'Activos'], ['guias', 'Guías'], ['coche', 'Con coche'], ['sincontacto', 'Sin contacto de emergencia'], ['inactivos', 'Inactivos']];
const norm = (x) => (x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function vistaVoluntarios(main) {
  const idx = indiceSabados();
  const todos = [...store.data.voluntarios].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const pendientes = todos.filter((v) => v.pendiente_revision);
  const b = norm(f.buscar);
  const lista = todos.filter((v) => !v.pendiente_revision).filter((v) => {
    if (b && !norm(`${v.nombre} ${v.telefono || ''}`).includes(b)) return false;
    if (f.filtro === 'inactivos') return !v.activo;
    if (!v.activo) return false;
    if (f.filtro === 'guias') return v.es_guia;
    if (f.filtro === 'coche') return v.tiene_coche;
    if (f.filtro === 'sincontacto') return !v.contacto_telefono;
    return true;
  });
  const sinContacto = todos.filter((v) => v.activo && !v.contacto_telefono).length;
  const urlForm = `${location.href.split('#')[0].replace(/[^/]*$/, '')}voluntario.html`;

  main.innerHTML = `
  ${app.encabezado('Voluntarios', 'Directorio de apóstoles · contactos de emergencia (solo lo ven las personas con cuenta)', '<button class="btn" id="btn-nuevo-vol">+ Voluntario</button>')}

  <section class="tarjeta tarjeta-form-pub">
    <div><h2>Formulario para voluntarios</h2>
      <p class="tenue">Manda este link al grupo para que cada quien registre sus datos y su contacto de emergencia. El formulario solo puede <b>agregar</b>; no deja ver los datos de nadie.
      ${sinContacto ? `<br><b>${sinContacto}</b> voluntarios activos aún no tienen contacto de emergencia.` : ''}</p>
      ${MODO_DEMO ? '<p class="aviso aviso-amarillo">En modo demostración el formulario no guarda: funciona cuando la app ya está conectada a Supabase.</p>' : ''}</div>
    <div class="fila-chips">
      <button class="btn btn-sec btn-chico" id="btn-copiar-form">${ICONOS.copiar} Copiar link</button>
      <a class="btn btn-chico" href="https://wa.me/?text=${encodeURIComponent(`Hola 👋 Para el apostolado Cristo de la Calle, registra tus datos y tu contacto de emergencia aquí: ${urlForm}`)}" target="_blank" rel="noopener">${ICONOS.whatsapp} Enviar</a>
    </div>
  </section>

  ${pendientes.length ? `<section class="tarjeta tarjeta-pool">
    <h2>Llegaron por el formulario (${pendientes.length})</h2>
    <p class="tenue">Revisa que no estén repetidos. Si alguien ya existía, usa “Unir con…” para pasar sus datos al registro que ya tenías.</p>
    <ul class="lista">${pendientes.map((v) => `<li><span><b>${esc(v.nombre)}</b> <small class="tenue">${v.sexo === 'H' ? 'Hombre' : v.sexo === 'M' ? 'Mujer' : ''} · ${esc(v.telefono || 'sin tel.')} · ${fechaCorta(v.created_at)}</small></span>
      <span class="fila-chips"><button class="btn btn-chico" data-aprobar="${v.id}">Aprobar</button><button class="btn btn-sec btn-chico" data-unir="${v.id}">Unir con…</button><button class="btn-texto" data-editar="${v.id}">Ver</button></span></li>`).join('')}</ul>
  </section>` : ''}

  <section class="tarjeta">
    <div class="tarjeta-cab"><h2>Directorio (${lista.length})</h2></div>
    <div class="chips-filtro">${FILTROS.map(([k, t]) => `<button class="chip-btn ${f.filtro === k ? 'activo' : ''}" data-filtro="${k}">${t}</button>`).join('')}</div>
    <input id="v-buscar" class="buscador" type="search" placeholder="Buscar por nombre o teléfono…" value="${esc(f.buscar)}">
    ${lista.length ? `<div class="tabla-envoltura"><table class="tabla">
      <thead><tr><th>Nombre</th><th>Teléfono</th><th>Emergencia</th><th class="num">Sábados</th><th>Últimas zonas</th><th></th></tr></thead>
      <tbody>${lista.map((v) => {
        const h = idx.historial.get(v.id) || [];
        return `<tr>
          <td data-et="Nombre"><span class="${v.sexo === 'H' ? 'negrita' : ''}">${esc(v.nombre)}</span>
            ${v.es_guia ? '<span class="chip chip-azul">guía</span>' : ''}${v.tiene_coche ? ' 🚗' : ''}${!v.sexo ? ' <span class="chip chip-amarillo">falta H/M</span>' : ''}</td>
          <td data-et="Teléfono">${v.telefono ? `<a class="tel" href="tel:${esc(v.telefono.replace(/[^\d+]/g, ''))}">${esc(v.telefono)}</a>` : '<span class="tenue">—</span>'}</td>
          <td data-et="Emergencia">${v.contacto_telefono ? `<span class="chip chip-verde">✓ ${esc(v.contacto_nombre || 'Registrado')}</span>` : '<span class="chip chip-amarillo">Falta</span>'}${v.condiciones_medicas ? ' <span title="Tiene condiciones médicas registradas">⚕</span>' : ''}</td>
          <td data-et="Sábados" class="num">${idx.asistenciasPor.get(v.id) || 0}</td>
          <td data-et="Últimas zonas" class="tenue">${h.slice(0, 3).map((x) => zonaCorta(x.zona)).join(' · ') || '—'}</td>
          <td class="acciones-fila"><button class="btn-texto" data-editar="${v.id}">Editar</button></td></tr>`;
      }).join('')}</tbody></table></div>` : vacio('No hay voluntarios con este filtro.')}
  </section>`;

  $('#btn-nuevo-vol', main).onclick = () => editarVoluntario(null);
  $('#btn-copiar-form', main).onclick = async () => {
    try { await navigator.clipboard.writeText(urlForm); toast('Link copiado'); } catch { prompt('Copia el link:', urlForm); }
  };
  $('#v-buscar', main).oninput = (e) => { f.buscar = e.target.value; app.refrescar(); };
  main.querySelectorAll('[data-filtro]').forEach((b2) => { b2.onclick = () => { f.filtro = b2.dataset.filtro; app.refrescar(); }; });
  main.querySelectorAll('[data-editar]').forEach((b2) => { b2.onclick = () => editarVoluntario(store.data.voluntarios.find((v) => v.id === b2.dataset.editar)); });
  main.querySelectorAll('[data-aprobar]').forEach((b2) => {
    b2.onclick = () => intentar(async () => { await db.update('voluntarios', b2.dataset.aprobar, { pendiente_revision: false }); toast('Aprobado'); app.refrescar(); }, b2);
  });
  main.querySelectorAll('[data-unir]').forEach((b2) => { b2.onclick = () => unir(store.data.voluntarios.find((v) => v.id === b2.dataset.unir)); });
}

export function editarVoluntario(v) {
  modal({
    titulo: v ? v.nombre : 'Nuevo voluntario',
    ancho: 'modal-ancho',
    html: `<form class="form-rejilla" autocomplete="off">
      <label class="col-2">Nombre completo<input name="nombre" required value="${esc(v?.nombre || '')}" autocapitalize="words"></label>
      <fieldset class="segmentado"><legend>Es…</legend>
        <label><input type="radio" name="sexo" value="M" ${v?.sexo === 'M' ? 'checked' : ''}><span>Mujer</span></label>
        <label><input type="radio" name="sexo" value="H" ${v?.sexo === 'H' ? 'checked' : ''}><span>Hombre</span></label>
      </fieldset>
      <label>Teléfono<input name="telefono" type="tel" inputmode="tel" value="${esc(v?.telefono || '')}"></label>
      <label class="check"><input type="checkbox" name="tiene_coche" ${v?.tiene_coche ? 'checked' : ''}><span>🚗 Suele traer coche</span></label>
      <label class="check"><input type="checkbox" name="es_guia" ${v?.es_guia ? 'checked' : ''}><span>Es guía</span></label>
      <h4 class="col-todo">Contacto de emergencia</h4>
      <label>Nombre<input name="contacto_nombre" value="${esc(v?.contacto_nombre || '')}"></label>
      <label>Parentesco<input name="contacto_parentesco" value="${esc(v?.contacto_parentesco || '')}" placeholder="mamá, papá, hermano…"></label>
      <label>Teléfono<input name="contacto_telefono" type="tel" inputmode="tel" value="${esc(v?.contacto_telefono || '')}"></label>
      <label class="col-todo">Alergias o condiciones médicas (opcional)<textarea name="condiciones_medicas" rows="2">${esc(v?.condiciones_medicas || '')}</textarea></label>
      <label class="col-todo">Notas<textarea name="notas" rows="2">${esc(v?.notas || '')}</textarea></label>
      ${v ? `<label class="check col-todo"><input type="checkbox" name="activo" ${v.activo ? 'checked' : ''}><span>Activo (si ya no viene, quítalo para que no salga en las listas)</span></label>` : ''}
      <div class="acciones-fin col-todo">${v ? '<button type="button" class="btn-texto peligro" data-eliminar>Eliminar</button>' : ''}<button class="btn" type="submit">Guardar</button></div>
    </form>`,
    alMontar: (m, cerrar) => {
      const form = m.querySelector('form');
      form.onsubmit = (e) => {
        e.preventDefault();
        const d = datosForm(form);
        if (!d.nombre) return toast('Escribe el nombre', 'error');
        const datos = { nombre: d.nombre, sexo: d.sexo || null, telefono: d.telefono || null, tiene_coche: d.tiene_coche, es_guia: d.es_guia,
          contacto_nombre: d.contacto_nombre || null, contacto_parentesco: d.contacto_parentesco || null, contacto_telefono: d.contacto_telefono || null,
          condiciones_medicas: d.condiciones_medicas || null, notas: d.notas || null };
        if (v) datos.activo = d.activo;
        intentar(async () => {
          if (v) await db.update('voluntarios', v.id, datos); else await db.insert('voluntarios', datos);
          cerrar(); toast('Guardado'); app.refrescar();
        }, e.submitter);
      };
      m.querySelector('[data-eliminar]')?.addEventListener('click', async () => {
        const n = store.data.asistencias.filter((a) => a.voluntario_id === v.id).length;
        const msg = n ? `${v.nombre} tiene ${n} sábados registrados y se borrarían de las listas pasadas. Mejor desmárcalo como "Activo". ¿Eliminar de todos modos?` : `¿Eliminar a ${v.nombre}?`;
        if (await confirmar(msg, { si: 'Eliminar', peligro: true })) intentar(async () => { await db.remove('voluntarios', v.id); cerrar(); app.refrescar(); });
      });
    },
  });
}

// Pasa los datos que llegaron por el formulario a un voluntario que ya existía.
function unir(nuevo) {
  const otros = store.data.voluntarios.filter((v) => v.id !== nuevo.id && !v.pendiente_revision).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const primera = norm(nuevo.nombre).split(' ')[0];
  const parecidos = otros.filter((v) => norm(v.nombre).includes(primera));
  modal({
    titulo: `Unir “${nuevo.nombre}” con…`,
    html: `<p class="tenue">Se copian teléfono, contacto de emergencia y condiciones médicas al registro que elijas, y se borra el duplicado.</p>
      <div class="destinos">${[...parecidos, ...otros.filter((v) => !parecidos.includes(v))].map((v) => `<button class="destino" data-con="${v.id}"><span>${esc(v.nombre)}</span></button>`).join('')}</div>`,
    alMontar: (m, cerrar) => m.addEventListener('click', (e) => {
      const b = e.target.closest('[data-con]'); if (!b) return;
      const destino = store.data.voluntarios.find((v) => v.id === b.dataset.con);
      intentar(async () => {
        const datos = {};
        for (const k of ['sexo', 'telefono', 'contacto_nombre', 'contacto_parentesco', 'contacto_telefono', 'condiciones_medicas']) if (nuevo[k]) datos[k] = nuevo[k];
        if (nuevo.tiene_coche) datos.tiene_coche = true;
        await db.update('voluntarios', destino.id, datos);
        await db.remove('voluntarios', nuevo.id);
        cerrar(); toast(`Datos unidos con ${destino.nombre}`); app.refrescar();
      }, b);
    }),
  });
}
