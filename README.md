# Cristo de la Calle · App del apostolado

App web para administrar el apostolado: dinero (aportaciones y gastos), inventario de la casa, listas de cada sábado, voluntarios, proyectos y reportes en Excel. Funciona en el celular y en la computadora, y los cambios se ven al momento en todos los teléfonos.

- **Base de datos:** Supabase (gratis)
- **Página web:** GitHub Pages (gratis)
- **Sin Supabase todavía:** la app abre en **modo demostración** con datos de ejemplo guardados solo en tu navegador. Así puedes probarla antes de conectar nada.

---

## Qué hay en la carpeta

| Archivo / carpeta | Para qué sirve |
|---|---|
| `index.html` | La app (con usuario y contraseña) |
| `voluntario.html` | Formulario público para que cada voluntario registre sus datos y su contacto de emergencia |
| `lista.html` | Lista pública del sábado (solo nombres y zonas) para mandar por WhatsApp |
| `js/config.js` | **Lo único que hay que editar**: datos de Supabase, zonas, artículos, áreas |
| `supabase/01_estructura.sql` | Tablas, seguridad y funciones |
| `supabase/02_datos_iniciales.sql` | Conceptos, artículos del inventario, guías y voluntarios de la lista del 28/nov |
| `supabase/03_datos_ejemplo.sql` | (Opcional) Datos de prueba: aportaciones, gastos, sábados, proyectos |
| `.github/workflows/despertador.yml` | Evita que Supabase pause la base de datos (ver abajo) |

---

## Instalación (una sola vez, unos 20 minutos)

