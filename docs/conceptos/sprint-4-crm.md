# Conceptos · Sprint 4 (CRM)

## Modelo de datos
- **Cliente vs lead:** el cliente es la persona; el lead es una oportunidad de venta. Una persona puede tener varios leads (dos proyectos distintos, o volver meses después).
- **Embudo de ventas:** etapas por las que pasa un lead hasta ganarse o perderse. `cerrado_en` se llena solo al llegar a Ganado o Perdido.
- **Datos semilla por trigger:** `after insert on tenants` crea las etapas por defecto; así ninguna empresa empieza vacía.
- **Columna generada con función `immutable`:** `telefono_e164` siempre está normalizada; sirve para WhatsApp y para detectar duplicados con un índice.
- **E.164:** formato internacional de teléfono sin `+` ni espacios: `593991234567`.

## Seguridad
- **RLS por rol y por dueño del registro:** el vendedor solo ve filas donde `vendedor_id = auth.uid()` (o sin asignar).
- **`using` vs `with check` en update:** `using` decide qué filas puedes tocar (las tuyas o sin asignar); `with check` decide cómo deben quedar (asignadas a ti). Así puedes "tomar" un lead libre pero no regalarlo a otro.
- **Subconsulta en una política (`exists (select 1 from leads ...)`):** dentro de la política, la subconsulta también respeta RLS; si no ves el lead, no ves sus notas.
- **LOPDP (Ley Orgánica de Protección de Datos Personales, Ecuador):** guardar si la persona aceptó que la contacten y cuándo.
