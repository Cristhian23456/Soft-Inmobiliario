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

## Pantallas del CRM
- **Tipos generados para updates:** `Database["public"]["Tables"]["leads"]["Update"]` describe qué columnas se pueden mandar en un `update`; TypeScript avisa si escribes una que no existe.
- **Formularios por permiso:** el vendedor no ve el selector de vendedor; además, la base lo impide con RLS (la interfaz nunca es la única barrera).
- **Selectores dependientes en dos pasos:** el lote de interés depende del proyecto guardado; sin JavaScript extra, primero se guarda el proyecto y luego aparecen sus lotes.
- **`Promise.all`:** lanza varias consultas a la vez en lugar de una tras otra; la página carga más rápido.

## WhatsApp
- **Enlace "click to chat" (`https://wa.me/<número>?text=<mensaje>`):** abre WhatsApp con el chat y el mensaje listos; no requiere la API de WhatsApp Business.
- **`encodeURIComponent`:** convierte espacios, tildes y símbolos (`ñ`, `&`) en un formato seguro para una URL.
- **`target="_blank"` + `rel="noreferrer"`:** abre en otra pestaña sin dar a la página nueva acceso a la tuya.
- **Funciones puras para textos:** armar mensajes en funciones sin efectos secundarios permite probarlas con Vitest.
