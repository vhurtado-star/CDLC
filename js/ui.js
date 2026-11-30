// Utilidades de interfaz: formato, fechas, avisos y ventanas.

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const fmtMoneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const fmtMonedaCorta = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
export const dinero = (n) => fmtMoneda.format(Number(n) || 0);
export const dineroCorto = (n) => fmtMonedaCorta.format(Number(n) || 0);
export const num = (v) => { const n = parseFloat(String(v).replace(/[$,\s]/g, '')); return Number.isFinite(n) ? n : NaN; };

// ---- fechas (siempre como 'AAAA-MM-DD' en hora local)
export function isoLocal(d = new Date()) {
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export const hoy = () => isoLocal();
export function deISO(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
export function sumarDias(s, n) { const d = deISO(s); d.setDate(d.getDate() + n); return isoLocal(d); }
export function proximoSabado(desde = hoy()) {
  const d = deISO(desde); const falta = (6 - d.getDay() + 7) % 7;
  return sumarDias(desde, falta);
}
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export function fecha(s) { if (!s) return '—'; const d = deISO(s.slice(0, 10)); return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`; }
export function fechaCorta(s) { if (!s) return '—'; const d = deISO(s.slice(0, 10)); return `${d.getDate()} ${MESES[d.getMonth()]}`; }
export function fechaLarga(s) { const d = deISO(s); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES_L[d.getMonth()]}`; }
export const nombreMes = (i) => MESES_L[i];
export function diasHasta(s) { return Math.round((deISO(s) - deISO(hoy())) / 86400000); }
export function haceRato(iso) {
  const min = Math.round((Date.now() - new Date(iso)) / 60000);
  if (min < 1) return 'justo ahora';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60); if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24); return d === 1 ? 'ayer' : `hace ${d} días`;
}

// ---- DOM
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function toast(msg, tipo = 'ok') {
  let zona = $('#toasts');
  if (!zona) { zona = document.createElement('div'); zona.id = 'toasts'; document.body.append(zona); }
  const t = document.createElement('div');
  t.className = `toast toast-${tipo}`; t.textContent = msg;
  t.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
  zona.append(t);
  setTimeout(() => { t.classList.add('saliendo'); setTimeout(() => t.remove(), 300); }, tipo === 'error' ? 5000 : 2600);
}

export function modal({ titulo, html, ancho = '' , alMontar }) {
  const fondo = document.createElement('div');
  fondo.className = 'modal-fondo';
  fondo.innerHTML = `<div class="modal ${ancho}" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
      <div class="modal-cab"><h3>${esc(titulo)}</h3><button class="btn-icono" data-cerrar aria-label="Cerrar">✕</button></div>
      <div class="modal-cuerpo">${html}</div></div>`;
  const cerrar = () => { fondo.remove(); document.removeEventListener('keydown', alTeclear); };
  const alTeclear = (e) => { if (e.key === 'Escape') cerrar(); };
  fondo.addEventListener('click', (e) => { if (e.target === fondo || e.target.closest('[data-cerrar]')) cerrar(); });
  document.addEventListener('keydown', alTeclear);
  document.body.append(fondo);
  alMontar?.(fondo.querySelector('.modal'), cerrar);
  fondo.querySelector('input:not([type=hidden]),select,textarea,button:not([data-cerrar])')?.focus();
  return cerrar;
}

export function confirmar(mensaje, { si = 'Sí, continuar', peligro = false } = {}) {
  return new Promise((resolve) => {
    modal({
      titulo: 'Confirmar',
      html: `<p>${esc(mensaje)}</p><div class="acciones-fin">
        <button class="btn btn-sec" data-no>Cancelar</button>
        <button class="btn ${peligro ? 'btn-peligro' : ''}" data-si>${esc(si)}</button></div>`,
      alMontar: (m, cerrar) => {
        m.querySelector('[data-si]').onclick = () => { cerrar(); resolve(true); };
        m.querySelector('[data-no]').onclick = () => { cerrar(); resolve(false); };
        m.closest('.modal-fondo').addEventListener('click', (e) => {
          if (e.target.classList.contains('modal-fondo') || e.target.closest('[data-cerrar]')) resolve(false);
        });
      },
    });
  });
}

// Ejecuta una acción mostrando error amigable si falla. Deshabilita el botón mientras tanto.
export async function intentar(fn, boton) {
  if (boton) boton.disabled = true;
  try { return await fn(); }
  catch (e) { console.error(e); toast(e.message || 'Algo salió mal', 'error'); return undefined; }
  finally { if (boton) boton.disabled = false; }
}

export function opciones(lista, seleccionado, { vacio } = {}) {
  return (vacio ? `<option value="">${esc(vacio)}</option>` : '') + lista.map((o) => {
    const [v, t] = Array.isArray(o) ? o : [o, o];
    return `<option value="${esc(v)}" ${String(v) === String(seleccionado ?? '') ? 'selected' : ''}>${esc(t)}</option>`;
  }).join('');
}

export function datosForm(form) {
  const o = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'checkbox') o[el.name] = el.checked;
    else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; }
    else o[el.name] = el.value.trim();
  }
  return o;
}

export function barra(pct, clase = '') {
  const p = Math.max(0, Math.min(100, pct || 0));
  return `<div class="barra ${clase}" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%"></span></div>`;
}

export const vacio = (texto) => `<div class="vacio">${esc(texto)}</div>`;
