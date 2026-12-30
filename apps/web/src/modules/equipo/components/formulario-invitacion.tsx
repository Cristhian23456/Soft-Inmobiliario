"use client";

import { useActionState } from "react";
import { Campo } from "@/components/ui/campo";
import { Selector } from "@/components/ui/selector";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { ROLES, type Rol } from "@/modules/nucleo/types";
import { invitar } from "../actions";

export function FormularioInvitacion({ tenantId, roles }: { tenantId: string; roles: Rol[] }) {
  const [estado, accion] = useActionState(invitar.bind(null, tenantId), {});
  return (
    <form action={accion} className="space-y-3" noValidate>
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      {estado.exito && <Alerta tipo="exito">{estado.exito}</Alerta>}
      <div className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
        <Campo
          etiqueta="Correo de la persona"
          nombre="email"
          type="email"
          required
          placeholder="vendedor@correo.com"
          defaultValue={estado.exito ? "" : estado.valores?.email}
          errores={estado.errores?.email}
        />
        <Selector
          etiqueta="Rol"
          nombre="rol"
          defaultValue={estado.valores?.rol ?? "vendedor"}
          opciones={roles.map((r) => ({ valor: r, texto: ROLES[r] }))}
          errores={estado.errores?.rol}
        />
        <BotonEnviar pendiente="Creando…">Invitar</BotonEnviar>
      </div>
    </form>
  );
}
