// Inventario de la casa: lo que hay, conteo editable y solicitudes de suministro.
import * as db from '../db.js';
import { store } from '../db.js';
import { app } from '../estado.js';
import { esc, $, $$, fechaCorta, haceRato, toast, intentar, confirmar, opciones, datosForm, vacio, modal, num } from '../ui.js';

const ESTATUS = { pendiente: ['Pendiente', 'chip-amarillo'], aprobada: ['Aprobada', 'chip-azul'], comprada: ['Comprada', 'chip-verde'], rechazada: ['Rechazada', 'chip-gris'] };

export function vistaInventario(main) {
  const items = [...store.data.inventario].sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre));
  const faltan = items.filter((i) => i.existencia < i.minimo);
  const sol = [...store.data.solicitudes].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const abiertas = sol.filter((s) => s.estatus === 'pendiente' || s.estatus === 'aprobada').sort((a, b) => b.urgente - a.urgente);
  const cerradas = sol.filter((s) => s.estatus === 'comprada' || s.estatus === 'rechazada').slice(0, 15);

  main.innerHTML = `
  ${app.encabezado('Inventario', 'Lo que hay en la casa · en rojo lo que está por debajo del mínimo')}
  <section class="kpis kpis-3">
    <div class="kpi"><span class="kpi-et">Artículos</span><strong class="kpi-num">${items.length}</strong></div>
    <div class="kpi ${faltan.length ? 'kpi-alerta' : ''}"><span class="kpi-et">Faltan</span><strong class="kpi-num">${faltan.length}</strong></div>
    <div class="kpi"><span class="kpi-et">Solicitudes abiertas</span><strong class="kpi-num">${abiertas.length}</strong></div>
  </section>

  <section class="tarjeta">
    <div class="tarjeta-cab"><h2>Lo que hay en la casa</h2><button class="btn btn-sec btn-chico" id="btn-nuevo-item">+ Agregar artículo</button></div>
    <div class="tabla-envoltura"><table class="tabla tabla-inv">
      <thead><tr><th>Artículo</th><th class="num">Hay</th><th class="num">Mínimo</th><th>Estado</th><th>Último cambio</th><th></th></tr></thead>
      <tbody>${items.map((i) => {
        const falta = i.existencia < i.minimo;
        return `<tr class="${falta ? 'fila-falta' : ''}">
          <td data-et="Artículo"><b>${esc(i.nombre)}</b> <small class="tenue">${esc(i.unidad)}</small></td>
          <td data-et="Hay" class="num"><span class="cantidad ${falta ? 'rojo' : ''}">${i.existencia}</span></td>
          <td data-et="Mínimo" class="num">${i.minimo}</td>
          <td data-et="Estado">${falta ? `<span class="chip chip-rojo">Faltan ${i.minimo - i.existencia}</span>` : '<span class="chip chip-verde">OK</span>'}</td>
          <td data-et="Último cambio" class="tenue">${i.updated_at ? esc(haceRato(i.updated_at)) : '—'}</td>
          <td class="acciones-fila">${falta ? `<button class="btn-texto" data-solicitar="${i.id}">Solicitar</button>` : ''}<button class="btn-texto" data-editar="${i.id}">Editar</button></td>
        </tr>`;
      }).join('')}</tbody></table></div>
  </section>

  <section class="tarjeta">
    <h2>Registrar conteo</h2>
    <p class="tenue">Cuenta lo que hay, ajusta los números y guarda. Solo se guardan los que cambiaste.</p>
    <form id="form-conteo" data-conservar>
      <div class="conteo">${items.map((i) => `
        <div class="conteo-fila">
          <label for="c-${i.id}">${esc(i.nombre)} <small class="tenue">(${i.existencia})</small></label>
          <div class="paso">
            <button type="button" class="paso-btn" data-menos="${i.id}" aria-label="Uno menos">−</button>
            <input id="c-${i.id}" name="${i.id}" type="number" inputmode="numeric" min="0" value="${i.existencia}" data-original="${i.existencia}">
            <button type="button" class="paso-btn" data-mas="${i.id}" aria-label="Uno más">+</button>
          </div>
        </div>`).join('')}
      </div>
      <div class="form-fin"><span id="conteo-cambios" class="tenue"></span><button class="btn btn-grande" type="submit">Guardar conteo</button></div>
    </form>
  </section>

  <section class="tarjeta">
    <h2>Solicitar suministro</h2>
    <form id="form-sol" class="form-rejilla" data-conservar autocomplete="off">
      <label>¿Qué se necesita?
        <select id="s-art" name="articulo" required>${opciones(items.map((i) => [i.id, i.nombre]), '', { vacio: 'Elige…' })}<option value="__otro">Otra cosa (especificar)</option></select>
      </label>
      <label id="s-otro-et" class="oculto">Especifica<input id="s-otro" name="otro" placeholder="ej. escoba"></label>
      <label>Cantidad<input id="s-cant" name="cantidad" inputmode="decimal" placeholder="opcional"></label>
      <label class="col-2">¿Para qué? (opcional)<input id="s-motivo" name="motivo" placeholder="ej. para la posada"></label>
      <label class="check"><input type="checkbox" id="s-urg" name="urgente"><span>Es urgente</span></label>
      <div class="form-fin col-todo"><button class="btn" type="submit">Enviar solicitud</button></div>
    </form>

    <h3 class="sub-tit">Solicitudes abiertas (${abiertas.length})</h3>
    ${abiertas.length ? `<ul class="lista lista-sol">${abiertas.map(filaSolicitud).join('')}</ul>` : vacio('No hay solicitudes abiertas.')}
    ${cerradas.length ? `<details class="detalle" id="det-sol-cerradas"><summary>Historial (${cerradas.length})</summary><ul class="lista lista-sol">${cerradas.map(filaSolicitud).join('')}</ul></details>` : ''}
  </section>`;

  // ---- conteo
  const formC = $('#form-conteo', main);
  const marcar = () => {
    let n = 0;
    $$('input[data-original]', formC).forEach((inp) => {
      const cambio = inp.value !== inp.dataset.original; inp.classList.toggle('cambiado', cambio); if (cambio) n++;
    });
    $('#conteo-cambios', main).textContent = n ? `${n} cambio${n > 1 ? 's' : ''} sin guardar` : '';
  };
  formC.addEventListener('input', marcar); marcar();
  formC.addEventListener('click', (e) => {
    const id = e.target.dataset.mas || e.target.dataset.menos; if (!id) return;
    const inp = $(`#c-${CSS.escape(id)}`, formC);
    inp.value = Math.max(0, (parseInt(inp.value, 10) || 0) + (e.target.dataset.mas ? 1 : -1)); marcar();
  });
  formC.onsubmit = (e) => {
    e.preventDefault();
    const cambios = $$('input[data-original]', formC).filter((i) => i.value !== i.dataset.original);
    if (!cambios.length) return toast('No hay cambios que guardar', 'info');
    if (cambios.some((i) => !(parseInt(i.value, 10) >= 0))) return toast('Revisa los números: no pueden ser negativos', 'error');
    intentar(async () => {
      for (const inp of cambios) {
        const item = store.data.inventario.find((x) => x.id === inp.name); if (!item) continue;
        const nueva = parseInt(inp.value, 10);
        await db.update('inventario', item.id, { existencia: nueva, updated_at: new Date().toISOString() });
        await db.insert('movimientos_inventario', { inventario_id: item.id, cambio: nueva - item.existencia, existencia: nueva, motivo: 'Conteo', creado_por: store.perfil.nombre });
      }
      toast('Conteo guardado'); app.refrescar({ limpiar: ['form-conteo'] });
    }, e.submitter);
  };

  // ---- solicitudes
  const formS = $('#form-sol', main);
  const sArt = $('#s-art', main);
  const verOtro = () => $('#s-otro-et', main).classList.toggle('oculto', sArt.value !== '__otro');
  sArt.addEventListener('change', verOtro); verOtro();
  formS.onsubmit = (e) => {
    e.preventDefault();
    const d = datosForm(formS);
    const item = store.data.inventario.find((i) => i.id === d.articulo);
    const articulo = item ? item.nombre : d.otro;
    if (!articulo) return toast('Indica qué se necesita', 'error');
    const cantidad = d.cantidad ? num(d.cantidad) : null;
    intentar(async () => {
      await db.insert('solicitudes', { articulo, inventario_id: item?.id || null, cantidad: Number.isFinite(cantidad) ? cantidad : null,
        motivo: d.motivo || null, urgente: d.urgente, solicitado_por: store.perfil.nombre });
      toast('Solicitud enviada'); app.refrescar({ limpiar: ['form-sol'] });
    }, e.submitter);
  };
  main.querySelectorAll('[data-solicitar]').forEach((b) => {
    b.onclick = () => {
      const i = store.data.inventario.find((x) => x.id === b.dataset.solicitar);
      sArt.value = i.id; verOtro(); $('#s-cant', main).value = Math.max(i.minimo - i.existencia, 1);
      formS.scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#s-motivo', main).focus({ preventScroll: true });
    };
  });
  main.querySelectorAll('[data-estatus]').forEach((b) => {
    b.onclick = () => intentar(async () => {
      await db.update('solicitudes', b.dataset.id, { estatus: b.dataset.estatus, updated_at: new Date().toISOString() });
      app.refrescar();
    }, b);
  });
  main.querySelectorAll('[data-comprar]').forEach((b) => { b.onclick = () => app.ir(`#/gastos?solicitud=${b.dataset.comprar}`); });
  main.querySelectorAll('[data-borrar-sol]').forEach((b) => {
    b.onclick = async () => {
      if (await confirmar('¿Eliminar esta solicitud?', { si: 'Eliminar', peligro: true })) {
        intentar(async () => { await db.remove('solicitudes', b.dataset.borrarSol); app.refrescar(); });
      }
    };
  });

  // ---- artículos
  $('#btn-nuevo-item', main).onclick = () => editarItem(null);
  main.querySelectorAll('[data-editar]').forEach((b) => { b.onclick = () => editarItem(store.data.inventario.find((x) => x.id === b.dataset.editar)); });
}

