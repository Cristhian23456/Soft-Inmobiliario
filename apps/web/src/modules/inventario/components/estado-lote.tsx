import { ESTADOS_LOTE, type EstadoLote } from "../types";

export function EtiquetaEstado({ estado }: { estado: EstadoLote }) {
  const e = ESTADOS_LOTE[estado];
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${e.clase}`}>{e.texto}</span>;
}
