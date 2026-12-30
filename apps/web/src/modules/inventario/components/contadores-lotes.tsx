import { formatoUSD } from "@/lib/formato";
import type { FilaLote } from "../queries";

/** Resumen: total, disponibles, apartados/reservados y vendidos, con valor disponible. */
export function ContadoresLotes({ lotes }: { lotes: FilaLote[] }) {
  const cuenta = (f: (l: FilaLote) => boolean) => lotes.filter(f).length;
  const disponibles = lotes.filter((l) => l.estado === "disponible");
  const datos = [
    { texto: "Lotes", valor: lotes.length, clase: "text-slate-900" },
    { texto: "Disponibles", valor: disponibles.length, clase: "text-emerald-700" },
    {
      texto: "Apartados / reservados",
      valor: cuenta((l) => ["apartado", "reservado", "negociacion"].includes(l.estado)),
      clase: "text-amber-700",
    },
    { texto: "Vendidos", valor: cuenta((l) => l.estado === "vendido" || l.estado === "escriturado"), clase: "text-slate-700" },
  ];
  const valorDisponible = disponibles.reduce((s, l) => s + (l.precio_total ?? 0), 0);

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {datos.map((d) => (
        <div key={d.texto} className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-xs text-slate-500">{d.texto}</p>
          <p className={`text-2xl font-semibold tabular-nums ${d.clase}`}>{d.valor}</p>
        </div>
      ))}
      <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-3 md:col-span-1">
        <p className="text-xs text-slate-500">Valor disponible</p>
        <p className="text-lg font-semibold tabular-nums">{formatoUSD(valorDisponible)}</p>
      </div>
    </div>
  );
}
