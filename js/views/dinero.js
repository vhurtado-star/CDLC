// Aportaciones (dinero que entra) y Gastos (dinero que sale).
import { CONFIG } from '../config.js';
import * as db from '../db.js';
import { store } from '../db.js';
import { app } from '../estado.js';
import { esc, $, dinero, fecha, hoy, num, toast, intentar, confirmar, opciones, datosForm, vacio, modal } from '../ui.js';
import { suma, agrupar, enPeriodo, rangoPeriodo, PERIODOS, saldos } from '../calc.js';

const metodoTxt = { efectivo: 'Efectivo', banco: 'Transferencia' };

function selectorPeriodo(f, id) {
  return `<select id="${id}" class="sel-chico" aria-label="Periodo">${opciones(PERIODOS.filter((p) => p[0] !== 'personalizado'), f.periodo)}</select>`;
}

// =================================================================== APORTACIONES
const fA = { periodo: 'semestre', concepto: '', buscar: '' };

export function vistaAportaciones(main) {
  const conceptos = store.data.conceptos.filter((c) => c.activo).sort((a, b) => a.orden - b.orden).map((c) => c.nombre);
  const nombres = [...new Set(store.data.aportaciones.map((a) => a.nombre))].sort((a, b) => a.localeCompare(b, 'es'));
  const rango = rangoPeriodo(fA.periodo);
  const delPeriodo = store.data.aportaciones.filter((a) => enPeriodo(a.fecha, rango));
  const b = fA.buscar.toLowerCase();
  const lista = delPeriodo.filter((a) => (!fA.concepto || a.concepto === fA.concepto) && (!b || `${a.nombre} ${a.nota || ''}`.toLowerCase().includes(b)))
    .sort((x, y) => (x.fecha === y.fecha ? (x.created_at < y.created_at ? 1 : -1) : x.fecha < y.fecha ? 1 : -1));
  const porConcepto = agrupar(delPeriodo, (a) => a.concepto, (a) => Number(a.monto));
  const s = saldos();

  main.innerHTML = `
  ${app.encabezado('Aportaciones', 'Pagos de eventos y donativos · todo lo que entra a la caja')}
  <section class="tarjeta">
    <h2>Nueva aportación</h2>
    <form id="form-aport" class="form-rejilla" data-conservar autocomplete="off">
      <label class="col-2">Nombre de quien aporta
        <input id="ap-nombre" name="nombre" list="lista-nombres" required placeholder="Escribe el nombre" autocapitalize="words">
        <datalist id="lista-nombres">${nombres.map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
      </label>
      <label>Concepto
        <select id="ap-concepto" name="concepto" required>${opciones(conceptos, '', { vacio: 'Elige…' })}<option value="__nuevo">+ Otro concepto…</option></select>
      </label>
      <label>¿Cuánto paga?
        <div class="con-prefijo"><span>$</span><input id="ap-monto" name="monto" inputmode="decimal" required placeholder="0.00"></div>
      </label>
      <fieldset class="segmentado"><legend>Forma de pago</legend>
        <label><input type="radio" id="ap-ef" name="metodo" value="efectivo" checked><span>💵 Efectivo</span></label>
        <label><input type="radio" id="ap-bn" name="metodo" value="banco"><span>🏦 Transferencia</span></label>
      </fieldset>
      <label>Fecha<input id="ap-fecha" type="date" name="fecha" value="${hoy()}" required></label>
      <label class="col-2">Nota (opcional)<input id="ap-nota" name="nota" placeholder="ej. primer abono del retiro"></label>
      <div class="form-fin col-todo"><button class="btn btn-grande" type="submit">Guardar aportación</button></div>
    </form>
  </section>

  <section class="tarjeta">
    <div class="tarjeta-cab">
      <h2>Registro (${lista.length})</h2>
      <div class="fila-chips">${selectorPeriodo(fA, 'ap-periodo')}<span class="pill">Total ${dinero(suma(lista, (a) => a.monto))}</span></div>
    </div>
    <div class="chips-filtro">
      <button class="chip-btn ${!fA.concepto ? 'activo' : ''}" data-concepto="">Todos · ${dinero(suma(delPeriodo, (a) => a.monto))}</button>
      ${porConcepto.map((c) => `<button class="chip-btn ${fA.concepto === c.nombre ? 'activo' : ''}" data-concepto="${esc(c.nombre)}">${esc(c.nombre)} · ${dinero(c.total)}</button>`).join('')}
    </div>
    <input id="ap-buscar" class="buscador" type="search" placeholder="Buscar por nombre o nota…" value="${esc(fA.buscar)}">
    ${fA.concepto ? porPersona(lista) : ''}
    ${lista.length ? `<div class="tabla-envoltura"><table class="tabla">
      <thead><tr><th>Fecha</th><th>Nombre</th><th>Concepto</th><th>Forma</th><th class="num">Monto</th><th>Nota</th><th></th></tr></thead>
      <tbody>${lista.map((a) => `<tr>
        <td data-et="Fecha">${fecha(a.fecha)}</td>
        <td data-et="Nombre"><b>${esc(a.nombre)}</b></td>
        <td data-et="Concepto"><span class="chip">${esc(a.concepto)}</span></td>
        <td data-et="Forma">${metodoTxt[a.metodo]}</td>
        <td data-et="Monto" class="num"><b>${dinero(a.monto)}</b></td>
        <td data-et="Nota" class="tenue">${esc(a.nota || '')}</td>
        <td class="acciones-fila"><button class="btn-texto peligro" data-borrar="${a.id}">Eliminar</button></td></tr>`).join('')}
      </tbody></table></div>` : vacio('No hay aportaciones con estos filtros.')}
    <p class="tenue pie-tabla">Disponible ahora: efectivo ${dinero(s.efectivo)} · banco ${dinero(s.banco)}</p>
  </section>`;

  const form = $('#form-aport', main);
  $('#ap-concepto', main).onchange = async (e) => {
    if (e.target.value !== '__nuevo') return;
    e.target.value = '';
    nuevoConcepto((n) => { app.refrescar(); const sel = $('#ap-concepto'); if (sel) sel.value = n; });
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const d = datosForm(form);
    const monto = num(d.monto);
    if (!d.nombre) return toast('Escribe el nombre', 'error');
    if (!d.concepto || d.concepto === '__nuevo') return toast('Elige el concepto', 'error');
    if (!(monto > 0)) return toast('Escribe un monto válido', 'error');
    intentar(async () => {
      await db.insert('aportaciones', { nombre: limpiarNombre(d.nombre), concepto: d.concepto, monto, metodo: d.metodo,
        fecha: d.fecha || hoy(), nota: d.nota || null, creado_por: store.perfil.nombre });
      toast(`Aportación de ${dinero(monto)} guardada`);
      form.reset(); $('#ap-fecha').value = hoy();
      app.refrescar({ limpiar: ['form-aport'] });
    }, e.submitter);
  };
  $('#ap-periodo', main).onchange = (e) => { fA.periodo = e.target.value; app.refrescar(); };
  $('#ap-buscar', main).oninput = (e) => { fA.buscar = e.target.value; app.refrescar(); };
  main.querySelectorAll('[data-concepto]').forEach((b2) => { b2.onclick = () => { fA.concepto = b2.dataset.concepto; app.refrescar(); }; });
  main.querySelectorAll('[data-borrar]').forEach((b2) => {
    b2.onclick = async () => {
      const a = store.data.aportaciones.find((x) => x.id === b2.dataset.borrar);
      if (await confirmar(`¿Eliminar la aportación de ${a.nombre} por ${dinero(a.monto)}?`, { si: 'Eliminar', peligro: true })) {
        intentar(async () => { await db.remove('aportaciones', a.id); toast('Aportación eliminada'); app.refrescar(); });
      }
    };
  });
}

