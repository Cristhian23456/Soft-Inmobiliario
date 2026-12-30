# Conceptos · Sprint 3

## Máquina de estados
- **Máquina de estados:** lista cerrada de estados y de cambios permitidos entre ellos. Lo que no está en la lista, se rechaza.
- **Validar en la base (trigger) y no solo en la app:** la app muestra los botones posibles; la base garantiza la regla aunque alguien llame a la API directamente.
- **Trigger `BEFORE UPDATE`:** función que se ejecuta antes de guardar cada fila; puede modificar `new` o lanzar un error (`raise exception`).
- **`is distinct from`:** compara valores tratando `null` como un valor más (`null = null` es "desconocido"; `null is distinct from null` es `false`).

## Concurrencia
- **Condición de carrera:** dos vendedores pulsan "Apartar" a la vez. Si la app primero lee y luego escribe, ambos podrían ganar.
- **Actualización condicional:** `update ... where id = X and estado = 'disponible'`. PostgreSQL bloquea la fila; el segundo encuentra el estado ya cambiado y actualiza 0 filas → error claro.
- **`security invoker` (por defecto):** la función corre con los permisos del usuario, así RLS sigue aplicando. `security definer` corre con los del dueño de la función (úsese con cuidado).

## Tareas programadas
- **pg_cron:** extensión que ejecuta SQL según un horario dentro de PostgreSQL. `cron.schedule('nombre', '5 * * * *', 'sql')`.
- **Expresión cron `5 * * * *`:** minuto 5, cualquier hora, cualquier día, cualquier mes, cualquier día de la semana.
- **`get diagnostics v = row_count`:** cuántas filas afectó la última sentencia.
- **`revoke execute`:** quitar a los roles `anon` y `authenticated` el permiso de ejecutar una función que solo debe usar el sistema.
- **`connection()` (Next.js):** marca que un componente depende de la petición actual; necesario para usar la hora actual con Cache Components.
- **Pureza en React:** un componente debe devolver lo mismo con las mismas entradas; `Date.now()` rompe eso, por eso el linter lo marca.

## Invitaciones y roles
- **Token de invitación:** identificador aleatorio (UUID v4, 122 bits) que funciona como "llave" del enlace. Quien lo tiene puede ver la invitación, pero solo la acepta el dueño del correo.
- **`security definer` con cuidado:** `aceptar_invitacion` necesita insertar en `miembros` aunque el invitado aún no es miembro; por eso corre con permisos del dueño de la función, pero valida todo antes (vigencia, correo, uso único).
- **`select ... for update`:** bloquea la fila de la invitación mientras se acepta, para que no se use dos veces al mismo tiempo.
- **`on conflict do nothing`:** si ya era miembro, no falla ni duplica.
- **Índice único parcial (`where aceptada_en is null`):** la regla "una pendiente por correo" solo aplica a las no aceptadas.
- **`lower(email)`:** los correos se comparan sin importar mayúsculas.
- **Open redirect:** si la app redirige a cualquier URL que venga en `?siguiente=`, alguien podría mandar a la víctima a un sitio falso. `destinoSeguro()` solo acepta rutas internas.
- **`auth.jwt()`:** devuelve los datos del token del usuario (por ejemplo su `email`).

## Importación CSV
- **CSV:** texto con una fila por línea y columnas separadas por coma (o `;` en Excel en español).
- **Papaparse:** librería que lee CSV en el navegador; `header: true` convierte cada fila en un objeto `{ columna: valor }`.
- **Validar dos veces:** en el navegador (para mostrar errores al instante) y en el servidor/base (porque el navegador se puede manipular).
- **Transacción "todo o nada":** una función de PostgreSQL es atómica; si una fila falla, se deshacen todas.
- **Bloque `begin … exception … end` en PL/pgSQL:** atrapa el error de una fila para reescribir el mensaje con su número y volver a lanzarlo.
- **`unique nulls not distinct`:** en una restricción única, trata los `null` como iguales (por defecto dos `null` no chocan).
- **`useTransition`:** marca una acción como "en curso" sin bloquear la pantalla (para mostrar "Importando…").
- **`error.tsx`:** límite de error (error boundary) de Next.js para una sección de la app.
