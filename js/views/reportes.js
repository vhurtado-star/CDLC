// Reportes: ingresos y egresos del periodo, asistencia a sábados y descargas a Excel.
import { CONFIG } from '../config.js';
import { store, config } from '../db.js';
import { app } from '../estado.js';
import { ICONOS } from '../iconos.js';
import { esc, $, dinero, hoy, opciones, toast, vacio } from '../ui.js';
import { resumenPeriodo, rangoPeriodo, PERIODOS, saldos, enPeriodo, indiceSabados, avanceProyecto } from '../calc.js';
import { descargarExcel } from '../excel.js';

const f = { periodo: 'semestre', desde: '', hasta: '' };

export function vistaReportes(main) {
  const rango = rangoPeriodo(f.periodo, f.desde, f.hasta);
  const r = resumenPeriodo(rango);
  const s = saldos();
  const asist = asistenciaPeriodo(rango);

  main.innerHTML = `
  ${app.encabezado('Reportes', 'Ingresos, gastos y asistencia · se descargan a Excel con un clic')}
  <section class="tarjeta filtros-reporte">
    <label>Periodo<select id="r-periodo">${opciones(PERIODOS, f.periodo)}</select></label>
    <label class="${f.periodo === 'personalizado' ? '' : 'oculto'}">Desde<input type="date" id="r-desde" value="${esc(f.desde)}"></label>
    <label class="${f.periodo === 'personalizado' ? '' : 'oculto'}">Hasta<input type="date" id="r-hasta" value="${esc(f.hasta)}"></label>
    <div class="descargas">
      <button class="btn" id="x-periodo">${ICONOS.excel} Excel del periodo</button>
      <button class="btn btn-sec" id="x-respaldo">${ICONOS.excel} Respaldo completo</button>
    </div>
  </section>

  <section class="kpis">
    <div class="kpi"><span class="kpi-et">Ingresos</span><strong class="kpi-num verde">${dinero(r.ingresos)}</strong><span class="kpi-pie">${r.aportaciones.length} aportaciones</span></div>
    <div class="kpi"><span class="kpi-et">Gastos</span><strong class="kpi-num naranja">${dinero(r.egresos)}</strong><span class="kpi-pie">${r.compras.length} compras</span></div>
    <div class="kpi"><span class="kpi-et">Resultado</span><strong class="kpi-num ${r.resultado < 0 ? 'rojo' : ''}">${dinero(r.resultado)}</strong><span class="kpi-pie">${esc(rango.etiqueta)}</span></div>
    <div class="kpi kpi-principal"><span class="kpi-et">Disponible hoy</span><strong class="kpi-num">${dinero(s.total)}</strong><span class="kpi-pie">💵 ${dinero(s.efectivo)} · 🏦 ${dinero(s.banco)}</span></div>
  </section>

  <div class="rejilla-2">
    <section class="tarjeta">
      <h2>Estado de ingresos y gastos</h2>
      <table class="tabla tabla-estado">
        <tbody>
          <tr class="fila-tit"><td>Ingresos</td><td class="num">${dinero(r.ingresos)}</td></tr>
          ${r.porConcepto.map((c) => `<tr><td class="sangria">${esc(c.nombre)} <small class="tenue">(${c.n})</small></td><td class="num">${dinero(c.total)}</td></tr>`).join('') || '<tr><td class="sangria tenue" colspan="2">Sin ingresos</td></tr>'}
          <tr class="fila-tit"><td>(−) Gastos</td><td class="num">${dinero(r.egresos)}</td></tr>
          ${r.porArticulo.map((c) => `<tr><td class="sangria">${esc(c.nombre)}</td><td class="num">${dinero(c.total)}</td></tr>`).join('') || '<tr><td class="sangria tenue" colspan="2">Sin gastos</td></tr>'}
          <tr class="fila-total"><td>Resultado del periodo</td><td class="num">${dinero(r.resultado)}</td></tr>
        </tbody>
      </table>
    </section>
    <section class="tarjeta">
      <h2>Efectivo y banco</h2>
      <table class="tabla tabla-estado">
        <thead><tr><th></th><th class="num">💵 Efectivo</th><th class="num">🏦 Banco</th></tr></thead>
        <tbody>
          <tr><td>Entró en el periodo</td><td class="num">${dinero(r.ingresosEfectivo)}</td><td class="num">${dinero(r.ingresosBanco)}</td></tr>
          <tr><td>Salió en el periodo</td><td class="num">${dinero(r.egresosEfectivo)}</td><td class="num">${dinero(r.egresosBanco)}</td></tr>
          <tr class="fila-total"><td>Disponible hoy</td><td class="num">${dinero(s.efectivo)}</td><td class="num">${dinero(s.banco)}</td></tr>
        </tbody>
      </table>
      <p class="tenue">“Disponible hoy” = saldo inicial del semestre + aportaciones − gastos desde el inicio del semestre (${esc(config().semestre || 'sin configurar')}).</p>
    </section>
  </div>

  <section class="tarjeta">
    <div class="tarjeta-cab"><h2>Asistencia a sábados</h2><span class="tenue">${asist.sabados.length} sábados en el periodo</span></div>
    ${asist.filas.length ? `<div class="tabla-envoltura"><table class="tabla">
      <thead><tr><th>Voluntario</th><th class="num">Sábados</th>${CONFIG.ZONAS.map((z) => `<th class="num">${esc(z)}</th>`).join('')}<th class="num">Como guía</th></tr></thead>
      <tbody>${asist.filas.slice(0, 30).map((x) => `<tr><td data-et="Voluntario">${esc(x.nombre)}</td><td data-et="Sábados" class="num"><b>${x.total}</b></td>
        ${CONFIG.ZONAS.map((z) => `<td data-et="${esc(z)}" class="num">${x.zonas[z] || ''}</td>`).join('')}<td data-et="Como guía" class="num">${x.guia || ''}</td></tr>`).join('')}</tbody>
    </table></div>${asist.filas.length > 30 ? `<p class="tenue">Se muestran 30 de ${asist.filas.length}. El Excel trae a todos.</p>` : ''}` : vacio('Sin sábados registrados en este periodo.')}
  </section>

  <section class="tarjeta">
    <h2>Otras descargas</h2>
    <div class="fila-chips">
      <button class="btn btn-sec btn-chico" id="x-inventario">${ICONOS.excel} Inventario</button>
      <button class="btn btn-sec btn-chico" id="x-proyectos">${ICONOS.excel} Proyectos y tareas</button>
      <button class="btn btn-sec btn-chico" id="x-voluntarios">${ICONOS.excel} Directorio de voluntarios</button>
    </div>
    <p class="tenue">Consejo: descarguen el <b>respaldo completo</b> una vez al mes y guárdenlo en Drive. Se abre en Excel o Google Sheets.</p>
  </section>`;

  $('#r-periodo', main).onchange = (e) => { f.periodo = e.target.value; app.refrescar(); };
  $('#r-desde', main).onchange = (e) => { f.desde = e.target.value; app.refrescar(); };
  $('#r-hasta', main).onchange = (e) => { f.hasta = e.target.value; app.refrescar(); };
  $('#x-periodo', main).onclick = () => exportarPeriodo(rango, r, asist);
  $('#x-respaldo', main).onclick = exportarRespaldo;
  $('#x-inventario', main).onclick = () => descargar(`Inventario ${hoy()}.xlsx`, [hojaInventario(), hojaMovimientos(), hojaSolicitudes()]);
  $('#x-proyectos', main).onclick = () => descargar(`Proyectos ${hoy()}.xlsx`, [hojaProyectos(), hojaTareas()]);
  $('#x-voluntarios', main).onclick = () => descargar(`Voluntarios ${hoy()}.xlsx`, [hojaVoluntarios()]);
}