// Quita espacios dobles y usa el mismo nombre si ya existe con otras mayúsculas/acentos.
function limpiarNombre(n) {
  const limpio = n.replace(/\s+/g, ' ').trim();
  const norm = (x) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const existente = store.data.aportaciones.find((a) => norm(a.nombre) === norm(limpio));
  return existente ? existente.nombre : limpio;
}

function porPersona(lista) {
  const g = agrupar(lista, (a) => a.nombre, (a) => Number(a.monto));
  if (g.length < 2) return '';
  return `<details class="detalle" id="det-por-persona"><summary>Total por persona (${g.length})</summary>
    <ul class="lista">${g.map((x) => `<li><span>${esc(x.nombre)}${x.n > 1 ? ` <small class="tenue">· ${x.n} pagos</small>` : ''}</span><b>${dinero(x.total)}</b></li>`).join('')}</ul></details>`;
}

export function nuevoConcepto(alTerminar) {
  modal({
    titulo: 'Nuevo concepto',
    html: `<form id="form-concepto"><label>Nombre del evento o concepto<input name="nombre" required placeholder="ej. Rifa navideña"></label>
      <div class="acciones-fin"><button class="btn" type="submit">Agregar</button></div></form>`,
    alMontar: (m, cerrar) => {
      m.querySelector('form').onsubmit = (e) => {
        e.preventDefault();
        const nombre = e.target.nombre.value.trim(); if (!nombre) return;
        intentar(async () => {
          const ex = store.data.conceptos.find((c) => c.nombre.toLowerCase() === nombre.toLowerCase());
          if (ex) { if (!ex.activo) await db.update('conceptos', ex.id, { activo: true }); }
          else await db.insert('conceptos', { nombre, orden: store.data.conceptos.length });
          cerrar(); alTerminar?.(ex?.nombre || nombre);
        }, e.submitter);
      };
    },
  });
}