function filaSolicitud(s) {
  const [txt, cls] = ESTATUS[s.estatus];
  const acciones = s.estatus === 'pendiente'
    ? `<button class="btn btn-chico" data-estatus="aprobada" data-id="${s.id}">Aprobar</button><button class="btn btn-sec btn-chico" data-estatus="rechazada" data-id="${s.id}">Rechazar</button>`
    : s.estatus === 'aprobada' ? `<button class="btn btn-chico" data-comprar="${s.id}">Registrar compra</button>` : '';
  return `<li class="sol">
    <div class="sol-info">
      <div><b>${esc(s.articulo)}</b>${s.cantidad ? ` · ${Number(s.cantidad)}` : ''} ${s.urgente ? '<span class="chip chip-rojo">Urgente</span>' : ''} <span class="chip ${cls}">${txt}</span></div>
      <small class="tenue">${esc(s.solicitado_por || '')} · ${fechaCorta(s.created_at)}${s.motivo ? ` · ${esc(s.motivo)}` : ''}</small>
    </div>
    <div class="sol-acciones">${acciones}<button class="btn-texto peligro" data-borrar-sol="${s.id}" aria-label="Eliminar solicitud">✕</button></div>
  </li>`;
}

function editarItem(item) {
  modal({
    titulo: item ? `Editar: ${item.nombre}` : 'Nuevo artículo',
    html: `<form class="form-rejilla">
      <label class="col-todo">Nombre<input name="nombre" required value="${esc(item?.nombre || '')}"></label>
      <label>Unidad<input name="unidad" value="${esc(item?.unidad || 'pzas')}" placeholder="pzas, botes, cajas…"></label>
      <label>Mínimo (abajo de esto sale en rojo)<input name="minimo" type="number" min="0" inputmode="numeric" value="${item?.minimo ?? 0}"></label>
      ${item ? '' : '<label>Cuántos hay hoy<input name="existencia" type="number" min="0" inputmode="numeric" value="0"></label>'}
      <div class="acciones-fin col-todo">${item ? '<button type="button" class="btn-texto peligro" data-eliminar>Eliminar artículo</button>' : ''}<button class="btn" type="submit">Guardar</button></div>
    </form>`,
    alMontar: (m, cerrar) => {
      const f = m.querySelector('form');
      f.onsubmit = (e) => {
        e.preventDefault();
        const d = datosForm(f);
        if (!d.nombre) return toast('Escribe el nombre', 'error');
        const cambios = { nombre: d.nombre, unidad: d.unidad || 'pzas', minimo: Math.max(0, parseInt(d.minimo, 10) || 0), updated_at: new Date().toISOString() };
        intentar(async () => {
          if (item) await db.update('inventario', item.id, cambios);
          else {
            const nuevo = await db.insert('inventario', { ...cambios, existencia: Math.max(0, parseInt(d.existencia, 10) || 0), orden: store.data.inventario.length });
            if (nuevo.existencia) await db.insert('movimientos_inventario', { inventario_id: nuevo.id, cambio: nuevo.existencia, existencia: nuevo.existencia, motivo: 'Alta', creado_por: store.perfil.nombre });
          }
          cerrar(); toast('Guardado'); app.refrescar();
        }, e.submitter);
      };
      m.querySelector('[data-eliminar]')?.addEventListener('click', async () => {
        if (await confirmar(`¿Eliminar "${item.nombre}" del inventario?`, { si: 'Eliminar', peligro: true })) {
          intentar(async () => { await db.remove('inventario', item.id); cerrar(); app.refrescar(); });
        }
      });
    },
  });
}
