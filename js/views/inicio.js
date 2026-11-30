import { store, config } from '../db.js';
import { app } from '../estado.js';
import { esc, dinero, dineroCorto, fechaCorta, fechaLarga, hoy, proximoSabado, diasHasta, haceRato, barra, vacio, sumarDias } from '../ui.js';
import { saldos, resumenPeriodo, faltantes, indiceSabados, avisosEquipo, avanceProyecto } from '../calc.js';

export function vistaInicio(main) {
  const c = config();
  const s = saldos();
  const h = hoy();
  const mes = { desde: h.slice(0, 8) + '01', hasta: h };
  const rMes = resumenPeriodo(mes);
  const rSem = resumenPeriodo({ desde: c.semestre_inicio || undefined });
  const falta = faltantes();
  const pendientes = store.data.solicitudes.filter((x) => x.estatus === 'pendiente' || x.estatus === 'aprobada')
    .sort((a, b) => (b.urgente - a.urgente) || (a.created_at < b.created_at ? 1 : -1));
  const maxConcepto = Math.max(1, ...rSem.porConcepto.map((x) => x.total));

  main.innerHTML = `
  ${app.encabezado('Inicio', `${c.semestre ? esc(c.semestre) + ' · ' : ''}Hola, ${esc(store.perfil.nombre)}. Así va la casa hoy.`)}

  <section class="kpis">
    <div class="kpi kpi-principal">
      <span class="kpi-et">Dinero disponible</span>
      <strong class="kpi-num">${dineroCorto(s.total)}</strong>
      <div class="kpi-desglose"><span>💵 Efectivo <b>${dinero(s.efectivo)}</b></span><span>🏦 Banco <b>${dinero(s.banco)}</b></span></div>
    </div>
    <a class="kpi" href="#/aportaciones"><span class="kpi-et">Aportaciones del mes</span><strong class="kpi-num">${dineroCorto(rMes.ingresos)}</strong><span class="kpi-pie">${rMes.aportaciones.length} registros</span></a>
    <a class="kpi" href="#/gastos"><span class="kpi-et">Gastos del mes</span><strong class="kpi-num">${dineroCorto(rMes.egresos)}</strong><span class="kpi-pie">${rMes.compras.length} compras</span></a>
    <a class="kpi ${falta.length ? 'kpi-alerta' : ''}" href="#/inventario"><span class="kpi-et">Suministros que faltan</span><strong class="kpi-num">${falta.length}</strong><span class="kpi-pie">${falta.length ? 'Revisar inventario' : 'Todo en orden'}</span></a>
  </section>

  <div class="rejilla-2">
    ${tarjetaSabado()}
    <section class="tarjeta">
      <div class="tarjeta-cab"><h2>Suministros que faltan</h2><a href="#/inventario" class="enlace">Inventario →</a></div>
      ${falta.length ? `<ul class="lista">${falta.map((i) => `
        <li><span>${esc(i.nombre)}</span><span class="derecha">hay <b class="rojo">${i.existencia}</b> · mínimo ${i.minimo}</span></li>`).join('')}</ul>`
        : vacio('No falta nada. 🙌')}
      ${pendientes.length ? `<h3 class="sub-tit">Solicitudes por atender (${pendientes.length})</h3>
        <ul class="lista">${pendientes.slice(0, 5).map((p) => `<li><span>${p.urgente ? '<span class="chip chip-rojo">Urgente</span> ' : ''}${esc(p.articulo)}${p.cantidad ? ` · ${Number(p.cantidad)}` : ''}</span>
        <span class="chip ${p.estatus === 'aprobada' ? 'chip-azul' : 'chip-amarillo'}">${p.estatus === 'aprobada' ? 'Aprobada' : 'Pendiente'}</span></li>`).join('')}</ul>` : ''}
    </section>
  </div>

  <div class="rejilla-2">
    <section class="tarjeta">
      <div class="tarjeta-cab"><h2>Recaudado por evento</h2><span class="tenue">${c.semestre ? esc(c.semestre) : 'Total'}</span></div>
      ${rSem.porConcepto.length ? `<div class="barras">${rSem.porConcepto.map((x) => `
        <div class="barra-fila"><span class="barra-nombre">${esc(x.nombre)}</span>${barra(x.total / maxConcepto * 100)}<span class="barra-valor">${dinero(x.total)}</span></div>`).join('')}</div>`
        : vacio('Aún no hay aportaciones.')}
    </section>
    ${tarjetaTareas()}
  </div>

  <section class="tarjeta">
    <div class="tarjeta-cab"><h2>Actividad reciente</h2></div>
    ${actividad()}
  </section>`;
}

