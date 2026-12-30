"use client";

import { useActionState } from "react";
import { Campo } from "@/components/ui/campo";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import type { EstadoFormulario } from "@/lib/formularios";

type Accion = (previo: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;

export function FormularioProyecto({
  accion,
  inicial,
  textoBoton = "Guardar",
}: {
  accion: Accion;
  inicial?: { nombre?: string; descripcion?: string | null; area_total_m2?: number | null };
  textoBoton?: string;
}) {
  const [estado, enviar] = useActionState(accion, {});
  const v = estado.valores;
  return (
    <form action={enviar} className="max-w-lg space-y-4" noValidate>
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      <Campo
        etiqueta="Nombre del proyecto"
        nombre="nombre"
        required
        placeholder="Urbanización Los Pinos"
        defaultValue={v?.nombre ?? inicial?.nombre}
        errores={estado.errores?.nombre}
      />
      <div className="space-y-1">
        <label htmlFor="descripcion" className="block text-sm font-medium text-slate-700">
          Descripción (opcional)
        </label>
        <textarea
          id="descripcion"
          name="descripcion"
          rows={3}
          defaultValue={v?.descripcion ?? inicial?.descripcion ?? ""}
          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-marca-500 focus:ring-2 focus:ring-marca-100"
        />
      </div>
      <Campo
        etiqueta="Área total (m², opcional)"
        nombre="area_total_m2"
        inputMode="decimal"
        placeholder="30000"
        defaultValue={v?.area_total_m2 ?? inicial?.area_total_m2?.toString()}
        errores={estado.errores?.area_total_m2}
      />
      <BotonEnviar>{textoBoton}</BotonEnviar>
    </form>
  );
}
