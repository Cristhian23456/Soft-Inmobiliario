import type { Metadata } from "next";
import Link from "next/link";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { listarManzanas, obtenerProyecto } from "@/modules/inventario/queries";
import { Manzanas } from "@/modules/inventario/components/manzanas";
import { Titulo } from "@/components/ui/titulo";
import { claseBoton } from "@/components/ui/boton";
import { formatoM2 } from "@/lib/formato";

export const metadata: Metadata = { title: "Proyecto" };

export default async function ProyectoPage({ params }: PageProps<"/[tenant]/proyectos/[proyecto]">) {
  const { tenant, proyecto: proyectoId } = await params;
  const empresa = await requerirEmpresa(tenant);
  const proyecto = await obtenerProyecto(tenant, proyectoId);
  const manzanas = await listarManzanas(tenant, proyecto.id);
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
            <Link href={`${base}/editar`} className={claseBoton("secundario")}>
              Editar
            </Link>
          )
        }
      >
        {proyecto.nombre}
      </Titulo>

      <div className="space-y-10">
        <Manzanas tenantId={tenant} proyectoId={proyecto.id} manzanas={manzanas} admin={admin} />
      </div>
    </>
  );
}
