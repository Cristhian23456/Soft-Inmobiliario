import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { listarProyectos } from "@/modules/inventario/queries";
import { listarVendedores } from "@/modules/crm/queries";
import { FormularioNuevoLead } from "@/modules/crm/components/formulario-nuevo-lead";
import { Titulo } from "@/components/ui/titulo";

export const metadata: Metadata = { title: "Nuevo lead" };

export default async function NuevoLeadPage({ params }: PageProps<"/[tenant]/clientes/nuevo">) {
  const { tenant } = await params;
  const empresa = await requerirEmpresa(tenant);
  if (!["dueno", "gerente", "vendedor"].includes(empresa.rol)) notFound();
  const [proyectos, vendedores] = await Promise.all([listarProyectos(tenant), listarVendedores(tenant)]);
  return (
    <>
      <Titulo descripcion="Registra a la persona interesada para darle seguimiento.">Nuevo lead</Titulo>
      <FormularioNuevoLead
        tenantId={tenant}
        esVendedor={empresa.rol === "vendedor"}
        proyectos={proyectos.map((p) => ({ id: p.id, nombre: p.nombre }))}
        vendedores={vendedores}
      />
    </>
  );
}
