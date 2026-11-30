// Arranque, inicio de sesión, menú y navegación.
import { MODO_DEMO } from './config.js';
import * as db from './db.js';
import { store } from './db.js';
import { esc, $, $$, toast, intentar } from './ui.js';
import { app } from './estado.js';
import { ICONOS } from './iconos.js';
import { vistaInicio } from './views/inicio.js';
import { vistaAportaciones, vistaGastos } from './views/dinero.js';
import { vistaInventario } from './views/inventario.js';
import { vistaSabados } from './views/sabados.js';
import { vistaVoluntarios } from './views/voluntarios.js';
import { vistaProyectos } from './views/proyectos.js';
import { vistaReportes } from './views/reportes.js';
import { vistaConfig } from './views/config.js';

const RUTAS = {
  inicio:        { titulo: 'Inicio', icono: 'inicio', vista: vistaInicio },
  aportaciones:  { titulo: 'Aportaciones', icono: 'aportaciones', vista: vistaAportaciones, grupo: 'Dinero' },
  gastos:        { titulo: 'Gastos', icono: 'gastos', vista: vistaGastos, grupo: 'Dinero' },
  reportes:      { titulo: 'Reportes', icono: 'reportes', vista: vistaReportes, grupo: 'Dinero' },
  inventario:    { titulo: 'Inventario', icono: 'inventario', vista: vistaInventario, grupo: 'Casa' },
  sabados:       { titulo: 'Sábados', icono: 'sabados', vista: vistaSabados, grupo: 'Apostolado' },
  voluntarios:   { titulo: 'Voluntarios', icono: 'voluntarios', vista: vistaVoluntarios, grupo: 'Apostolado' },
  proyectos:     { titulo: 'Proyectos', icono: 'proyectos', vista: vistaProyectos, grupo: 'Apostolado' },
  config:        { titulo: 'Configuración', icono: 'config', vista: vistaConfig, grupo: 'Ajustes' },
};
const BARRA_MOVIL = ['inicio', 'sabados', 'aportaciones', 'inventario'];

function rutaActual() {
  const [camino, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [nombre, ...resto] = camino.split('/');
  return { nombre: RUTAS[nombre] ? nombre : 'inicio', params: resto.map(decodeURIComponent), query: new URLSearchParams(query) };
}

// ------------------------------------------------------------------ arranque
async function arrancar() {
  try {
    await db.init();
    const user = await db.sesionActual();
    if (!user) return pantallaLogin();
    await entrar(user);
  } catch (e) {
    console.error(e);
    document.body.innerHTML = `<div class="pantalla-error"><h2>No se pudo conectar</h2><p>${esc(e.message)}</p>
      <button class="btn" onclick="location.reload()">Reintentar</button></div>`;
  }
}

async function entrar(user) {
  store.user = user;
  document.body.innerHTML = '<div class="cargando"><div class="logo-texto">CRISTO<br><small>DE LA CALLE</small></div><p>Cargando…</p></div>';
  await db.cargarTodo();
  store.perfil = store.data.perfiles.find((p) => p.id === user.id)
    || { id: user.id, nombre: (user.email || 'Usuario').split('@')[0], rol: 'coordinador' };
  pintarMarco();
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); cerrarMenu(); });
  db.onChange(() => refrescar());
  render();
}

// ------------------------------------------------------------------ login
function pantallaLogin() {
  document.body.innerHTML = `
  <main class="login">
    <form class="login-tarjeta" id="form-login" novalidate>
      <div class="login-marca">
        ${ICONOS.cruz}
        <div><div class="logo-texto">CRISTO</div><div class="logo-sub">DE LA CALLE</div></div>
      </div>
      <p class="login-intro">Administración del apostolado</p>
      <label>Usuario<input id="usuario" name="usuario" autocomplete="username" autocapitalize="none" required placeholder="ej. fer"></label>
      <label>Contraseña<input id="password" name="password" type="password" autocomplete="current-password" required></label>
      <button class="btn btn-grande" type="submit">Entrar</button>
      ${MODO_DEMO ? '<p class="nota-demo">Modo demostración: escribe cualquier usuario y contraseña.</p>' : ''}
      <p class="login-pie">Regnum Christi · Cristo de la Calle</p>
    </form>
  </main>`;
  $('#form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const u = $('#usuario').value.trim(); const p = $('#password').value;
    if (!MODO_DEMO && (!u || !p)) return toast('Escribe usuario y contraseña', 'error');
    await intentar(async () => entrar(await db.login(u || 'demo', p)), e.submitter);
  });
}

// ------------------------------------------------------------------ marco
function enlace(nombre, clase = '') {
  const r = RUTAS[nombre];
  return `<a href="#/${nombre}" class="${clase}" data-ruta="${nombre}">${ICONOS[r.icono]}<span>${esc(r.titulo)}</span></a>`;
}

