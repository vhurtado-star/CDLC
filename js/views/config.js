// Configuración: mi cuenta, semestre y saldo inicial, conceptos, usuarios y borrar datos de prueba.
import { CONFIG, MODO_DEMO } from '../config.js';
import * as db from '../db.js';
import { store, config } from '../db.js';
import { app } from '../estado.js';
import { esc, $, dinero, hoy, num, toast, intentar, confirmar, modal, opciones, datosForm } from '../ui.js';
import { saldos } from '../calc.js';
import { nuevoConcepto } from './dinero.js';

export function vistaConfig(main) {
  const c = config();
  const admin = store.perfil.rol === 'admin';
  const s = saldos();
  const conceptos = [...store.data.conceptos].sort((a, b) => a.orden - b.orden);

  main.innerHTML = `
  ${app.encabezado('Configuración')}
  <div class="rejilla-2">
    <section class="tarjeta">
      <h2>Mi cuenta</h2>
      <form id="form-yo" class="form-rejilla">
        <label class="col-todo">Mi nombre (así aparece en registros y tareas)<input name="nombre" value="${esc(store.perfil.nombre)}" required></label>
        <div class="acciones-fin col-todo"><button class="btn btn-sec" type="submit">Guardar nombre</button></div>
      </form>
      ${MODO_DEMO ? '' : `<form id="form-pass" class="form-rejilla">
        <label>Nueva contraseña<input type="password" name="p1" minlength="6" autocomplete="new-password"></label>
        <label>Repítela<input type="password" name="p2" minlength="6" autocomplete="new-password"></label>
        <div class="acciones-fin col-todo"><button class="btn btn-sec" type="submit">Cambiar contraseña</button></div>
      </form>`}
    </section>

    <section class="tarjeta">
      <h2>Semestre y saldo inicial</h2>
      <p class="tenue">El dinero disponible se calcula así: saldo inicial + aportaciones − gastos desde la fecha de inicio.</p>
      <form id="form-sem" class="form-rejilla" data-conservar>
        <label class="col-todo">Nombre del semestre<input id="cf-sem" name="semestre" value="${esc(c.semestre || '')}" placeholder="ej. Primavera 2027" ${admin ? '' : 'disabled'}></label>
        <label>Fecha de inicio<input id="cf-ini" type="date" name="semestre_inicio" value="${esc(c.semestre_inicio || '')}" ${admin ? '' : 'disabled'}></label>
        <span></span>
        <label>Saldo inicial en efectivo<div class="con-prefijo"><span>$</span><input id="cf-ef" name="saldo_inicial_efectivo" inputmode="decimal" value="${Number(c.saldo_inicial_efectivo) || 0}" ${admin ? '' : 'disabled'}></div></label>
        <label>Saldo inicial en banco<div class="con-prefijo"><span>$</span><input id="cf-bn" name="saldo_inicial_banco" inputmode="decimal" value="${Number(c.saldo_inicial_banco) || 0}" ${admin ? '' : 'disabled'}></div></label>
        ${admin ? `<div class="acciones-fin col-todo">
          <button type="button" class="btn btn-sec" id="btn-nuevo-sem">Iniciar nuevo semestre…</button>
          <button class="btn" type="submit">Guardar</button></div>` : '<p class="tenue col-todo">Solo un administrador puede cambiar esto.</p>'}
      </form>
    </section>
  </div>

  <div class="rejilla-2">
    <section class="tarjeta">
      <div class="tarjeta-cab"><h2>Conceptos de aportación</h2><button class="btn btn-sec btn-chico" id="btn-concepto">+ Agregar</button></div>
      <ul class="lista">${conceptos.map((k) => `<li><span class="${k.activo ? '' : 'tenue tachado'}">${esc(k.nombre)}</span>
        <button class="btn-texto" data-concepto="${k.id}">${k.activo ? 'Ocultar' : 'Mostrar'}</button></li>`).join('')}</ul>
    </section>

    <section class="tarjeta">
      <h2>Usuarios (${store.data.perfiles.length})</h2>
      <ul class="lista">${store.data.perfiles.map((p) => `<li><span><b>${esc(p.nombre)}</b>${p.id === store.perfil.id ? ' <small class="tenue">(tú)</small>' : ''}</span>
        ${admin && p.id !== store.perfil.id ? `<select class="sel-chico" data-rol="${p.id}">${opciones([['coordinador', 'Coordinador'], ['admin', 'Administrador']], p.rol)}</select>`
          : `<span class="chip">${p.rol === 'admin' ? 'Administrador' : 'Coordinador'}</span>`}</li>`).join('')}</ul>
      <details class="detalle" id="det-usuarios"><summary>¿Cómo agrego a alguien?</summary>
        <ol class="pasos">
          <li>Entra a <b>supabase.com</b> → tu proyecto → <b>Authentication</b> → <b>Users</b> → <b>Add user</b> → <b>Create new user</b>.</li>
          <li>En correo escribe <code>usuario@${esc(CONFIG.USER_DOMAIN)}</code> (ej. <code>dorothy@${esc(CONFIG.USER_DOMAIN)}</code>), ponle una contraseña y marca <b>Auto Confirm User</b>.</li>
          <li>Esa persona entra con su <b>usuario</b> (dorothy) y la contraseña. Después puede cambiarla aquí.</li>
        </ol>
        <p class="tenue">Los coordinadores pueden usar todo, menos cambiar el semestre/saldo inicial, los roles y borrar datos de prueba.</p>
      </details>
    </section>
  </div>

  ${admin ? `<section class="tarjeta tarjeta-peligro">
    <h2>Zona de cuidado</h2>
    <p><b>Borrar datos de prueba:</b> elimina aportaciones, gastos, solicitudes, movimientos de inventario, proyectos y listas de sábados.
      Se conservan los voluntarios, los artículos del inventario y los conceptos. Úsalo justo antes de arrancar el semestre.</p>
    <button class="btn btn-peligro" id="btn-borrar-prueba">Borrar datos de prueba…</button>
    ${MODO_DEMO ? '<button class="btn btn-sec" id="btn-reiniciar-demo">Restaurar datos de ejemplo</button>' : ''}
  </section>` : ''}

  <p class="tenue centrado">Disponible ahora: ${dinero(s.total)} · ${MODO_DEMO ? 'Modo demostración' : 'Conectado a Supabase'} · versión 1.0</p>`;

  $('#form-yo', main).onsubmit = (e) => {
    e.preventDefault();
    const nombre = e.target.nombre.value.trim(); if (!nombre) return;
    intentar(async () => {
      if (MODO_DEMO) { const p = store.data.perfiles.find((x) => x.id === store.perfil.id); if (p) await db.update('perfiles', p.id, { nombre }); }
      else await db.update('perfiles', store.perfil.id, { nombre });
      store.perfil.nombre = nombre; toast('Nombre guardado'); location.reload();
    }, e.submitter);
  };
  $('#form-pass', main)?.addEventListener('submit', (e) => {
    e.preventDefault();
    const { p1, p2 } = datosForm(e.target);
    if (p1.length < 6) return toast('Mínimo 6 caracteres', 'error');
    if (p1 !== p2) return toast('Las contraseñas no coinciden', 'error');
    intentar(async () => { await db.cambiarPassword(p1); e.target.reset(); toast('Contraseña cambiada'); }, e.submitter);
  });
  $('#form-sem', main).onsubmit = (e) => {
    e.preventDefault();
    const d = datosForm(e.target);
    const ef = num(d.saldo_inicial_efectivo || 0); const bn = num(d.saldo_inicial_banco || 0);
    if (Number.isNaN(ef) || Number.isNaN(bn)) return toast('Revisa los saldos', 'error');
    intentar(async () => {
      await db.update('configuracion', 1, { semestre: d.semestre || null, semestre_inicio: d.semestre_inicio || null,
        saldo_inicial_efectivo: ef, saldo_inicial_banco: bn, updated_at: new Date().toISOString() });
      toast('Guardado'); app.refrescar({ limpiar: ['form-sem'] });
    }, e.submitter);
  };
  $('#btn-nuevo-sem', main)?.addEventListener('click', () => nuevoSemestre(s));
  $('#btn-concepto', main).onclick = () => nuevoConcepto(() => app.refrescar());
  main.querySelectorAll('[data-concepto]').forEach((b) => {
    b.onclick = () => intentar(async () => {
      const k = store.data.conceptos.find((x) => x.id === b.dataset.concepto);
      await db.update('conceptos', k.id, { activo: !k.activo }); app.refrescar();
    }, b);
  });
  main.querySelectorAll('[data-rol]').forEach((sel) => {
    sel.onchange = () => intentar(async () => { await db.update('perfiles', sel.dataset.rol, { rol: sel.value }); toast('Rol actualizado'); });
  });
  $('#btn-borrar-prueba', main)?.addEventListener('click', borrarPrueba);
  $('#btn-reiniciar-demo', main)?.addEventListener('click', async () => {
    if (await confirmar('¿Restaurar los datos de ejemplo? Se pierden los cambios que hiciste en la demostración.')) db.reiniciarDemo();
  });
}

