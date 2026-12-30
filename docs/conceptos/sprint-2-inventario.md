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

## Manzanas
- **`on delete set null (columna)`:** al borrar el padre, la base pone `null` solo en esa columna del hijo (el lote sigue existiendo y conserva su `tenant_id`).
- **Conteo embebido `lotes (count)`:** PostgREST cuenta filas relacionadas sin traerlas.
- **`refresh()` (Next.js 16):** desde una Server Action vuelve a ejecutar la parte dinámica de la página actual para mostrar los datos nuevos.
- **Reseteo de formularios en React 19:** tras una acción, los campos no controlados vuelven a su `defaultValue`.

## Listados y filtros
- **`searchParams`:** parámetros de la URL (`?estado=...`). En Next.js 16 es una Promesa: `await searchParams`.
- **Formulario `method="get"`:** al enviar, el navegador pone los campos en la URL; la página se vuelve a pedir con esos filtros.
- **Guardas de tipo (`esEstadoLote(v): v is EstadoLote`):** validan un valor que viene de fuera y le dicen a TypeScript su tipo.
- **Orden natural (`localeCompare(..., { numeric: true })`):** compara números dentro del texto como números.
- **Diseño adaptable de tablas:** en celular, tarjetas (`md:hidden`); en escritorio, tabla (`hidden md:block`).

## Formularios de lotes
- **Componente controlado (`value` + `onChange` + `useState`):** React conoce el valor en cada tecla; sirve para cálculos en vivo (total).
- **Componente no controlado (`defaultValue`):** el navegador guarda el valor; más simple cuando no hace falta reaccionar a cada tecla.
- **`key` para reiniciar un componente:** cambiar la `key` hace que React lo cree de nuevo, vaciando el formulario tras guardar.
- **Botón con `name` y `value`:** un formulario puede tener dos botones de envío; el servidor sabe cuál se pulsó (`formData.get("otro")`).
- **Una sola fuente de verdad:** el total oficial lo calcula la base; la app no lo guarda para no tener dos versiones del mismo dato.

## Pruebas
- **pgTAP:** framework de pruebas dentro de PostgreSQL. `plan(n)` dice cuántas pruebas hay; `is(a, b, 'mensaje')` compara; `throws_ok(sql, 'código')` espera un error; `finish()` cierra.
- **Transacción + `rollback`:** cada archivo de prueba deshace todo al final; la base queda limpia.
- **Suplantar un usuario en SQL:** `set local role authenticated` + `request.jwt.claims` con el `sub` del usuario. Así `auth.uid()` devuelve ese usuario y RLS actúa como en la app.
- **Vitest:** corre pruebas de TypeScript (`describe`, `it`, `expect`). `it.each` repite una prueba con varios casos.
- **Prueba de caso límite:** "30.000" en Ecuador es treinta mil, no treinta. Las pruebas fijan esa regla para que nadie la rompa sin darse cuenta.
- **CI (Integración Continua):** GitHub Actions ejecuta lint, pruebas y build en cada cambio; si algo falla, se ve en rojo antes de fusionar.
