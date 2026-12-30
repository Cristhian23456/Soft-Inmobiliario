import Link from "next/link";
import { cerrarSesion } from "@/modules/auth/actions";
import { misEmpresas, obtenerUsuario, requerirEmpresa } from "../queries";
import { ROLES } from "../types";

/** Nombre de la empresa, usuario, rol y botón de salir. Verifica la membresía (404 si no). */
export async function Cabecera({ tenantId }: { tenantId: string }) {
  const [empresa, usuario, empresas] = await Promise.all([
    requerirEmpresa(tenantId),
    obtenerUsuario(),
    misEmpresas(),
  ]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate font-semibold">{empresa.nombre}</p>
        {empresas.length > 1 && (
          <Link href="/" className="text-xs text-marca-600 hover:underline">
            Cambiar de empresa
          </Link>
        )}
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="hidden text-right sm:block">
          <span className="block font-medium">{usuario?.nombre || usuario?.email}</span>
          <span className="text-xs text-slate-500">{ROLES[empresa.rol]}</span>
        </span>
        <form action={cerrarSesion}>
          <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50">
            Salir
          </button>
        </form>
      </div>
    </div>
  );
}