function asistenciaPeriodo(rango) {
  const idx = indiceSabados();
  const sabados = store.data.sabados.filter((s) => enPeriodo(s.fecha, rango));
  const ids = new Set(sabados.map((s) => s.id));
  const m = new Map();
  for (const a of store.data.asistencias) {
    if (!ids.has(a.sabado_id)) continue;
    const v = idx.vol.get(a.voluntario_id); if (!v) continue;
    const e = idx.eq.get(a.equipo_id);
    const o = m.get(v.id) || { nombre: v.nombre, total: 0, zonas: {}, guia: 0 };
    o.total++;
    if (e) { o.zonas[e.zona] = (o.zonas[e.zona] || 0) + 1; if (e.guia_id === v.id) o.guia++; }
    m.set(v.id, o);
  }
  return { sabados, filas: [...m.values()].sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre, 'es')) };
}

function descargar(nombre, hojas) {
  try { descargarExcel(nombre, hojas); toast('Descargando Excel…'); }
  catch (e) { console.error(e); toast('No se pudo generar el Excel', 'error'); }
}

const metodo = (m) => (m === 'banco' ? 'Transferencia/banco' : 'Efectivo');
const porFecha = (a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0);

function hojaAportaciones(lista) {
  return { nombre: 'Aportaciones', columnas: [{ titulo: 'Fecha', tipo: 'fecha' }, { titulo: 'Nombre', ancho: 28 }, { titulo: 'Concepto' }, { titulo: 'Forma de pago' },
    { titulo: 'Monto', tipo: 'dinero' }, { titulo: 'Nota', ancho: 30 }, { titulo: 'Registró' }],
    filas: [...lista].sort(porFecha).map((a) => [a.fecha, a.nombre, a.concepto, metodo(a.metodo), Number(a.monto), a.nota, a.creado_por]),
    total: ['Total', '', '', '', lista.reduce((s, a) => s + Number(a.monto), 0), '', ''] };
}
function hojaGastos(lista) {
  return { nombre: 'Gastos', columnas: [{ titulo: 'Fecha', tipo: 'fecha' }, { titulo: 'Artículo' }, { titulo: 'Detalle', ancho: 28 }, { titulo: 'Cantidad', tipo: 'numero', ancho: 10 },
    { titulo: 'Costo unitario', tipo: 'dinero' }, { titulo: 'Total', tipo: 'dinero' }, { titulo: 'Forma de pago' }, { titulo: 'Pagó' }, { titulo: 'Nota', ancho: 28 }],
    filas: [...lista].sort(porFecha).map((p) => [p.fecha, p.articulo, p.detalle, Number(p.cantidad), Number(p.costo_unitario), Number(p.total), metodo(p.metodo), p.pagado_por, p.nota]),
    total: ['Total', '', '', '', '', lista.reduce((s, p) => s + Number(p.total), 0), '', '', ''] };
}
function hojaAsistencia(asist) {
  return { nombre: 'Asistencia', columnas: [{ titulo: 'Voluntario', ancho: 26 }, { titulo: 'Sábados', tipo: 'numero', ancho: 10 },
    ...CONFIG.ZONAS.map((z) => ({ titulo: z, tipo: 'numero', ancho: 14 })), { titulo: 'Como guía', tipo: 'numero', ancho: 11 }],
    filas: asist.filas.map((x) => [x.nombre, x.total, ...CONFIG.ZONAS.map((z) => x.zonas[z] || 0), x.guia]) };
}

