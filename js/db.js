// Capa de datos: Supabase (real) o localStorage (modo demostración).
// Toda la app lee de `store.data[tabla]` y escribe con insert / update / remove.
import { CONFIG, MODO_DEMO } from './config.js';

export const TABLAS = [
  'configuracion', 'conceptos', 'aportaciones', 'inventario', 'movimientos_inventario',
  'solicitudes', 'compras', 'proyectos', 'tareas', 'voluntarios', 'sabados', 'equipos',
  'asistencias', 'perfiles',
];

export const store = { data: {}, user: null, perfil: null };
const listeners = new Set();
let sb = null;
let notifyTimer = null;

export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function notify() {
  clearTimeout(notifyTimer);
  notifyTimer = setTimeout(() => listeners.forEach((fn) => fn()), 120);
}

export function supabase() { return sb; }

export async function init() {
  if (MODO_DEMO) return;
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  sb = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
}

// ------------------------------------------------------------- sesión
const DEMO_USER = 'cdlc-demo-usuario';
const DEMO_DATA = 'cdlc-demo-datos-v1';

export function aCorreo(usuario) {
  const u = usuario.trim().toLowerCase();
  return u.includes('@') ? u : `${u}@${CONFIG.USER_DOMAIN}`;
}

export async function sesionActual() {
  if (MODO_DEMO) {
    const u = localStorage.getItem(DEMO_USER);
    return u ? { id: 'demo-user', email: u } : null;
  }
  const { data } = await sb.auth.getSession();
  return data.session?.user ?? null;
}

export async function login(usuario, password) {
  if (MODO_DEMO) {
    localStorage.setItem(DEMO_USER, usuario || 'demo');
    return { id: 'demo-user', email: usuario };
  }
  const { data, error } = await sb.auth.signInWithPassword({ email: aCorreo(usuario), password });
  if (error) throw new Error(
    /invalid/i.test(error.message) ? 'Usuario o contraseña incorrectos' : error.message);
  return data.user;
}

export async function logout() {
  if (MODO_DEMO) localStorage.removeItem(DEMO_USER);
  else await sb.auth.signOut();
}

export async function cambiarPassword(nueva) {
  if (MODO_DEMO) return;
  const { error } = await sb.auth.updateUser({ password: nueva });
  if (error) throw error;
}

// ------------------------------------------------------------- carga
export async function cargarTodo() {
  if (MODO_DEMO) {
    const { SEED } = await import('./demo-seed.js');
    const guardado = localStorage.getItem(DEMO_DATA);
    store.data = guardado ? JSON.parse(guardado) : structuredClone(SEED);
    for (const t of TABLAS) store.data[t] ??= [];
    persistirDemo();
    window.addEventListener('storage', (e) => {
      if (e.key === DEMO_DATA && e.newValue) { store.data = JSON.parse(e.newValue); notify(); }
    });
    return;
  }
  const resultados = await Promise.all(TABLAS.map(leerTabla));
  TABLAS.forEach((t, i) => { store.data[t] = resultados[i]; });
  escucharCambios();
}

async function leerTabla(tabla) {
  const filas = [];
  for (let desde = 0; ; desde += 1000) {
    const { data, error } = await sb.from(tabla).select('*').range(desde, desde + 999);
    if (error) throw new Error(`No se pudo leer "${tabla}": ${error.message}`);
    filas.push(...data);
    if (data.length < 1000) break;
  }
  return filas;
}

function escucharCambios() {
  sb.channel('cambios')
    .on('postgres_changes', { event: '*', schema: 'public' }, (p) => {
      const lista = store.data[p.table];
      if (!lista) return;
      if (p.eventType === 'DELETE') {
        const i = lista.findIndex((r) => r.id === p.old.id);
        if (i >= 0) lista.splice(i, 1);
      } else {
        const i = lista.findIndex((r) => r.id === p.new.id);
        if (i >= 0) lista[i] = p.new; else lista.push(p.new);
      }
      notify();
    })
    .subscribe();
}

function persistirDemo() {
  try { localStorage.setItem(DEMO_DATA, JSON.stringify(store.data)); } catch { /* sin espacio */ }
}

export function reiniciarDemo() {
  localStorage.removeItem(DEMO_DATA);
  location.reload();
}

// ------------------------------------------------------------- escritura
const DEFAULTS = {
  voluntarios: { activo: true, pendiente_revision: false, origen: 'app', tiene_coche: false, es_guia: false },
  solicitudes: { estatus: 'pendiente', urgente: false },
  tareas: { avance: 0 },
  proyectos: { estatus: 'activo' },
  asistencias: { lleva_coche: false, equipo_id: null },
  inventario: { existencia: 0, minimo: 0, unidad: 'pzas', orden: 0 },
  equipos: { guia_id: null, orden: 0 },
  conceptos: { activo: true, orden: 0 },
};

