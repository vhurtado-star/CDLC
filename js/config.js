// =====================================================================
//  CONFIGURACIÓN · lo único que hay que editar para conectar Supabase.
//  Supabase → Project Settings → API (o "Data API"):
//    - Project URL          → SUPABASE_URL
//    - anon / public key    → SUPABASE_ANON_KEY  (es pública, no pasa nada si se ve)
//  Si se dejan vacíos, la app abre en MODO DEMOSTRACIÓN (datos solo en este navegador).
// =====================================================================
export const CONFIG = {
  SUPABASE_URL: 'https://jfbxwmwwwerrzjeldrtc.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_gqEMQejMgrWHtnFY5rl88g_sDHDoRVt',

  // Para entrar con "usuario" en vez de correo: si alguien escribe "fer",
  // la app usa "fer@cristodelacalle.app". Crea los usuarios en Supabase con ese formato.
  USER_DOMAIN: 'cristodelacalle.app',

  // Los guías (botones de preselección en cada zona) se marcan en Voluntarios → "Es guía".
  // Zonas: Hospitales necesita coche; las cercanas pueden compartir coche.
  ZONAS: ['Hospitales', 'Zona turística', 'Calles', 'Mercado'],
  ZONAS_CON_COCHE: ['Hospitales'],
  ZONAS_CERCANAS: ['Zona turística', 'Calles', 'Mercado'],
  EQUIPOS_POR_DEFECTO: ['Hospitales', 'Zona turística', 'Calles', 'Mercado', 'Calles'],

  // Reglas de rotación
  MIN_HOMBRES: 2,
  LIMITE_GUIA: 3,   // un guía puede repetir zona hasta 3 veces seguidas
  // Voluntarios: aviso amarillo si repite la zona de la última vez, rojo si ya lleva 2 seguidas.

  ARTICULOS_COMPRA: ['Aguas', 'Pan', 'Jamón', 'Lechuga', 'Queso', 'Mayonesa'],
  AREAS: [
    'Coordinación general',
    'Comunicación y convocatoria',
    'Logística y donaciones',
    'Equipos y zonas',
    'Formación y encuentro',
    'Vida espiritual y comunidad',
    'Finanzas',
  ],
};

export const MODO_DEMO = !CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY;
