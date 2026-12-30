"use client";

import { useActionState } from "react";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { ROLES, type Rol } from "@/modules/nucleo/types";
import { cambiarRol, quitarMiembro } from "../actions";

type Miembro = { usuario_id: string; email: string; nombre: string; rol: Rol };

export function FilaMiembro({
  tenantId,
  miembro,
  puedeEditar,
  rolesAsignables,
  esYo,
}: {
  tenantId: string;
  miembro: Miembro;
  puedeEditar: boolean;
  rolesAsignables: Rol[];
  esYo: boolean;
}) {
  const [resRol, accionRol] = useActionState(cambiarRol.bind(null, tenantId, miembro.usuario_id), {});
  const [resQuitar, accionQuitar] = useActionState(quitarMiembro.bind(null, tenantId, miembro.usuario_id), {});
  const mensaje = resQuitar.error ?? resRol.error ?? resRol.exito;

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">
            {miembro.nombre || miembro.email} {esYo && <span className="text-xs text-slate-500">(tú)</span>}
          </p>
          <p className="truncate text-xs text-slate-500">{miembro.email}</p>
        </div>
        {puedeEditar ? (
          <div className="flex flex-wrap items-center gap-2">
            <form action={accionRol} className="flex items-center gap-2">
              <select
                name="rol"
                defaultValue={miembro.rol}
                aria-label={`Rol de ${miembro.email}`}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
              >
                {rolesAsignables.map((r) => (
                  <option key={r} value={r}>
                    {ROLES[r]}
                  </option>
                ))}
              </select>
              <BotonEnviar variante="secundario" pendiente="…" className="!px-3 !py-1.5">
                Guardar
              </BotonEnviar>
            </form>
            <form action={accionQuitar}>
              <BotonEnviar variante="fantasma" pendiente="…" className="!px-3 !py-1.5 text-red-600">
                {esYo ? "Salir" : "Quitar"}
              </BotonEnviar>
            </form>
          </div>
        ) : (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{ROLES[miembro.rol]}</span>
        )}
      </div>
      {mensaje && (
        <p role="status" className={`mt-2 text-xs ${resRol.exito && !resQuitar.error && !resRol.error ? "text-emerald-700" : "text-red-600"}`}>
          {mensaje}
        </p>
      )}
    </li>
  );
}
