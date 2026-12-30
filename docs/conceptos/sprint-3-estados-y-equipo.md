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