function nuevoSemestre(s) {
  modal({
    titulo: 'Iniciar nuevo semestre',
    html: `<p>Se cambia la fecha de inicio y el saldo inicial. Lo que ya está registrado <b>no se borra</b>; solo deja de contar para el dinero disponible.</p>
    <form class="form-rejilla">
      <label class="col-todo">Nombre<input name="semestre" required placeholder="ej. Primavera 2027"></label>
      <label>Empieza el<input type="date" name="inicio" value="${hoy()}" required></label><span></span>
      <label>Saldo inicial efectivo<div class="con-prefijo"><span>$</span><input name="ef" inputmode="decimal" value="${Math.round(s.efectivo * 100) / 100}"></div></label>
      <label>Saldo inicial banco<div class="con-prefijo"><span>$</span><input name="bn" inputmode="decimal" value="${Math.round(s.banco * 100) / 100}"></div></label>
      <p class="tenue col-todo">Los saldos ya traen lo que hay disponible hoy. Cámbialos si cuentas el efectivo y es distinto.</p>
      <div class="acciones-fin col-todo"><button class="btn" type="submit">Iniciar semestre</button></div>
    </form>`,
    alMontar: (m, cerrar) => {
      m.querySelector('form').onsubmit = (e) => {
        e.preventDefault();
        const d = datosForm(e.target);
        intentar(async () => {
          await db.update('configuracion', 1, { semestre: d.semestre, semestre_inicio: d.inicio, saldo_inicial_efectivo: num(d.ef) || 0,
            saldo_inicial_banco: num(d.bn) || 0, updated_at: new Date().toISOString() });
          cerrar(); toast(`¡Bienvenido ${d.semestre}!`); app.refrescar({ limpiar: ['form-sem'] });
        }, e.submitter);
      };
    },
  });
}

function borrarPrueba() {
  modal({
    titulo: 'Borrar datos de prueba',
    html: `<p>Esto <b>no se puede deshacer</b>. Te recomendamos descargar antes el respaldo en Reportes.</p>
      <form><label>Escribe <b>BORRAR</b> para confirmar<input name="ok" autocomplete="off"></label>
      <div class="acciones-fin"><button class="btn btn-peligro" type="submit">Borrar todo</button></div></form>`,
    alMontar: (m, cerrar) => {
      m.querySelector('form').onsubmit = (e) => {
        e.preventDefault();
        if (e.target.ok.value.trim().toUpperCase() !== 'BORRAR') return toast('Escribe BORRAR para confirmar', 'error');
        intentar(async () => { await db.rpc('borrar_datos_prueba'); await db.recargarTodo(); cerrar(); toast('Datos de prueba borrados'); app.refrescar(); }, e.submitter);
      };
    },
  });
}
