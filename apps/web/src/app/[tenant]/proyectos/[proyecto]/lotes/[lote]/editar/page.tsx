import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { listarManzanas, obtenerLote } from "@/modules/inventario/queries";
import { actualizarLote, eliminarLote } from "@/modules/inventario/actions";
import { FormularioLote } from "@/modules/inventario/components/formulario-lote";
import { Titulo } from "@/components/ui/titulo";
import { ZonaPeligro } from "@/components/ui/zona-peligro";

export const metadata: Metadata = { title: "Editar lote" };

export default async function EditarLotePage({ params }: PageProps<"/[tenant]/proyectos/[proyecto]/lotes/[lote]/editar">) {
  const { tenant, proyecto: proyectoId, lote: loteId } = await params;
  const empresa = await requerirEmpresa(tenant);
  if (!esAdmin(empresa.rol)) notFound();
  const lote = await obtenerLote(tenant, proyectoId, loteId);
  const manzanas = await listarManzanas(tenant, proyectoId);

  return (
    <>
      <Titulo descripcion={lote.proyecto.nombre}>Editar lote {lote.codigo}</Titulo>
      <FormularioLote
        accion={actualizarLote.bind(null, tenant, proyectoId, lote.id)}
        manzanas={manzanas}
        inicial={lote}
      />
      <ZonaPeligro
        titulo="Eliminar lote"
        advertencia={`Se borrará el lote ${lote.codigo}.`}
        accion={eliminarLote.bind(null, tenant, proyectoId, lote.id)}
        textoBoton="Eliminar lote"
      />
    </>
  );
}
