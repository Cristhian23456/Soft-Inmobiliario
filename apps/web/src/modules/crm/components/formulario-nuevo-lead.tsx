"use client";

import { useActionState } from "react";
import { Campo } from "@/components/ui/campo";
import { Selector } from "@/components/ui/selector";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { crearLead } from "../actions";
import { LISTA_ORIGENES, ORIGENES } from "../types";

type Opcion = { id: string; nombre: string };

export function FormularioNuevoLead({
  tenantId,
  esVendedor,
  proyectos,
  vendedores,
}: {
  tenantId: string;
  esVendedor: boolean;
  proyectos: Opcion[];
  vendedores: Opcion[];
}) {
  const [estado, accion] = useActionState(crearLead.bind(null, tenantId, esVendedor), {});
  const v = estado.valores;
  return (
    <form action={accion} className="max-w-2xl space-y-4" noValidate>
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Nombre del cliente" nombre="nombre" required defaultValue={v?.nombre} errores={estado.errores?.nombre} />
        <Campo
          etiqueta="Teléfono / WhatsApp"
          nombre="telefono"
          type="tel"
          inputMode="tel"
          placeholder="099 123 4567"
          defaultValue={v?.telefono}
          errores={estado.errores?.telefono}
          ayuda="Si ya existe un cliente con este número, se reutiliza."
        />
        <Campo etiqueta="Correo (opcional)" nombre="email" type="email" defaultValue={v?.email} errores={estado.errores?.email} />
        <Selector
          etiqueta="¿Cómo llegó?"
          nombre="origen"
          defaultValue={v?.origen ?? "whatsapp"}
          opciones={LISTA_ORIGENES.map((o) => ({ valor: o, texto: ORIGENES[o] }))}
          errores={estado.errores?.origen}
        />
        <Selector
          etiqueta="Proyecto de interés"
          nombre="proyecto_id"
          defaultValue={v?.proyecto_id ?? ""}
          opciones={[{ valor: "", texto: "Sin definir" }, ...proyectos.map((p) => ({ valor: p.id, texto: p.nombre }))]}
          errores={estado.errores?.proyecto_id}
        />
        <Campo
          etiqueta="Presupuesto (USD, opcional)"
          nombre="presupuesto"
          inputMode="decimal"
          placeholder="60000"
          defaultValue={v?.presupuesto}
          errores={estado.errores?.presupuesto}
        />
        {!esVendedor && (
          <Selector
            etiqueta="Vendedor asignado"
            nombre="vendedor_id"
            defaultValue={v?.vendedor_id ?? ""}
            opciones={[{ valor: "", texto: "Sin asignar" }, ...vendedores.map((p) => ({ valor: p.id, texto: p.nombre }))]}
            errores={estado.errores?.vendedor_id}
          />
        )}
      </div>
      <div className="space-y-1">
        <label htmlFor="notas" className="block text-sm font-medium text-slate-700">
          Notas (opcional)
        </label>
        <textarea
          id="notas"
          name="notas"
          rows={3}
          defaultValue={v?.notas}
          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-marca-500 focus:ring-2 focus:ring-marca-100"
        />
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consentimiento" defaultChecked={v?.consentimiento === "on"} className="mt-0.5 size-4" />
        <span>
          El cliente aceptó que lo contactemos y guardemos sus datos (LOPDP).
          <span className="block text-xs text-slate-500">Se guarda la fecha y hora del consentimiento.</span>
        </span>
      </label>
      <BotonEnviar pendiente="Guardando…">Crear lead</BotonEnviar>
    </form>
  );
}