function tarjetaSabado() {
  const f = proximoSabado();
  const sab = store.data.sabados.find((s) => s.fecha === f);
  let cuerpo;
  if (!sab) {
    cuerpo = `<p class="tenue">Todavía no se arma la lista.</p><a class="btn" href="#/sabados/${f}">Armar la lista</a>`;
  } else {
    const idx = indiceSabados();
    const equipos = store.data.equipos.filter((e) => e.sabado_id === sab.id).sort((a, b) => a.orden - b.orden);
    const asist = store.data.asistencias.filter((a) => a.sabado_id === sab.id).map((a) => ({ ...a, vol: idx.vol.get(a.voluntario_id) }));
    const por = new Map(equipos.map((e) => [e.id, asist.filter((a) => a.equipo_id === e.id)]));
    let rojos = 0; let amarillos = 0;
    for (const e of equipos) for (const a of avisosEquipo(e, por.get(e.id), equipos, por, idx, f)) { if (a.nivel === 'rojo') rojos++; else if (a.nivel === 'amarillo') amarillos++; }
    const sinEquipo = asist.filter((a) => !a.equipo_id).length;
    cuerpo = `<div class="mini-equipos">${equipos.map((e) => {
      const g = idx.vol.get(e.guia_id);
      return `<div class="mini-eq"><b>${esc(e.zona)}</b><span>${g ? esc(g.nombre) : '<i class="tenue">sin guía</i>'} · ${por.get(e.id).length}</span></div>`;
    }).join('')}</div>
      <p class="fila-chips">
        <span class="chip">${asist.length} apóstoles</span>
        ${sinEquipo ? `<span class="chip chip-amarillo">${sinEquipo} sin equipo</span>` : ''}
        ${rojos ? `<span class="chip chip-rojo">${rojos} avisos importantes</span>` : ''}
        ${amarillos ? `<span class="chip chip-amarillo">${amarillos} avisos</span>` : ''}
        ${!rojos && !amarillos && equipos.length ? '<span class="chip chip-verde">Todo en orden</span>' : ''}
      </p>
      <a class="btn" href="#/sabados/${f}">Ver la lista</a>`;
  }
  const d = diasHasta(f);
  return `<section class="tarjeta tarjeta-sabado">
    <div class="tarjeta-cab"><h2>Próximo sábado</h2><span class="tenue">${d === 0 ? '¡Hoy!' : d === 1 ? 'Mañana' : `en ${d} días`}</span></div>
    <p class="fecha-grande">${esc(fechaLarga(f))}</p>${cuerpo}</section>`;
}

function tarjetaTareas() {
  const h = hoy();
  const proy = new Map(store.data.proyectos.map((p) => [p.id, p]));
  const tareas = store.data.tareas
    .filter((t) => t.avance < 100 && t.fecha_limite && proy.get(t.proyecto_id)?.estatus === 'activo' && t.fecha_limite <= sumarDias(h, 10))
    .sort((a, b) => (a.fecha_limite < b.fecha_limite ? -1 : 1)).slice(0, 6);
  const activos = store.data.proyectos.filter((p) => p.estatus === 'activo');
  return `<section class="tarjeta">
    <div class="tarjeta-cab"><h2>Tareas por vencer</h2><a href="#/proyectos" class="enlace">Proyectos →</a></div>
    ${tareas.length ? `<ul class="lista">${tareas.map((t) => {
      const d = diasHasta(t.fecha_limite);
      return `<li><a href="#/proyectos/${t.proyecto_id}"><b>${esc(t.titulo)}</b><small class="tenue"> · ${esc(t.responsable || 'sin responsable')} · ${esc(proy.get(t.proyecto_id)?.nombre || '')}</small></a>
        <span class="chip ${d < 0 ? 'chip-rojo' : d <= 3 ? 'chip-amarillo' : ''}">${d < 0 ? `venció ${fechaCorta(t.fecha_limite)}` : d === 0 ? 'hoy' : fechaCorta(t.fecha_limite)} · ${t.avance}%</span></li>`;
    }).join('')}</ul>` : vacio('No hay tareas por vencer en los próximos 10 días.')}
    ${activos.length ? `<div class="barras compacto">${activos.map((p) => `<div class="barra-fila"><span class="barra-nombre">${esc(p.nombre)}</span>${barra(avanceProyecto(p.id))}<span class="barra-valor">${avanceProyecto(p.id)}%</span></div>`).join('')}</div>` : ''}
  </section>`;
}

function actividad() {
  const items = [
    ...store.data.aportaciones.map((a) => ({ t: a.created_at, html: `<span class="punto verde"></span><span><b>${esc(a.nombre)}</b> aportó ${dinero(a.monto)} · ${esc(a.concepto)}</span>` })),
    ...store.data.compras.map((p) => ({ t: p.created_at, html: `<span class="punto naranja"></span><span>Gasto: <b>${esc(p.articulo === 'Otro' ? p.detalle : p.articulo)}</b> ${dinero(p.total)}${p.pagado_por ? ` · ${esc(p.pagado_por)}` : ''}</span>` })),
    ...store.data.solicitudes.map((s) => ({ t: s.created_at, html: `<span class="punto azul"></span><span>Solicitud: <b>${esc(s.articulo)}</b>${s.solicitado_por ? ` · ${esc(s.solicitado_por)}` : ''}</span>` })),
    ...store.data.movimientos_inventario.map((m) => {
      const i = store.data.inventario.find((x) => x.id === m.inventario_id);
      return { t: m.created_at, html: `<span class="punto gris"></span><span>Inventario: <b>${esc(i?.nombre || '')}</b> ${m.cambio > 0 ? '+' : ''}${m.cambio} (quedan ${m.existencia})${m.creado_por ? ` · ${esc(m.creado_por)}` : ''}</span>` };
    }),
  ].sort((a, b) => (a.t < b.t ? 1 : -1)).slice(0, 8);
  if (!items.length) return vacio('Sin movimientos todavía.');
  return `<ul class="actividad">${items.map((x) => `<li>${x.html}<time>${esc(haceRato(x.t))}</time></li>`).join('')}</ul>`;
}
