import type { PostgrestError } from "@supabase/supabase-js";

/** Traduce errores de PostgreSQL/PostgREST a mensajes en español para el usuario. */
export function mensajeErrorDb(error: PostgrestError | null, contexto = "guardar"): string {
  if (!error) return "";
  switch (error.code) {
    case "23505":
      return "Ya existe un registro con ese código o nombre.";
    case "42501":
      return "No tienes permiso para realizar esta acción.";
    case "23514":
      return "Algún valor no cumple las reglas (revisa montos y formatos).";
    case "23503":
      return "El registro está relacionado con datos que no existen o no son de tu empresa.";
    case "P0001":
      // Errores lanzados con `raise exception` en nuestras funciones: el mensaje ya está en español.
      return error.message;
    default:
      return `No se pudo ${contexto}: ${error.message}`;
  }
}