function pintarMarco() {
  const grupos = {};
  for (const [n, r] of Object.entries(RUTAS)) (grupos[r.grupo || ''] ??= []).push(n);
  document.body.innerHTML = `
  <div class="marco">
    <aside class="lateral" id="lateral">
      <div class="marca">
        ${ICONOS.cruz}
        <div><div class="logo-texto">CRISTO</div><div class="logo-sub">DE LA CALLE</div></div>
      </div>
      <nav class="menu" aria-label="Menú principal">
        ${Object.entries(grupos).map(([g, ns]) => `${g ? `<div class="menu-grupo">${esc(g)}</div>` : ''}${ns.map((n) => enlace(n)).join('')}`).join('')}
      </nav>
      <div class="usuario">
        <div class="avatar">${esc((store.perfil.nombre || '?')[0].toUpperCase())}</div>
        <div class="usuario-datos"><strong>${esc(store.perfil.nombre)}</strong><small>${store.perfil.rol === 'admin' ? 'Administrador' : 'Coordinador'}</small></div>
        <button class="btn-icono claro" id="btn-salir" title="Cerrar sesión" aria-label="Cerrar sesión">${ICONOS.salir}</button>
      </div>
    </aside>
    <div class="velo" id="velo"></div>
    <div class="contenido">
      ${MODO_DEMO ? '<div class="banda-demo">Modo demostración · los datos solo se guardan en este navegador</div>' : ''}
      <main id="main" tabindex="-1"></main>
    </div>
    <nav class="barra-movil" aria-label="Menú rápido">
      ${BARRA_MOVIL.map((n) => enlace(n)).join('')}
      <button id="btn-mas">${ICONOS.mas}<span>Más</span></button>
    </nav>
  </div>`;
  $('#btn-salir').onclick = async () => { await db.logout(); location.hash = ''; location.reload(); };
  $('#btn-mas').onclick = () => document.body.classList.toggle('menu-abierto');
  $('#velo').onclick = cerrarMenu;
}
const cerrarMenu = () => document.body.classList.remove('menu-abierto');

// ------------------------------------------------------------------ render
function render() {
  const { nombre, params, query } = rutaActual();
  const r = RUTAS[nombre];
  $$('[data-ruta]').forEach((a) => a.classList.toggle('activo', a.dataset.ruta === nombre));
  $('#btn-mas')?.classList.toggle('activo', !BARRA_MOVIL.includes(nombre));
  document.title = `${r.titulo} · Cristo de la Calle`;
  const main = $('#main');
  try { r.vista(main, { params, query }); }
  catch (e) { console.error(e); main.innerHTML = `<div class="tarjeta"><h2>Algo salió mal</h2><p>${esc(e.message)}</p></div>`; }
}

// Vuelve a pintar la pantalla conservando lo que la persona estaba escribiendo.
function refrescar({ limpiar = [] } = {}) {
  const main = $('#main'); if (!main) return;
  // Solo se conservan los campos de formularios marcados con data-conservar.
  const valores = new Map();
  for (const el of $$('[data-conservar] input,[data-conservar] select,[data-conservar] textarea', main)) {
    if (!el.id || limpiar.some((f) => el.closest(`#${f}`))) continue;
    valores.set(el.id, el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value);
  }
  const foco = document.activeElement?.id;
  const cursor = foco && 'selectionStart' in document.activeElement
    ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null;
  const abiertos = $$('details[id]', main).filter((d) => d.open).map((d) => d.id);
  const y = window.scrollY;
  render();
  for (const [id, v] of valores) {
    const el = document.getElementById(id); if (!el || !main.contains(el)) continue;
    if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked !== v) { el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true })); } }
    else if (el.value !== v && !(el.tagName === 'SELECT' && ![...el.options].some((o) => o.value === v))) {
      el.value = v; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    }
  }
  abiertos.forEach((id) => { const d = document.getElementById(id); if (d) d.open = true; });
  const elFoco = foco && document.getElementById(foco);
  if (elFoco) {
    elFoco.focus({ preventScroll: true });
    try { if (cursor && cursor[0] != null) elFoco.setSelectionRange(cursor[0], cursor[1]); } catch { /* no aplica */ }
  }
  window.scrollTo(0, y);
}

app.refrescar = refrescar;
app.ir = (ruta) => { location.hash = ruta; };

// Encabezado común de cada pantalla
app.encabezado = (titulo, subtitulo = '', extra = '') => `
  <header class="cab">
    <div><h1>${esc(titulo)}</h1>${subtitulo ? `<p class="sub">${subtitulo}</p>` : ''}</div>
    <div class="cab-der">${extra}<span class="estado-con ${MODO_DEMO ? 'demo' : ''}"><i></i>${MODO_DEMO ? 'Demo' : 'En línea'}</span></div>
  </header>`;

arrancar();
