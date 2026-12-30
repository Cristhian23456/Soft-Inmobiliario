"use client";

import { useActionState } from "react";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { agregarNota } from "../actions";

export function NuevaNota({ tenantId, leadId }: { tenantId: string; leadId: string }) {
  const [estado, accion] = useActionState(agregarNota.bind(null, tenantId, leadId), {});
  return (
    <form action={accion} className="space-y-2">
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      <textarea
        name="texto"
        rows={2}
        required
        placeholder="Ej. Llamé, quiere visitar el proyecto el sábado."
        defaultValue={estado.exito ? "" : estado.valores?.texto}
        aria-label="Nueva nota"
        className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-marca-500 focus:ring-2 focus:ring-marca-100"
      />
      <BotonEnviar variante="secundario" pendiente="Guardando…">
        Agregar nota
      </BotonEnviar>
    </form>
  );
}
