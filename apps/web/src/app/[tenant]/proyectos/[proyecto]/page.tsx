import type { Metadata } from "next";
import Link from "next/link";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { listarLotes, listarManzanas, obtenerProyecto } from "@/modules/inventario/queries";
import { esEstadoLote } from "@/modules/inventario/types";
import { TablaLotes } from "@/modules/inventario/components/tabla-lotes";
import { FiltrosLotes } from "@/modules/inventario/components/filtros-lotes";
import { ContadoresLotes } from "@/modules/inventario/components/contadores-lotes";
import { Manzanas } from "@/modules/inventario/components/manzanas";
import { Titulo } from "@/components/ui/titulo";
import { ahoraMs } from "@/lib/tiempo";
import { claseBoton } from "@/components/ui/boton";
import { formatoM2 } from "@/lib/formato";

export const metadata: Metadata = { title: "Proyecto" };

export default async function ProyectoPage({ params, searchParams }: PageProps<"/[tenant]/proyectos/[proyecto]">) {
  const { tenant, proyecto: proyectoId } = await params;
  const filtros = await searchParams;
  const estado = esEstadoLote(filtros.estado) ? filtros.estado : undefined;
  const manzanaId = typeof filtros.manzana === "string" && filtros.manzana ? filtros.manzana : undefined;
  const empresa = await requerirEmpresa(tenant);
  const ahora = await ahoraMs();
  const proyecto = await obtenerProyecto(tenant, proyectoId);
  const [manzanas, lotes] = await Promise.all([
    listarManzanas(tenant, proyecto.id),
    listarLotes(tenant, proyecto.id),
  ]);
  const filtrados = lotes.filter(
    (l) => (!estado || l.estado === estado) && (!manzanaId || l.manzana?.id === manzanaId),
  );
  const admin = esAdmin(empresa.rol);
  const base = `/${tenant}/proyectos/${proyecto.id}`;

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href={`/${tenant}/proyectos`} className="text-marca-600 hover:underline">
          ← Proyectos
        </Link>
      </p>
      <Titulo
        descripcion={
          <>
            {proyecto.descripcion && <span className="block">{proyecto.descripcion}</span>}
            <span>Área total: {formatoM2(proyecto.area_total_m2)}</span>
          </>
        }
        acciones={
          admin && (
            <>
              <Link href={`${base}/lotes/nuevo`} className={claseBoton()}>
                + Nuevo lote
              </Link>
              <Link href={`${base}/importar`} className={claseBoton("secundario")}>
                Importar CSV
              </Link>
              <Link href={`${base}/editar`} className={claseBoton("secundario")}>
                Editar proyecto
              </Link>
            </>
          )
        }
      >
        {proyecto.nombre}
      </Titulo>

      <div className="space-y-10">
        <ContadoresLotes lotes={lotes} />

        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-semibold">Lotes</h2>
            <FiltrosLotes
              estado={estado}
              extra={
                manzanas.length
                  ? {
                      nombre: "manzana",
                      etiqueta: "Manzana",
                      valor: manzanaId,
                      opciones: manzanas.map((m) => ({ valor: m.id, texto: m.codigo })),
                    }
                  : undefined
              }
            />
          </div>
          <TablaLotes tenantId={tenant} lotes={filtrados} ahora={ahora} />
        </section>

        <Manzanas tenantId={tenant} proyectoId={proyecto.id} manzanas={manzanas} admin={admin} />
      </div>
    </>
  );
}