### 1. Crear la base de datos en Supabase
1. Entra a [supabase.com](https://supabase.com) → **New project**. Nombre: `cristo-de-la-calle`. Región: la más cercana (ej. *East US*). Guarda la contraseña que te pide.
2. Cuando termine de crearse, ve a **SQL Editor** → **New query**.
3. Abre `supabase/01_estructura.sql`, copia **todo**, pégalo y da **Run**. Debe decir *Success*.
4. Repite con `02_datos_iniciales.sql`.
5. (Opcional) Repite con `03_datos_ejemplo.sql` si quieren practicar con datos de prueba. Después se borran con un botón.

### 2. ⚠️ Cerrar el registro público (importante)
**Authentication → Sign In / Providers** (o *Settings*) → desactiva **"Allow new users to sign up"** → **Save**.
Así nadie de fuera puede crearse una cuenta: solo las personas que tú des de alta.

### 3. Crear a los 7 usuarios
**Authentication → Users → Add user → Create new user**:
- Correo: `usuario@cristodelacalle.app` (ej. `fer@cristodelacalle.app`, `dorothy@cristodelacalle.app`). No tiene que ser un correo real.
- Contraseña: la que quieras (después cada quien la cambia en la app).
- Marca **Auto Confirm User**.

Para entrar a la app solo escriben el **usuario** (`fer`) y la contraseña.
**El primer usuario que crees queda como Administrador.** Los demás quedan como Coordinadores. El administrador puede cambiar roles desde la app, en *Configuración*.

### 4. Conectar la app
En Supabase: **Project Settings → API** (o *Data API*). Copia:
- **Project URL**
- **anon public key** (es pública; no pasa nada si se ve)

Abre `js/config.js` y pégalos:
```js
SUPABASE_URL: 'https://xxxxxxxx.supabase.co',
SUPABASE_ANON_KEY: 'eyJhbGciOi...',
```

### 5. Publicar en GitHub Pages
1. En [github.com](https://github.com) → **New repository** → nombre `cristo-de-la-calle` → **Public** → Create.
2. **Add file → Upload files** y arrastra todo el contenido de la carpeta (no la carpeta en sí).
   - La carpeta `.github` está oculta en Mac/Windows. Si no se sube, créala a mano: **Add file → Create new file**, escribe el nombre `.github/workflows/despertador.yml` y pega el contenido del archivo.
3. **Settings → Pages → Branch: `main` / `(root)` → Save**.
4. En 1–2 minutos queda en `https://TU-USUARIO.github.io/cristo-de-la-calle/`.

### 6. Activar el despertador
Pestaña **Actions** del repositorio → si lo pide, **"I understand… enable"** → *Despertador de Supabase* → **Run workflow** para probarlo. Debe salir en verde ✔.

### 7. Instalar en el celular
- **iPhone (Safari):** abre la página → botón compartir → **Agregar a pantalla de inicio**.
- **Android (Chrome):** menú ⋮ → **Instalar app** o **Agregar a pantalla principal**.

Queda con su icono, como una app.

---

## Uso diario

- **Inicio:** dinero disponible (efectivo y banco), suministros que faltan, solicitudes, próximo sábado, tareas por vencer y actividad reciente.
- **Aportaciones:** nombre (texto libre, con sugerencias para no duplicar), concepto (Posada, Peregrinación, Retiro, Misiones, Donación o uno nuevo), monto y forma de pago. Si filtras por concepto, ves el **total por persona**: quién ya pagó el retiro y cuánto.
- **Gastos:** artículo (Aguas, Pan, Jamón, Lechuga, Queso, Mayonesa u **Otro** especificando), cantidad × costo unitario = total automático. Si es algo del inventario (ej. Aguas), se suma solo.
- **Inventario:** tabla con lo que hay; en **rojo** lo que está abajo del mínimo. "Registrar conteo" con botones − / +. **Solicitudes de suministro:** Pendiente → Aprobada → *Registrar compra* (se convierte en gasto).
- **Sábados:**
  1. *Crear la lista* (toma las zonas del sábado anterior).
  2. Marca **quién viene** (los más frecuentes salen primero) y toca 🚗 si ese día trae coche. ¿Alguien nuevo? Escríbelo en el buscador → *Agregar*.
  3. **Sugerir equipos**: pone un guía por zona, al menos 2 hombres por equipo, un coche en Hospitales y manda a cada quien a una zona distinta a la de las últimas veces.
  4. Ajusta a mano: botones de **guía** en cada zona, **Mover**, **+ Agregar persona**.
  5. Revisa los avisos: 🔴 falta coche en Hospitales / menos de 2 hombres / repite zona 2+ veces seguidas · 🟡 repite la zona de la última vez · guías: aviso si serían más de 3 veces seguidas en la misma zona.
  6. Comparte: **WhatsApp**, **Copiar texto** o **Link para todos** (página pública con solo nombres y zonas).
  7. **Emergencias** en cada equipo: teléfonos del contacto de emergencia con un toque.
- **Voluntarios:** directorio con contacto de emergencia (solo lo ven las 7 personas con cuenta). Manda el link del **formulario** al grupo. Lo que llega por el formulario aparece arriba para *Aprobar* o *Unir con…* alguien que ya existía.
- **Proyectos:** nombre, fecha y descripción. Tareas con área, responsable, fecha límite y % de avance (deslizador). "Mis tareas" muestra las tuyas.
- **Reportes:** estado de ingresos y gastos, efectivo vs. banco y asistencia a sábados. Botones **Excel del periodo** y **Respaldo completo**. Los archivos se abren en Excel o Google Sheets.

## Antes de arrancar el semestre
1. **Reportes → Respaldo completo** (por si acaso).
2. **Configuración → Borrar datos de prueba** (escribe BORRAR). Se conservan voluntarios, artículos del inventario y conceptos.
3. **Configuración → Iniciar nuevo semestre:** nombre, fecha de inicio y saldo inicial en efectivo y banco.

Al terminar cada semestre: **Iniciar nuevo semestre** otra vez. Los saldos se llenan solos con lo disponible; nada se borra.

## Sobre la pausa de Supabase
Supabase gratis pausa el proyecto si pasa ~7 días sin uso. **No se pierden datos**, pero la app deja de cargar hasta que alguien entra a supabase.com → el proyecto → **Resume project** (tarda unos minutos).
El **despertador** (GitHub Actions) consulta la base cada 3 días para que no pase, incluso en vacaciones. Si alguna vez falla, GitHub te manda un correo.
Recomendación: descargar el **Respaldo completo** una vez al mes y guardarlo en Drive (el plan gratis no hace respaldos automáticos).

## Personalizar
En `js/config.js` puedes cambiar: zonas, cuáles necesitan coche, zonas cercanas, mínimo de hombres por equipo, límite de repeticiones de guías, artículos de compra y áreas de proyectos.
Para agregar o quitar **guías**: *Voluntarios → Editar → Es guía*.
Los conceptos de aportación se administran en *Configuración*.
