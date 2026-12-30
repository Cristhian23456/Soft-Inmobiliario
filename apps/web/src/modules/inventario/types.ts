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
