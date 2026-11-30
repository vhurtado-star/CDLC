// Puente entre las pantallas y el marco de la app (evita importaciones circulares).
export const app = {
  refrescar: () => {},
  ir: (ruta) => { location.hash = ruta; },
  encabezado: (t) => `<h1>${t}</h1>`,
};
