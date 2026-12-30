import type { Metadata } from "next";
import Link from "next/link";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { listarProyectos } from "@/modules/inventario/queries";
import { Titulo } from "@/components/ui/titulo";
import { claseBoton } from "@/components/ui/boton";
import { formatoM2 } from "@/lib/formato";

export const metadata: Metadata = { title: "Proyectos" };

export default async function ProyectosPage({ params }: PageProps<"/[tenant]/proyectos">) {
  const { tenant } = await params;
  const empresa = await requerirEmpresa(tenant);
  const proyectos = await listarProyectos(tenant);
  const admin = esAdmin(empresa.rol);

  return (
    <>
      <Titulo
        descripcion="Urbanizaciones y conjuntos de tu empresa."
        acciones={
          admin && (
            <Link href={`/${tenant}/proyectos/nuevo`} className={claseBoton()}>
              + Nuevo proyecto
            </Link>
          )
        }
      >
        Proyectos
      </Titulo>

      {proyectos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium">Todavía no hay proyectos</p>
          <p className="mt-1 text-sm text-slate-500">
            {admin ? "Crea el primero para empezar a cargar lotes." : "Pide al dueño o gerente que cree uno."}
          </p>
          {admin && (
            <Link href={`/${tenant}/proyectos/nuevo`} className={claseBoton("primario", "mt-4")}>
              Crear proyecto
            </Link>
          )}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {proyectos.map((p) => {
            const total = p.lotes.length;
            const disponibles = p.lotes.filter((l) => l.estado === "disponible").length;
            const vendidos = p.lotes.filter((l) => l.estado === "vendido" || l.estado === "escriturado").length;
            return (
              <li key={p.id}>
                <Link
                  href={`/${tenant}/proyectos/${p.id}`}
                  className="block h-full rounded-2xl border border-slate-200 bg-white p-5 hover:border-marca-500"
                >
                  <p className="font-semibold">{p.nombre}</p>
                  {p.descripcion && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{p.descripcion}</p>}
                  <p className="mt-3 text-xs text-slate-500">{formatoM2(p.area_total_m2)}</p>
                  <p className="mt-2 text-sm">
                    <span className="font-medium">{total}</span> lotes ·{" "}
                    <span className="text-emerald-700">{disponibles} disponibles</span> ·{" "}
                    <span className="text-slate-600">{vendidos} vendidos</span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
