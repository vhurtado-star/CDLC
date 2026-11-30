// Cálculos: dinero disponible, totales por periodo y reglas de rotación de los sábados.
import { CONFIG } from './config.js';
import { store, config } from './db.js';

// ------------------------------------------------------------------ dinero
export function enPeriodo(fecha, { desde, hasta } = {}) {
  return (!desde || fecha >= desde) && (!hasta || fecha <= hasta);
}

export function saldos() {
  const c = config();
  const desde = c.semestre_inicio || null;
  const r = { efectivo: Number(c.saldo_inicial_efectivo) || 0, banco: Number(c.saldo_inicial_banco) || 0 };
  for (const a of store.data.aportaciones) if (enPeriodo(a.fecha, { desde })) r[a.metodo] += Number(a.monto);
  for (const p of store.data.compras) if (enPeriodo(p.fecha, { desde })) r[p.metodo] -= Number(p.total);
  r.total = r.efectivo + r.banco;
  return r;
}

export function resumenPeriodo(periodo) {
  const ap = store.data.aportaciones.filter((a) => enPeriodo(a.fecha, periodo));
  const cp = store.data.compras.filter((p) => enPeriodo(p.fecha, periodo));
  const porConcepto = agrupar(ap, (a) => a.concepto, (a) => Number(a.monto));
  const porArticulo = agrupar(cp, (p) => (p.articulo === 'Otro' ? `Otro: ${p.detalle || 'sin detalle'}` : p.articulo), (p) => Number(p.total));
  const ingresos = suma(ap, (a) => a.monto);
  const egresos = suma(cp, (p) => p.total);
  return {
    aportaciones: ap, compras: cp, porConcepto, porArticulo, ingresos, egresos, resultado: ingresos - egresos,
    ingresosEfectivo: suma(ap.filter((a) => a.metodo === 'efectivo'), (a) => a.monto),
    ingresosBanco: suma(ap.filter((a) => a.metodo === 'banco'), (a) => a.monto),
    egresosEfectivo: suma(cp.filter((p) => p.metodo === 'efectivo'), (p) => p.total),
    egresosBanco: suma(cp.filter((p) => p.metodo === 'banco'), (p) => p.total),
  };
}

export const suma = (lista, f) => lista.reduce((s, x) => s + (Number(f(x)) || 0), 0);
export function agrupar(lista, clave, valor) {
  const m = new Map();
  for (const x of lista) { const k = clave(x); const o = m.get(k) || { nombre: k, total: 0, n: 0 }; o.total += valor(x); o.n++; m.set(k, o); }
  return [...m.values()].sort((a, b) => b.total - a.total);
}

export function faltantes() {
  return store.data.inventario.filter((i) => i.existencia < i.minimo).sort((a, b) => a.orden - b.orden);
}

export function avanceProyecto(id) {
  const t = store.data.tareas.filter((x) => x.proyecto_id === id);
  return t.length ? Math.round(suma(t, (x) => x.avance) / t.length) : 0;
}

// ------------------------------------------------------------------ sábados
export const esHospital = (zona) => CONFIG.ZONAS_CON_COCHE.includes(zona);
export const esCercana = (zona) => CONFIG.ZONAS_CERCANAS.includes(zona);

const abrev = { 'Hospitales': 'Hosp', 'Zona turística': 'Z. tur', 'Calles': 'Calles', 'Mercado': 'Merc' };
export const zonaCorta = (z) => abrev[z] || z;

