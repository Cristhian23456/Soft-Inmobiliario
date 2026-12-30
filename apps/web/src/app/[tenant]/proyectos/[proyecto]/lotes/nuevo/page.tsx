import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { listarManzanas, obtenerProyecto } from "@/modules/inventario/queries";
import { crearLote } from "@/modules/inventario/actions";
import { FormularioLote } from "@/modules/inventario/components/formulario-lote";
import { Titulo } from "@/components/ui/titulo";

export const metadata: Metadata = { title: "Nuevo lote" };

export default async function NuevoLotePage({ params }: PageProps<"/[tenant]/proyectos/[proyecto]/lotes/nuevo">) {
  const { tenant, proyecto: proyectoId } = await params;
  const empresa = await requerirEmpresa(tenant);
  if (!esAdmin(empresa.rol)) notFound();
  const proyecto = await obtenerProyecto(tenant, proyectoId);
  const manzanas = await listarManzanas(tenant, proyecto.id);
  return (
    <>
      <Titulo descripcion={proyecto.nombre}>Nuevo lote</Titulo>
      <FormularioLote accion={crearLote.bind(null, tenant, proyecto.id)} manzanas={manzanas} esNuevo />
    </>
  );
}
