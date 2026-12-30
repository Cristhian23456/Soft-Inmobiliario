import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { crearProyecto } from "@/modules/inventario/actions";
import { FormularioProyecto } from "@/modules/inventario/components/formulario-proyecto";
import { Titulo } from "@/components/ui/titulo";

export const metadata: Metadata = { title: "Nuevo proyecto" };

export default async function NuevoProyectoPage({ params }: PageProps<"/[tenant]/proyectos/nuevo">) {
  const { tenant } = await params;
  const empresa = await requerirEmpresa(tenant);
  if (!esAdmin(empresa.rol)) notFound();
  return (
    <>
      <Titulo>Nuevo proyecto</Titulo>
      <FormularioProyecto accion={crearProyecto.bind(null, tenant)} textoBoton="Crear proyecto" />
    </>
  );
}
