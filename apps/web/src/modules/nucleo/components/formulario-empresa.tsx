"use client";

import { useActionState } from "react";
import { Campo } from "@/components/ui/campo";
import { Selector } from "@/components/ui/selector";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { crearEmpresa } from "../actions";
import { TIPOS_TENANT } from "../types";

export function FormularioEmpresa() {
  const [estado, accion] = useActionState(crearEmpresa, {});
  return (
    <form action={accion} className="space-y-4" noValidate>
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      <Campo
        etiqueta="Nombre de la empresa"
        nombre="nombre"
        required
        placeholder="Inmobiliaria Los Pinos"
        defaultValue={estado.valores?.nombre}
        errores={estado.errores?.nombre}
      />
      <Selector
        etiqueta="Tipo"
        nombre="tipo"
        defaultValue={estado.valores?.tipo ?? "inmobiliaria"}
        opciones={Object.entries(TIPOS_TENANT).map(([valor, texto]) => ({ valor, texto }))}
        errores={estado.errores?.tipo}
      />
      <Campo
        etiqueta="RUC (opcional)"
        nombre="ruc"
        inputMode="numeric"
        maxLength={13}
        placeholder="1100000000001"
        defaultValue={estado.valores?.ruc}
        errores={estado.errores?.ruc}
      />
      <BotonEnviar pendiente="Creando…" className="w-full">
        Crear empresa
      </BotonEnviar>
    </form>
  );
}