function exportarPeriodo(rango, r, asist) {
  const s = saldos();
  const resumen = {
    nombre: 'Resumen', columnas: [{ titulo: 'Concepto', ancho: 40 }, { titulo: 'Monto', tipo: 'dinero', ancho: 16 }],
    filas: [
      ['Periodo: ' + rango.etiqueta + (rango.desde ? ` (${rango.desde} a ${rango.hasta || hoy()})` : ''), null],
      ['INGRESOS', r.ingresos], ...r.porConcepto.map((c) => [`   ${c.nombre}`, c.total]),
      ['GASTOS', r.egresos], ...r.porArticulo.map((c) => [`   ${c.nombre}`, c.total]),
      ['', null],
      ['Entró en efectivo', r.ingresosEfectivo], ['Entró por transferencia', r.ingresosBanco],
      ['Salió en efectivo', r.egresosEfectivo], ['Salió por transferencia/tarjeta', r.egresosBanco],
      ['', null],
      ['Disponible hoy en efectivo', s.efectivo], ['Disponible hoy en banco', s.banco], ['Disponible hoy (total)', s.total],
    ],
    total: ['RESULTADO DEL PERIODO', r.resultado],
  };
  const nombre = `Reporte Cristo de la Calle - ${rango.etiqueta} - ${hoy()}.xlsx`.replace(/[\\/:*?"<>|()]/g, '').replace(/\s+/g, ' ');
  descargar(nombre, [resumen, hojaAportaciones(r.aportaciones), hojaGastos(r.compras), hojaAsistencia(asist)]);
}

function hojaInventario() {
  return { nombre: 'Inventario', columnas: [{ titulo: 'Artículo', ancho: 26 }, { titulo: 'Unidad', ancho: 10 }, { titulo: 'Hay', tipo: 'numero', ancho: 8 },
    { titulo: 'Mínimo', tipo: 'numero', ancho: 8 }, { titulo: 'Estado', ancho: 14 }],
    filas: [...store.data.inventario].sort((a, b) => a.orden - b.orden).map((i) => [i.nombre, i.unidad, i.existencia, i.minimo, i.existencia < i.minimo ? `Faltan ${i.minimo - i.existencia}` : 'OK']) };
}
function hojaMovimientos() {
  const inv = new Map(store.data.inventario.map((i) => [i.id, i.nombre]));
  return { nombre: 'Movimientos inventario', columnas: [{ titulo: 'Fecha', tipo: 'fecha' }, { titulo: 'Artículo', ancho: 24 }, { titulo: 'Cambio', tipo: 'numero', ancho: 9 },
    { titulo: 'Quedó en', tipo: 'numero', ancho: 9 }, { titulo: 'Motivo' }, { titulo: 'Quién' }],
    filas: [...store.data.movimientos_inventario].sort((a, b) => (a.created_at < b.created_at ? -1 : 1)).map((m) => [m.created_at?.slice(0, 10), inv.get(m.inventario_id), m.cambio, m.existencia, m.motivo, m.creado_por]) };
}
function hojaSolicitudes() {
  return { nombre: 'Solicitudes', columnas: [{ titulo: 'Fecha', tipo: 'fecha' }, { titulo: 'Artículo', ancho: 24 }, { titulo: 'Cantidad', tipo: 'numero', ancho: 9 },
    { titulo: 'Urgente', ancho: 9 }, { titulo: 'Estado' }, { titulo: 'Pidió' }, { titulo: 'Motivo', ancho: 30 }],
    filas: [...store.data.solicitudes].sort((a, b) => (a.created_at < b.created_at ? -1 : 1)).map((s) => [s.created_at?.slice(0, 10), s.articulo, s.cantidad, s.urgente ? 'Sí' : '', s.estatus, s.solicitado_por, s.motivo]) };
}
function hojaProyectos() {
  return { nombre: 'Proyectos', columnas: [{ titulo: 'Proyecto', ancho: 30 }, { titulo: 'Fecha', tipo: 'fecha' }, { titulo: 'Estado' }, { titulo: 'Avance', tipo: 'porcentaje', ancho: 9 }, { titulo: 'Descripción', ancho: 50 }],
    filas: store.data.proyectos.map((p) => [p.nombre, p.fecha, p.estatus, avanceProyecto(p.id), p.descripcion]) };
}
function hojaTareas() {
  const proy = new Map(store.data.proyectos.map((p) => [p.id, p.nombre]));
  return { nombre: 'Tareas', columnas: [{ titulo: 'Proyecto', ancho: 26 }, { titulo: 'Tarea', ancho: 36 }, { titulo: 'Área', ancho: 26 }, { titulo: 'Responsable' },
    { titulo: 'Fecha límite', tipo: 'fecha' }, { titulo: 'Avance', tipo: 'porcentaje', ancho: 9 }],
    filas: [...store.data.tareas].sort((a, b) => (proy.get(a.proyecto_id) || '').localeCompare(proy.get(b.proyecto_id) || '') || (a.fecha_limite || '').localeCompare(b.fecha_limite || ''))
      .map((t) => [proy.get(t.proyecto_id), t.titulo, t.area, t.responsable, t.fecha_limite, t.avance]) };
}
function hojaVoluntarios() {
  return { nombre: 'Voluntarios', columnas: [{ titulo: 'Nombre', ancho: 26 }, { titulo: 'H/M', ancho: 6 }, { titulo: 'Teléfono', ancho: 14 }, { titulo: 'Guía', ancho: 6 }, { titulo: 'Coche', ancho: 7 },
    { titulo: 'Contacto emergencia', ancho: 22 }, { titulo: 'Parentesco', ancho: 12 }, { titulo: 'Tel. emergencia', ancho: 15 }, { titulo: 'Condiciones médicas', ancho: 28 }, { titulo: 'Activo', ancho: 7 }],
    filas: [...store.data.voluntarios].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((v) => [v.nombre, v.sexo, v.telefono, v.es_guia ? 'Sí' : '', v.tiene_coche ? 'Sí' : '',
      v.contacto_nombre, v.contacto_parentesco, v.contacto_telefono, v.condiciones_medicas, v.activo ? 'Sí' : 'No']) };
}
function hojaSabados() {
  const idx = indiceSabados();
  const filas = [];
  for (const s of [...store.data.sabados].sort(porFecha)) {
    const eqs = store.data.equipos.filter((e) => e.sabado_id === s.id).sort((a, b) => a.orden - b.orden);
    for (const e of eqs) {
      for (const a of store.data.asistencias.filter((x) => x.equipo_id === e.id)) {
        const v = idx.vol.get(a.voluntario_id);
        filas.push([s.fecha, e.zona, idx.vol.get(e.guia_id)?.nombre, v?.nombre, v?.sexo, a.voluntario_id === e.guia_id ? 'Sí' : '', a.lleva_coche ? 'Sí' : '']);
      }
    }
  }
  return { nombre: 'Listas de sábados', columnas: [{ titulo: 'Fecha', tipo: 'fecha' }, { titulo: 'Zona' }, { titulo: 'Guía' }, { titulo: 'Persona', ancho: 26 }, { titulo: 'H/M', ancho: 6 },
    { titulo: 'Es guía', ancho: 8 }, { titulo: 'Coche', ancho: 7 }], filas };
}

function exportarRespaldo() {
  const todo = { desde: undefined };
  const r = resumenPeriodo(todo);
  descargar(`Respaldo Cristo de la Calle ${hoy()}.xlsx`, [
    hojaAportaciones(r.aportaciones), hojaGastos(r.compras), hojaInventario(), hojaMovimientos(), hojaSolicitudes(),
    hojaSabados(), hojaAsistencia(asistenciaPeriodo(todo)), hojaVoluntarios(), hojaProyectos(), hojaTareas(),
  ]);
}