// Índices para no recalcular en cada consulta.
export function indiceSabados() {
  const sab = new Map(store.data.sabados.map((s) => [s.id, s]));
  const eq = new Map(store.data.equipos.map((e) => [e.id, e]));
  const vol = new Map(store.data.voluntarios.map((v) => [v.id, v]));
  // historial[voluntarioId] = [{fecha, zona, guia}] del más reciente al más antiguo
  const historial = new Map();
  for (const a of store.data.asistencias) {
    const e = eq.get(a.equipo_id); const s = sab.get(a.sabado_id);
    if (!e || !s) continue;
    const h = historial.get(a.voluntario_id) || [];
    h.push({ fecha: s.fecha, zona: e.zona, guia: e.guia_id === a.voluntario_id });
    historial.set(a.voluntario_id, h);
  }
  for (const h of historial.values()) h.sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  const asistenciasPor = new Map();
  for (const a of store.data.asistencias) asistenciasPor.set(a.voluntario_id, (asistenciasPor.get(a.voluntario_id) || 0) + 1);
  return { sab, eq, vol, historial, asistenciasPor };
}

export function historialAntes(idx, voluntarioId, fecha) {
  return (idx.historial.get(voluntarioId) || []).filter((h) => h.fecha < fecha);
}

export function racha(hist, zona) {
  let n = 0;
  for (const h of hist) { if (h.zona === zona) n++; else break; }
  return n;
}

// Aviso de rotación para una persona en una zona. Devuelve null o {nivel, texto}.
export function avisoRotacion(nombre, hist, zona, comoGuia) {
  const r = racha(hist, zona);
  if (comoGuia) {
    if (r >= CONFIG.LIMITE_GUIA) return { nivel: 'rojo', texto: `${nombre} ya fue a ${zona} ${r} veces seguidas` };
    return null;
  }
  if (r >= 2) return { nivel: 'rojo', texto: `${nombre} lleva ${r} veces seguidas en ${zona}` };
  if (r === 1) return { nivel: 'amarillo', texto: `${nombre} estuvo en ${zona} la última vez` };
  return null;
}

// Avisos de un equipo: guía, hombres, coche y rotación.
export function avisosEquipo(equipo, miembros, equipos, miembrosPor, idx, fecha) {
  const avisos = [];
  const zona = equipo.zona;
  if (!equipo.guia_id) avisos.push({ nivel: 'amarillo', texto: 'Falta elegir guía' });
  const hombres = miembros.filter((m) => m.vol?.sexo === 'H').length;
  if (miembros.length && hombres < CONFIG.MIN_HOMBRES) {
    avisos.push({ nivel: 'rojo', texto: hombres === 0 ? 'No hay hombres en este equipo (mínimo 2)' : 'Solo hay 1 hombre (mínimo 2)' });
  }
  const tieneCoche = miembros.some((m) => m.lleva_coche);
  if (!tieneCoche) {
    if (esHospital(zona)) avisos.push({ nivel: 'rojo', texto: `🚗 Falta coche en ${zona}` });
    else if (esCercana(zona)) {
      const conCoche = equipos.filter((e) => e.id !== equipo.id && esCercana(e.zona) && (miembrosPor.get(e.id) || []).some((m) => m.lleva_coche));
      if (conCoche.length) avisos.push({ nivel: 'info', texto: `Sin coche: pueden compartir con ${[...new Set(conCoche.map((e) => e.zona))].join(' / ')} o pedir Uber` });
      else avisos.push({ nivel: 'amarillo', texto: 'Ninguna zona cercana tiene coche: pidan Uber' });
    } else if (miembros.length) avisos.push({ nivel: 'amarillo', texto: 'Este equipo no tiene coche' });
  }
  for (const m of miembros) {
    const a = avisoRotacion(m.vol?.nombre || '¿?', historialAntes(idx, m.voluntario_id, fecha), zona, m.voluntario_id === equipo.guia_id);
    if (a) avisos.push(a);
  }
  return avisos;
}

