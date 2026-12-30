import { ESTADOS_LOTE, LISTA_ESTADOS } from "../types";

type Opcion = { valor: string; texto: string };

const claseSelect =
  "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-marca-500";

/** Filtros por URL (?estado=&manzana=&proyecto=): funcionan sin JavaScript y se pueden compartir. */
export function FiltrosLotes({
  estado,
  extra,
}: {
  estado?: string;
  extra?: { nombre: string; etiqueta: string; valor?: string; opciones: Opcion[] };
}) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-2">
      <label className="text-xs text-slate-600">
        Estado
        <select name="estado" defaultValue={estado ?? ""} className={`mt-1 block ${claseSelect}`}>
          <option value="">Todos</option>
          {LISTA_ESTADOS.map((e) => (
            <option key={e} value={e}>
              {ESTADOS_LOTE[e].texto}
            </option>
          ))}
        </select>
      </label>
      {extra && (
        <label className="text-xs text-slate-600">
          {extra.etiqueta}
          <select name={extra.nombre} defaultValue={extra.valor ?? ""} className={`mt-1 block ${claseSelect}`}>
            <option value="">Todas</option>
            {extra.opciones.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.texto}
              </option>
            ))}
          </select>
        </label>
      )}
      <button className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50">
        Filtrar
      </button>
    </form>
  );
}
