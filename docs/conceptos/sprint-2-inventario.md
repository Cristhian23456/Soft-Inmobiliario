# Conceptos · Sprint 2 (inventario)

## Server Actions con parámetros
- **`accion.bind(null, tenantId)`:** "fija" argumentos de una Server Action antes de pasarla al formulario. Así la acción sabe a qué empresa pertenece sin campos ocultos manipulables.
- **Nunca confiar en el cliente:** aunque el `tenantId` venga de la URL, RLS comprueba que el usuario sea miembro con el rol adecuado.

## Consultas
- **`.eq("tenant_id", ...)`:** además de RLS, filtrar explícitamente hace la consulta más clara y usa el índice `proyectos_tenant_idx`.
- **`.maybeSingle()`:** devuelve un registro o `null` (no error) cuando no existe.
- **`.select()` después de `update`:** si RLS bloquea la fila, el update no falla: simplemente afecta 0 filas. Pedir las filas devueltas permite detectar "no tienes permiso".

## Formato y errores
- **`Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" })`:** formato de moneda local.
- **Códigos de error de Postgres:** `23505` único repetido, `23514` CHECK, `23503` llave foránea, `42501` permiso (RLS), `P0001` excepción propia (`raise exception`).

## Editar y eliminar
- **`on delete cascade`:** al borrar el padre (proyecto) la base borra automáticamente los hijos (manzanas, lotes).
- **`undefined` vs `null`:** `JSON.stringify` omite las claves `undefined`; para vaciar una columna hay que mandar `null`.
- **`<details>` + casilla `required`:** confirmación sin JavaScript ni ventanas emergentes; el navegador no envía el formulario hasta marcarla.
