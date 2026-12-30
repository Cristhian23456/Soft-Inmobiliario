"use client";

import { useActionState } from "react";
import type { EstadoFormulario } from "@/lib/formularios";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { crearManzana, eliminarManzana, renombrarManzana } from "../actions";

type Manzana = { id: string; codigo: string; lotes: number };

const claseInput =
  "w-28 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-marca-500 focus:ring-2 focus:ring-marca-100";

function Mensaje({ estado }: { estado: EstadoFormulario }) {
  const texto = estado.errores?.codigo?.[0] ?? estado.error ?? estado.exito;
  if (!texto) return null;
  return (
    <p role="status" className={`text-xs ${estado.exito ? "text-emerald-700" : "text-red-600"}`}>
      {texto}
    </p>
  );
}

function NuevaManzana({ tenantId, proyectoId }: { tenantId: string; proyectoId: string }) {
  const [estado, accion] = useActionState(crearManzana.bind(null, tenantId, proyectoId), {});
  return (
    <form action={accion} className="flex flex-wrap items-center gap-2">
      <input name="codigo" placeholder="Ej. A" aria-label="Código de la nueva manzana" required defaultValue={estado.exito ? "" : estado.valores?.codigo} className={claseInput} />
      <BotonEnviar pendiente="…">Agregar</BotonEnviar>
      <Mensaje estado={estado} />
    </form>
  );
}

function FilaManzana({ tenantId, manzana, admin }: { tenantId: string; manzana: Manzana; admin: boolean }) {
  const [estado, accion] = useActionState(renombrarManzana.bind(null, tenantId, manzana.id), {});
  return (
    <li className="rounded-xl border border-slate-200 bg-white px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">Manzana {manzana.codigo}</span>
        <span className="text-xs text-slate-500">{manzana.lotes} lotes</span>
      </div>
      {admin && (
        <details className="mt-1">
          <summary className="cursor-pointer text-xs text-marca-600">Editar</summary>
          <form action={accion} className="mt-2 flex flex-wrap items-center gap-2">
            <input name="codigo" defaultValue={manzana.codigo} aria-label="Nuevo código" required className={claseInput} />
            <BotonEnviar variante="secundario" pendiente="…">
              Renombrar
            </BotonEnviar>
            <Mensaje estado={estado} />
          </form>
          <form action={eliminarManzana.bind(null, tenantId, manzana.id)} className="mt-2">
            <p className="mb-1 text-xs text-slate-500">
              Al eliminarla, sus {manzana.lotes} lotes quedan sin manzana (no se borran).
            </p>
            <BotonEnviar variante="fantasma" pendiente="Eliminando…" className="!px-2 !py-1 text-red-600">
              Eliminar manzana
            </BotonEnviar>
          </form>
        </details>
      )}
    </li>
  );
}

export function Manzanas({
  tenantId,
  proyectoId,
  manzanas,
  admin,
}: {
  tenantId: string;
  proyectoId: string;
  manzanas: Manzana[];
  admin: boolean;
}) {
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">Manzanas</h2>
      {manzanas.length === 0 ? (
        <p className="text-sm text-slate-500">Este proyecto no tiene manzanas. Son opcionales.</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {manzanas.map((m) => (
            <FilaManzana key={m.id} tenantId={tenantId} manzana={m} admin={admin} />
          ))}
        </ul>
      )}
      {admin && <NuevaManzana tenantId={tenantId} proyectoId={proyectoId} />}
    </section>
  );
}
