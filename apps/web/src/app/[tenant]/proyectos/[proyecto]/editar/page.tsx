import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { obtenerProyecto } from "@/modules/inventario/queries";
import { actualizarProyecto, eliminarProyecto } from "@/modules/inventario/actions";
import { FormularioProyecto } from "@/modules/inventario/components/formulario-proyecto";
import { Titulo } from "@/components/ui/titulo";
import { ZonaPeligro } from "@/components/ui/zona-peligro";

export const metadata: Metadata = { title: "Editar proyecto" };

export default async function EditarProyectoPage({ params }: PageProps<"/[tenant]/proyectos/[proyecto]/editar">) {
  const { tenant, proyecto: proyectoId } = await params;
  const empresa = await requerirEmpresa(tenant);
  if (!esAdmin(empresa.rol)) notFound();
  const proyecto = await obtenerProyecto(tenant, proyectoId);

  return (
    <>
      <Titulo>Editar proyecto</Titulo>
      <FormularioProyecto accion={actualizarProyecto.bind(null, tenant, proyecto.id)} inicial={proyecto} />
      <ZonaPeligro
        titulo="Eliminar proyecto"
        advertencia={`Se borrarán "${proyecto.nombre}", todas sus manzanas y todos sus lotes.`}
        accion={eliminarProyecto.bind(null, tenant, proyecto.id)}
        textoBoton="Eliminar definitivamente"
      />
    </>
  );
}
