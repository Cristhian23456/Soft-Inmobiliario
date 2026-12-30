import Link from "next/link";
import { formatoM2, formatoUSD, tiempoRestante } from "@/lib/formato";
import type { FilaLote } from "../queries";
import { EtiquetaEstado } from "./estado-lote";

/** Tabla de lotes; en celular se ve como tarjetas. */
export function TablaLotes({
  tenantId,
  lotes,
  mostrarProyecto = false,
  ahora,
}: {
  tenantId: string;
  lotes: FilaLote[];
  mostrarProyecto?: boolean;
  /** Momento actual (ms) para calcular cuánto falta para que venza un apartado. */
  ahora: number;
}) {
  if (lotes.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        No hay lotes con estos filtros.
      </p>
    );
  }
  const vence = (l: FilaLote) =>
    l.estado === "apartado" ? (
      <span
        className={`block text-xs ${tiempoRestante(l.apartado_hasta, ahora) === "vencido" ? "text-red-600" : "text-amber-700"}`}
      >
        {tiempoRestante(l.apartado_hasta, ahora)}
      </span>
    ) : null;
  const href = (l: FilaLote) => `/${tenantId}/proyectos/${l.proyecto.id}/lotes/${l.id}`;

  return (
    <>
      <ul className="space-y-2 md:hidden">
        {lotes.map((l) => (
          <li key={l.id}>
            <Link href={href(l)} className="block rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">
                  {l.manzana ? `Mz ${l.manzana.codigo} · ` : ""}
                  {l.codigo}
                </span>
                <span className="text-right">
                  <EtiquetaEstado estado={l.estado} />
                  {vence(l)}
                </span>
              </div>
              {mostrarProyecto && <p className="text-xs text-slate-500">{l.proyecto.nombre}</p>}
              <p className="mt-1 text-sm text-slate-600">
                {formatoM2(l.area_m2)} · {formatoUSD(l.precio_m2)}/m² ·{" "}
                <span className="font-medium text-slate-900">{formatoUSD(l.precio_total)}</span>
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              {mostrarProyecto && <th className="px-4 py-2">Proyecto</th>}
              <th className="px-4 py-2">Manzana</th>
              <th className="px-4 py-2">Lote</th>
              <th className="px-4 py-2 text-right">Área</th>
              <th className="px-4 py-2 text-right">Precio/m²</th>
              <th className="px-4 py-2 text-right">Total</th>
              <th className="px-4 py-2">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {lotes.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50">
                {mostrarProyecto && <td className="px-4 py-2">{l.proyecto.nombre}</td>}
                <td className="px-4 py-2">{l.manzana?.codigo ?? "—"}</td>
                <td className="px-4 py-2 font-medium">
                  <Link href={href(l)} className="text-marca-700 hover:underline">
                    {l.codigo}
                  </Link>
                </td>
                <td className="px-4 py-2 text-right tabular-nums">{formatoM2(l.area_m2)}</td>
                <td className="px-4 py-2 text-right tabular-nums">{formatoUSD(l.precio_m2)}</td>
                <td className="px-4 py-2 text-right font-medium tabular-nums">{formatoUSD(l.precio_total)}</td>
                <td className="px-4 py-2">
                  <EtiquetaEstado estado={l.estado} />
                  {vence(l)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
