import type { Metadata } from "next";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { listarLotes, listarProyectos } from "@/modules/inventario/queries";
import { esEstadoLote } from "@/modules/inventario/types";
import { TablaLotes } from "@/modules/inventario/components/tabla-lotes";
import { FiltrosLotes } from "@/modules/inventario/components/filtros-lotes";
import { ContadoresLotes } from "@/modules/inventario/components/contadores-lotes";
import { Titulo } from "@/components/ui/titulo";
import { ahoraMs } from "@/lib/tiempo";

export const metadata: Metadata = { title: "Lotes" };

export default async function LotesPage({ params, searchParams }: PageProps<"/[tenant]/lotes">) {
  const { tenant } = await params;
  const filtros = await searchParams;
  await requerirEmpresa(tenant);
  const ahora = await ahoraMs();
  const estado = esEstadoLote(filtros.estado) ? filtros.estado : undefined;
  const proyectoId = typeof filtros.proyecto === "string" && filtros.proyecto ? filtros.proyecto : undefined;

  const [lotes, proyectos] = await Promise.all([listarLotes(tenant), listarProyectos(tenant)]);
  const delProyecto = proyectoId ? lotes.filter((l) => l.proyecto.id === proyectoId) : lotes;
  const filtrados = delProyecto.filter((l) => !estado || l.estado === estado);

  return (
    <>
      <Titulo descripcion="Todos los lotes de tus proyectos.">Lotes</Titulo>
      <div className="space-y-6">
        <ContadoresLotes lotes={delProyecto} />
        <FiltrosLotes
          estado={estado}
          extra={{
            nombre: "proyecto",
            etiqueta: "Proyecto",
            valor: proyectoId,
            opciones: proyectos.map((p) => ({ valor: p.id, texto: p.nombre })),
          }}
        />
        <TablaLotes tenantId={tenant} lotes={filtrados} ahora={ahora} mostrarProyecto />
      </div>
    </>
  );
}
