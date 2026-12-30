"use client";

import { useActionState } from "react";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { aceptarInvitacion } from "../actions";

export function AceptarInvitacion({ token }: { token: string }) {
  const [estado, accion] = useActionState(aceptarInvitacion.bind(null, token), {});
  return (
    <form action={accion} className="space-y-3">
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      <BotonEnviar pendiente="Uniéndote…" className="w-full">
        Aceptar e ingresar
      </BotonEnviar>
    </form>
  );
}
