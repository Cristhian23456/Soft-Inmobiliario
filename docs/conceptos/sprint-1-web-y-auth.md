# Conceptos · Sprint 1 (web y autenticación)

## Next.js 16
- **App Router:** cada carpeta en `src/app` es una ruta. `page.tsx` = pantalla, `layout.tsx` = marco compartido.
- **Server Component (por defecto):** se ejecuta en el servidor; puede consultar la base de datos directamente.
- **Client Component (`"use client"`):** corre en el navegador; para formularios interactivos, estados, clics.
- **Cache Components (`cacheComponents: true`):** Next.js prerenderiza un "cascarón" estático y transmite
  (streaming) lo dinámico. Todo lo que lee cookies, `params` o la base de datos va dentro de `<Suspense>`
  o de un `loading.tsx`, que muestra un esqueleto mientras llega el contenido.
- **`proxy.ts` (antes `middleware.ts`):** se ejecuta antes de cada petición. Aquí renueva la sesión.
- **`LayoutProps<"/ruta">` / `PageProps<"/ruta">`:** tipos globales que Next.js genera para `params` y `searchParams` (son Promesas: se usan con `await`).

## Supabase SSR
- **`@supabase/ssr`:** guarda la sesión en cookies para que servidor y navegador compartan el mismo usuario.
- **`getClaims()` vs `getSession()`:** `getClaims()` valida la firma del token; `getSession()` solo lo lee de la cookie. En el servidor siempre `getClaims()`.
- **Publishable key:** puede ir al navegador. La seguridad la pone RLS, no la clave.
- **Tipos generados (`Database`):** TypeScript conoce tablas, columnas y funciones; si escribes mal una columna, el editor avisa.

## Formularios con Server Actions
- **Server Action (`"use server"`):** función que corre en el servidor y se llama desde un `<form action={...}>`. No hace falta escribir una API.
- **`useActionState(accion, estadoInicial)`:** hook de React que guarda lo que devolvió la acción (errores, valores) para volver a pintar el formulario.
- **`useFormStatus()`:** dice si el formulario se está enviando (para desactivar el botón).
- **Zod:** describe la forma de los datos (`z.email()`, `z.string().min(8)`) y valida; `z.flattenError` agrupa errores por campo.
- **`redirect()`:** dentro de una Server Action manda al usuario a otra página (lanza una excepción especial; no va dentro de `try/catch`).
- **Validar en el servidor siempre:** la validación del navegador ayuda, pero cualquiera puede saltársela.

## Onboarding y multi-empresa
- **RPC (`supabase.rpc("crear_tenant", ...)`):** llamar a una función de PostgreSQL desde la app.
- **Sobrecarga de funciones en Postgres:** dos funciones con el mismo nombre y distintos parámetros conviven; por eso, al cambiar la firma, primero `drop function`.
- **Embebido de PostgREST:** `select("rol, tenants (id, nombre)")` trae datos de la tabla relacionada por su llave foránea en una sola consulta.
- **`cache()` de React:** evita repetir la misma consulta varias veces en una misma petición (layout + página).
- **`redirect()` en un componente:** si el usuario no cumple una condición, se le envía a otra ruta antes de mostrar nada.

## Panel protegido
- **Defensa en profundidad:** varias capas de seguridad (proxy → página → RLS). Si una falla, la siguiente protege.
- **Rutas dinámicas `[tenant]`:** la carpeta entre corchetes captura un valor de la URL (`/abc-123` → `tenant = "abc-123"`).
- **`notFound()`:** responde 404. Se usa también para no revelar que una empresa existe si no eres miembro.
- **`loading.tsx`:** esqueleto automático mientras la página carga (envuelve la página en `<Suspense>`).
- **`usePathname()`:** hook de cliente que dice la URL actual (para resaltar el menú activo).
- **Diseño responsive con Tailwind:** clases sin prefijo = celular; `md:` = pantallas medianas en adelante.