// =================================================================== GASTOS
const fG = { periodo: 'semestre', buscar: '' };

function articulosCompra() {
  const inv = store.data.inventario.map((i) => i.nombre).filter((n) => !CONFIG.ARTICULOS_COMPRA.includes(n));
  return [...CONFIG.ARTICULOS_COMPRA, ...inv];
}

export function vistaGastos(main, { query }) {
  const solicitud = query.get('solicitud') ? store.data.solicitudes.find((s) => s.id === query.get('solicitud')) : null;
  const articulos = articulosCompra();
  let pre = { articulo: '', detalle: '', cantidad: '' };
  if (solicitud) {
    const enLista = articulos.find((a) => a.toLowerCase() === solicitud.articulo.toLowerCase());
    pre = { articulo: enLista || 'Otro', detalle: enLista ? '' : solicitud.articulo, cantidad: solicitud.cantidad ?? '' };
  }
  const rango = rangoPeriodo(fG.periodo);
  const b = fG.buscar.toLowerCase();
  const lista = store.data.compras.filter((p) => enPeriodo(p.fecha, rango) && (!b || `${p.articulo} ${p.detalle || ''} ${p.pagado_por || ''} ${p.nota || ''}`.toLowerCase().includes(b)))
    .sort((x, y) => (x.fecha === y.fecha ? (x.created_at < y.created_at ? 1 : -1) : x.fecha < y.fecha ? 1 : -1));
  const pagadores = [...new Set([...store.data.compras.map((p) => p.pagado_por).filter(Boolean), ...store.data.perfiles.map((p) => p.nombre)])];
  const s = saldos();

  main.innerHTML = `
  ${app.encabezado('Gastos', 'Compras de la casa · el total se calcula solo (cantidad × costo)')}
  ${solicitud ? `<div class="aviso aviso-info">Registrando la compra de la solicitud: <b>${esc(solicitud.articulo)}</b>${solicitud.solicitado_por ? ` (pidió ${esc(solicitud.solicitado_por)})` : ''}. Al guardar quedará como <b>comprada</b>. <a href="#/gastos">Cancelar</a></div>` : ''}
  <section class="tarjeta">
    <h2>Nuevo gasto</h2>
    <form id="form-gasto" class="form-rejilla" data-conservar autocomplete="off">
      <label>¿Qué se compró?
        <select id="g-articulo" name="articulo" required>${opciones([...articulos, ['Otro', 'Otro (especificar)']], pre.articulo, { vacio: 'Elige…' })}</select>
      </label>
      <label id="g-detalle-et" class="${pre.articulo === 'Otro' ? '' : 'oculto'}">Especifica qué es
        <input id="g-detalle" name="detalle" value="${esc(pre.detalle)}" placeholder="ej. vasos desechables">
      </label>
      <label>Cantidad<input id="g-cantidad" name="cantidad" inputmode="decimal" required value="${esc(pre.cantidad)}" placeholder="0"></label>
      <label>Costo unitario
        <div class="con-prefijo"><span>$</span><input id="g-costo" name="costo_unitario" inputmode="decimal" required placeholder="0.00"></div>
      </label>
      <div class="total-vivo" aria-live="polite"><span>Total</span><strong id="g-total">$0.00</strong></div>
      <fieldset class="segmentado"><legend>¿Cómo se pagó?</legend>
        <label><input type="radio" id="g-ef" name="metodo" value="efectivo" checked><span>💵 Efectivo</span></label>
        <label><input type="radio" id="g-bn" name="metodo" value="banco"><span>🏦 Transferencia / tarjeta</span></label>
      </fieldset>
      <label>Fecha<input id="g-fecha" type="date" name="fecha" value="${hoy()}" required></label>
      <label>¿Quién pagó?<input id="g-pagado" name="pagado_por" list="lista-pagadores" value="${esc(store.perfil.nombre)}">
        <datalist id="lista-pagadores">${pagadores.map((n) => `<option value="${esc(n)}">`).join('')}</datalist></label>
      <label class="col-2">Nota (opcional)<input id="g-nota" name="nota" placeholder="ej. para el sábado 5"></label>
      <label id="g-inv-et" class="check oculto"><input type="checkbox" id="g-inv" name="sumar_inventario" checked><span>Sumar al inventario de la casa</span></label>
      <div class="form-fin col-todo"><button class="btn btn-grande" type="submit">Guardar gasto</button></div>
    </form>
  </section>

  <section class="tarjeta">
    <div class="tarjeta-cab">
      <h2>Registro (${lista.length})</h2>
      <div class="fila-chips">${selectorPeriodo(fG, 'g-periodo')}<span class="pill">Total ${dinero(suma(lista, (p) => p.total))}</span></div>
    </div>
    <input id="g-buscar" class="buscador" type="search" placeholder="Buscar artículo, quién pagó o nota…" value="${esc(fG.buscar)}">
    ${lista.length ? `<div class="tabla-envoltura"><table class="tabla">
      <thead><tr><th>Fecha</th><th>Artículo</th><th class="num">Cant.</th><th class="num">Costo unit.</th><th class="num">Total</th><th>Forma</th><th>Pagó</th><th></th></tr></thead>
      <tbody>${lista.map((p) => `<tr>
        <td data-et="Fecha">${fecha(p.fecha)}</td>
        <td data-et="Artículo"><b>${esc(p.articulo === 'Otro' ? p.detalle || 'Otro' : p.articulo)}</b>${p.articulo === 'Otro' ? ' <span class="chip">otro</span>' : ''}${p.nota ? `<br><small class="tenue">${esc(p.nota)}</small>` : ''}</td>
        <td data-et="Cantidad" class="num">${Number(p.cantidad)}</td>
        <td data-et="Costo unit." class="num">${dinero(p.costo_unitario)}</td>
        <td data-et="Total" class="num"><b>${dinero(p.total)}</b></td>
        <td data-et="Forma">${p.metodo === 'banco' ? 'Transf./tarjeta' : 'Efectivo'}</td>
        <td data-et="Pagó">${esc(p.pagado_por || '')}</td>
        <td class="acciones-fila"><button class="btn-texto peligro" data-borrar="${p.id}">Eliminar</button></td></tr>`).join('')}
      </tbody></table></div>` : vacio('No hay gastos con estos filtros.')}
    <p class="tenue pie-tabla">Disponible ahora: efectivo ${dinero(s.efectivo)} · banco ${dinero(s.banco)}</p>
  </section>`;

  const form = $('#form-gasto', main);
  const art = $('#g-articulo', main);
  const itemInv = () => store.data.inventario.find((i) => i.nombre === art.value)
    || (solicitud?.inventario_id && store.data.inventario.find((i) => i.id === solicitud.inventario_id));
  const actualizar = () => {
    $('#g-detalle-et', main).classList.toggle('oculto', art.value !== 'Otro');
    $('#g-inv-et', main).classList.toggle('oculto', !itemInv());
    const t = num($('#g-cantidad', main).value) * num($('#g-costo', main).value);
    $('#g-total', main).textContent = Number.isFinite(t) ? dinero(t) : '$0.00';
  };
  form.addEventListener('input', actualizar); form.addEventListener('change', actualizar); actualizar();

  form.onsubmit = (e) => {
    e.preventDefault();
    const d = datosForm(form);
    const cantidad = num(d.cantidad); const costo = num(d.costo_unitario);
    if (!d.articulo) return toast('Elige qué se compró', 'error');
    if (d.articulo === 'Otro' && !d.detalle) return toast('Especifica qué se compró', 'error');
    if (!(cantidad > 0)) return toast('Escribe la cantidad', 'error');
    if (!(costo >= 0) || Number.isNaN(costo)) return toast('Escribe el costo unitario', 'error');
    const inv = itemInv();
    intentar(async () => {
      const compra = await db.insert('compras', {
        articulo: d.articulo, detalle: d.articulo === 'Otro' ? d.detalle : null, cantidad, costo_unitario: costo,
        metodo: d.metodo, fecha: d.fecha || hoy(), pagado_por: d.pagado_por || null, nota: d.nota || null,
        solicitud_id: solicitud?.id || null, inventario_id: inv?.id || null, creado_por: store.perfil.nombre,
      });
      if (inv && d.sumar_inventario) {
        const nueva = inv.existencia + Math.round(cantidad);
        await db.update('inventario', inv.id, { existencia: nueva, updated_at: new Date().toISOString() });
        await db.insert('movimientos_inventario', { inventario_id: inv.id, cambio: Math.round(cantidad), existencia: nueva, motivo: 'Compra', creado_por: store.perfil.nombre });
      }
      if (solicitud) await db.update('solicitudes', solicitud.id, { estatus: 'comprada', updated_at: new Date().toISOString() });
      toast(`Gasto de ${dinero(compra.total)} guardado`);
      if (solicitud) { app.ir('#/inventario'); return; }
      form.reset(); $('#g-fecha').value = hoy(); $('#g-pagado').value = store.perfil.nombre;
      app.refrescar({ limpiar: ['form-gasto'] });
    }, e.submitter);
  };
  $('#g-periodo', main).onchange = (e) => { fG.periodo = e.target.value; app.refrescar(); };
  $('#g-buscar', main).oninput = (e) => { fG.buscar = e.target.value; app.refrescar(); };
  main.querySelectorAll('[data-borrar]').forEach((b2) => {
    b2.onclick = async () => {
      const p = store.data.compras.find((x) => x.id === b2.dataset.borrar);
      if (await confirmar(`¿Eliminar el gasto de ${p.articulo === 'Otro' ? p.detalle : p.articulo} por ${dinero(p.total)}? (No cambia el inventario)`, { si: 'Eliminar', peligro: true })) {
        intentar(async () => { await db.remove('compras', p.id); toast('Gasto eliminado'); app.refrescar(); });
      }
    };
  });
}