function errorAmigable(error) {
  const m = error.message || String(error);
  if (/duplicate key/i.test(m)) return new Error('Ese registro ya existe');
  if (/row-level security|permission/i.test(m)) return new Error('No tienes permiso para hacer esto');
  if (/fetch|network/i.test(m)) return new Error('Sin conexión. Revisa tu internet e intenta de nuevo');
  return new Error(m);
}

function upsertLocal(tabla, fila) {
  const lista = store.data[tabla];
  const i = lista.findIndex((r) => r.id === fila.id);
  if (i >= 0) lista[i] = fila; else lista.push(fila);
}

export async function insert(tabla, fila) {
  if (MODO_DEMO) {
    const nueva = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...DEFAULTS[tabla], ...fila };
    if (tabla === 'compras') nueva.total = Math.round(nueva.cantidad * nueva.costo_unitario * 100) / 100;
    store.data[tabla].push(nueva);
    persistirDemo(); notify();
    return nueva;
  }
  const { data, error } = await sb.from(tabla).insert(fila).select().single();
  if (error) throw errorAmigable(error);
  upsertLocal(tabla, data); notify();
  return data;
}

export async function update(tabla, id, cambios) {
  if (MODO_DEMO) {
    const fila = store.data[tabla].find((r) => r.id === id);
    if (!fila) throw new Error('El registro ya no existe');
    Object.assign(fila, cambios);
    if (tabla === 'compras') fila.total = Math.round(fila.cantidad * fila.costo_unitario * 100) / 100;
    persistirDemo(); notify();
    return fila;
  }
  const { data, error } = await sb.from(tabla).update(cambios).eq('id', id).select().single();
  if (error) throw errorAmigable(error);
  upsertLocal(tabla, data); notify();
  return data;
}

export async function remove(tabla, id) {
  if (MODO_DEMO) {
    store.data[tabla] = store.data[tabla].filter((r) => r.id !== id);
    cascadaDemo(tabla, id);
    persistirDemo(); notify();
    return;
  }
  const { error } = await sb.from(tabla).delete().eq('id', id);
  if (error) throw errorAmigable(error);
  store.data[tabla] = store.data[tabla].filter((r) => r.id !== id);
  cascadaLocal(tabla, id);
  notify();
}

// Replica en memoria lo que la base de datos hace sola (on delete cascade / set null).
function cascadaLocal(tabla, id) {
  const d = store.data;
  if (tabla === 'proyectos') d.tareas = d.tareas.filter((t) => t.proyecto_id !== id);
  if (tabla === 'sabados') {
    const eq = new Set(d.equipos.filter((e) => e.sabado_id === id).map((e) => e.id));
    d.equipos = d.equipos.filter((e) => e.sabado_id !== id);
    d.asistencias = d.asistencias.filter((a) => a.sabado_id !== id && !eq.has(a.equipo_id));
  }
  if (tabla === 'equipos') d.asistencias.forEach((a) => { if (a.equipo_id === id) a.equipo_id = null; });
  if (tabla === 'voluntarios') {
    d.asistencias = d.asistencias.filter((a) => a.voluntario_id !== id);
    d.equipos.forEach((e) => { if (e.guia_id === id) e.guia_id = null; });
  }
  if (tabla === 'inventario') d.movimientos_inventario = d.movimientos_inventario.filter((m) => m.inventario_id !== id);
}
function cascadaDemo(tabla, id) { cascadaLocal(tabla, id); }

export async function rpc(nombre, args = {}) {
  if (MODO_DEMO) {
    if (nombre === 'borrar_datos_prueba') {
      for (const t of ['asistencias', 'equipos', 'sabados', 'tareas', 'proyectos', 'compras',
        'solicitudes', 'movimientos_inventario', 'aportaciones']) store.data[t] = [];
      Object.assign(store.data.configuracion[0], {
        semestre: null, semestre_inicio: null, saldo_inicial_efectivo: 0, saldo_inicial_banco: 0 });
      persistirDemo(); notify();
    }
    return null;
  }
  const { data, error } = await sb.rpc(nombre, args);
  if (error) throw errorAmigable(error);
  return data;
}

export async function recargarTodo() {
  if (MODO_DEMO) return;
  const resultados = await Promise.all(TABLAS.map(leerTabla));
  TABLAS.forEach((t, i) => { store.data[t] = resultados[i]; });
  notify();
}

export function config() {
  return store.data.configuracion?.[0] ?? { id: 1, saldo_inicial_efectivo: 0, saldo_inicial_banco: 0 };
}
