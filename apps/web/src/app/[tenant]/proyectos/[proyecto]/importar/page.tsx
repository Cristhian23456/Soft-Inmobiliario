import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { obtenerProyecto } from "@/modules/inventario/queries";
import { ImportadorLotes } from "@/modules/inventario/components/importador-lotes";
import { Titulo } from "@/components/ui/titulo";

export const metadata: Metadata = { title: "Importar lotes" };

export default async function ImportarPage({ params }: PageProps<"/[tenant]/proyectos/[proyecto]/importar">) {
  const { tenant, proyecto: proyectoId } = await params;
  const empresa = await requerirEmpresa(tenant);
  if (!esAdmin(empresa.rol)) notFound();
  const proyecto = await obtenerProyecto(tenant, proyectoId);
  return (
    <>
      <Titulo descripcion={proyecto.nombre}>Importar lotes desde CSV</Titulo>
      <ImportadorLotes proyectoId={proyecto.id} volverA={`/${tenant}/proyectos/${proyecto.id}`} />
    </>
  );
}
