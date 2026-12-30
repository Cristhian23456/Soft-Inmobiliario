import type { Metadata } from "next";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { Titulo } from "@/components/ui/titulo";

export const metadata: Metadata = { title: "Resumen" };

export default async function ResumenPage({ params }: PageProps<"/[tenant]">) {
  const { tenant } = await params;
  const empresa = await requerirEmpresa(tenant);
  return (
    <>
      <Titulo descripcion="Aquí verás el estado de tus proyectos, ventas y cobranza.">
        Bienvenido a {empresa.nombre}
      </Titulo>
    </>
  );
}