// ------------------------------------------------------------------ sugerir equipos
// presentes: [{voluntario_id, vol, lleva_coche}]  equipos: [{id, zona}]
// Devuelve { asignacion: Map(voluntarioId → equipoId), guias: Map(equipoId → voluntarioId) }
export function sugerirEquipos(equipos, presentes, idx, fecha, azar = Math.random) {
  const barajar = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hist = (p) => historialAntes(idx, p.voluntario_id, fecha);
  const castigo = (p, zona) => {
    const h = hist(p); const r = racha(h, zona);
    return (r >= 2 ? 60 : r === 1 ? 25 : 0) + h.slice(0, 4).filter((x) => x.zona === zona).length * 4;
  };
  const castigoGuia = (p, zona) => {
    const h = hist(p); const r = racha(h, zona);
    return (r >= CONFIG.LIMITE_GUIA ? 100 : r * 6) + h.slice(0, 4).filter((x) => x.zona === zona).length * 2;
  };

  const eqs = equipos.map((e) => ({ ...e, miembros: [] }));
  const asignacion = new Map(); const guias = new Map();
  const poner = (p, e) => { e.miembros.push(p); asignacion.set(p.voluntario_id, e.id); };
  let libres = barajar(presentes);
  const sacar = (p) => { libres = libres.filter((x) => x !== p); };
  const mejor = (cands, f) => cands.reduce((b, c) => (b === null || f(c) < f(b) ? c : b), null);

  // 1) Guías: primero Hospitales, luego el resto
  const orden = [...eqs].sort((a, b) => (esHospital(b.zona) ? 1 : 0) - (esHospital(a.zona) ? 1 : 0));
  for (const e of orden) {
    const g = mejor(libres.filter((p) => p.vol?.es_guia), (p) => castigoGuia(p, e.zona));
    if (!g) break;
    guias.set(e.id, g.voluntario_id); poner(g, e); sacar(g);
  }
  // 2) Coches: Hospitales primero, luego equipos sin coche
  const tieneCoche = (e) => e.miembros.some((m) => m.lleva_coche);
  for (const e of orden) {
    if (tieneCoche(e)) continue;
    const c = mejor(libres.filter((p) => p.lleva_coche), (p) => castigo(p, e.zona));
    if (c) { poner(c, e); sacar(c); }
  }
  // 3) Hombres: al menos 2 por equipo, repartiendo de uno en uno
  const hombres = (e) => e.miembros.filter((m) => m.vol?.sexo === 'H').length;
  for (;;) {
    const falta = eqs.filter((e) => hombres(e) < CONFIG.MIN_HOMBRES).sort((a, b) => hombres(a) - hombres(b) || a.miembros.length - b.miembros.length);
    const disponibles = libres.filter((p) => p.vol?.sexo === 'H');
    if (!falta.length || !disponibles.length) break;
    const e = falta[0];
    const h = mejor(disponibles, (p) => castigo(p, e.zona));
    poner(h, e); sacar(h);
  }
  // 4) Los demás: equilibrar tamaños evitando repetir zona
  for (const p of [...libres]) {
    const min = Math.min(...eqs.map((e) => e.miembros.length));
    const e = mejor(eqs, (x) => (x.miembros.length - min) * 30 + castigo(p, x.zona) + azar());
    poner(p, e); sacar(p);
  }
  return { asignacion, guias };
}

// ------------------------------------------------------------------ periodos
import { hoy as _hoy, sumarDias as _sumar } from './ui.js';
export const PERIODOS = [['semestre', 'Este semestre'], ['mes', 'Este mes'], ['anterior', 'Mes anterior'], ['todo', 'Todo'], ['personalizado', 'Personalizado']];
export function rangoPeriodo(clave, desde, hasta) {
  const h = _hoy(); const inicioMes = h.slice(0, 8) + '01';
  if (clave === 'mes') return { desde: inicioMes, hasta: h, etiqueta: 'Este mes' };
  if (clave === 'anterior') { const fin = _sumar(inicioMes, -1); return { desde: fin.slice(0, 8) + '01', hasta: fin, etiqueta: 'Mes anterior' }; }
  if (clave === 'semestre') { const c = config(); return { desde: c.semestre_inicio || undefined, hasta: undefined, etiqueta: c.semestre || 'Semestre' }; }
  if (clave === 'personalizado') return { desde: desde || undefined, hasta: hasta || undefined, etiqueta: `${desde || '…'} a ${hasta || '…'}` };
  return { etiqueta: 'Todo' };
}
