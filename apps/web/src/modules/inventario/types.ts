import type { Database } from "@/lib/supabase/database.types";

export type EstadoLote = Database["public"]["Enums"]["lote_estado"];

export const ESTADOS_LOTE: Record<EstadoLote, { texto: string; clase: string }> = {
  disponible: { texto: "Disponible", clase: "bg-emerald-100 text-emerald-800" },
  apartado: { texto: "Apartado", clase: "bg-amber-100 text-amber-800" },
  reservado: { texto: "Reservado", clase: "bg-orange-100 text-orange-800" },
  negociacion: { texto: "En negociación", clase: "bg-sky-100 text-sky-800" },
  vendido: { texto: "Vendido", clase: "bg-slate-200 text-slate-700" },
  escriturado: { texto: "Escriturado", clase: "bg-violet-100 text-violet-800" },
};

export const LISTA_ESTADOS = Object.keys(ESTADOS_LOTE) as EstadoLote[];

export function esEstadoLote(v: unknown): v is EstadoLote {
  return typeof v === "string" && v in ESTADOS_LOTE;
}

/** Orden natural: "L-2" antes que "L-10". */
export const compararCodigos = (a: string, b: string) => a.localeCompare(b, "es", { numeric: true });

/** Botones de cambio de estado que se ofrecen en la ficha. La base de datos valida igual cada cambio. */
export const TRANSICIONES: Record<EstadoLote, { hacia: EstadoLote; texto: string; soloAdmin?: boolean; variante?: "primario" | "secundario" | "peligro" }[]> = {
  disponible: [
    { hacia: "apartado", texto: "Apartar" },
    { hacia: "reservado", texto: "Reservar", variante: "secundario" },
  ],
  apartado: [
    { hacia: "reservado", texto: "Reservar" },
    { hacia: "disponible", texto: "Liberar", variante: "secundario" },
  ],
  reservado: [
    { hacia: "negociacion", texto: "Pasar a negociación" },
    { hacia: "vendido", texto: "Marcar vendido", variante: "secundario" },
    { hacia: "disponible", texto: "Liberar", variante: "secundario" },
  ],
  negociacion: [
    { hacia: "vendido", texto: "Marcar vendido" },
    { hacia: "reservado", texto: "Volver a reservado", variante: "secundario" },
    { hacia: "disponible", texto: "Liberar", variante: "secundario" },
  ],
  vendido: [
    { hacia: "escriturado", texto: "Marcar escriturado" },
    { hacia: "disponible", texto: "Anular venta", soloAdmin: true, variante: "peligro" },
  ],
  escriturado: [],
};

/** Roles que pueden cambiar el estado de un lote (coincide con la política RLS lotes_update). */
export const ROLES_ESTADO = ["dueno", "gerente", "vendedor"] as const;
