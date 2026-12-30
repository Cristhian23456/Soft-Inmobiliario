import type { Metadata } from "next";
import Link from "next/link";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { obtenerLote } from "@/modules/inventario/queries";
import { EtiquetaEstado } from "@/modules/inventario/components/estado-lote";
import { Titulo } from "@/components/ui/titulo";
import { claseBoton } from "@/components/ui/boton";
import { formatoFechaHora, formatoM2, formatoUSD } from "@/lib/formato";

export const metadata: Metadata = { title: "Lote" };

export default async function LotePage({ params }: PageProps<"/[tenant]/proyectos/[proyecto]/lotes/[lote]">) {
  const { tenant, proyecto: proyectoId, lote: loteId } = await params;
  const empresa = await requerirEmpresa(tenant);
  const lote = await obtenerLote(tenant, proyectoId, loteId);
  const admin = esAdmin(empresa.rol);
  const base = `/${tenant}/proyectos/${proyectoId}`;

  const datos = [
    { k: "Manzana", v: lote.manzana?.codigo ?? "—" },
    { k: "Área", v: formatoM2(lote.area_m2) },
    { k: "Precio por m²", v: formatoUSD(lote.precio_m2) },
    { k: "Precio total", v: formatoUSD(lote.precio_total) },
    { k: "Última actualización", v: formatoFechaHora(lote.actualizado_en) },
  ];

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href={base} className="text-marca-600 hover:underline">
          ← {lote.proyecto.nombre}
        </Link>
      </p>
      <Titulo
        acciones={
          admin && (
            <Link href={`${base}/lotes/${lote.id}/editar`} className={claseBoton("secundario")}>
              Editar
            </Link>
          )
        }
      >
        Lote {lote.manzana ? `${lote.manzana.codigo}-` : ""}
        {lote.codigo} <EtiquetaEstado estado={lote.estado} />
      </Titulo>

      <dl className="grid max-w-2xl gap-3 sm:grid-cols-2">
        {datos.map((d) => (
          <div key={d.k} className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="text-xs text-slate-500">{d.k}</dt>
            <dd className="font-medium tabular-nums">{d.v}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
