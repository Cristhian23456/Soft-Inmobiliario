"use client";

import { useActionState } from "react";
import { Selector } from "@/components/ui/selector";
import { Campo } from "@/components/ui/campo";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { actualizarLead } from "../actions";

type Opcion = { id: string; nombre: string };

export function FormularioLead({
  tenantId,
  lead,
  etapas,
  proyectos,
  lotes,
  vendedores,
  puedeAsignar,
}: {
  tenantId: string;
  lead: {
    id: string;
    etapa_id: string;
    vendedor_id: string | null;
    proyecto_id: string | null;
    lote_id: string | null;
    presupuesto: number | null;
    consentimiento_datos: boolean;
  };
  etapas: Opcion[];
  proyectos: Opcion[];
  lotes: Opcion[];
  vendedores: Opcion[];
  puedeAsignar: boolean;
}) {
  const [estado, accion] = useActionState(actualizarLead.bind(null, tenantId, lead.id), {});
  return (
    <form action={accion} className="space-y-4" noValidate>
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      {estado.exito && <Alerta tipo="exito">{estado.exito}</Alerta>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Selector
          etiqueta="Etapa"
          nombre="etapa_id"
          defaultValue={lead.etapa_id}
          opciones={etapas.map((e) => ({ valor: e.id, texto: e.nombre }))}
          errores={estado.errores?.etapa_id}
        />
        {puedeAsignar && (
          <Selector
            etiqueta="Vendedor"
            nombre="vendedor_id"
            defaultValue={lead.vendedor_id ?? ""}
            opciones={[{ valor: "", texto: "Sin asignar" }, ...vendedores.map((v) => ({ valor: v.id, texto: v.nombre }))]}
          />
        )}
        <Selector
          etiqueta="Proyecto de interés"
          nombre="proyecto_id"
          defaultValue={lead.proyecto_id ?? ""}
          opciones={[{ valor: "", texto: "Sin definir" }, ...proyectos.map((p) => ({ valor: p.id, texto: p.nombre }))]}
        />
        <Selector
          etiqueta="Lote de interés"
          nombre="lote_id"
          defaultValue={lead.lote_id ?? ""}
          disabled={!lead.proyecto_id}
          opciones={[
            { valor: "", texto: lead.proyecto_id ? "Sin definir" : "Primero guarda un proyecto" },
            ...lotes.map((l) => ({ valor: l.id, texto: l.nombre })),
          ]}
        />
        <Campo
          etiqueta="Presupuesto (USD)"
          nombre="presupuesto"
          inputMode="decimal"
          defaultValue={lead.presupuesto?.toString() ?? ""}
          errores={estado.errores?.presupuesto}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="consentimiento" defaultChecked={lead.consentimiento_datos} className="size-4" />
        Aceptó ser contactado y el tratamiento de sus datos (LOPDP)
      </label>
      <BotonEnviar pendiente="Guardando…">Guardar</BotonEnviar>
    </form>
  );
}
