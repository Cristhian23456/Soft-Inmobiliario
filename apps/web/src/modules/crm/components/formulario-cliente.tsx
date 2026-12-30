"use client";

import { useActionState } from "react";
import { Campo } from "@/components/ui/campo";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { actualizarCliente } from "../actions";

export function FormularioCliente({
  tenantId,
  cliente,
}: {
  tenantId: string;
  cliente: { id: string; nombre: string; telefono: string | null; email: string | null; cedula: string | null };
}) {
  const [estado, accion] = useActionState(actualizarCliente.bind(null, tenantId, cliente.id), {});
  return (
    <form action={accion} className="space-y-3" noValidate>
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      {estado.exito && <Alerta tipo="exito">{estado.exito}</Alerta>}
      <Campo etiqueta="Nombre" nombre="nombre" required defaultValue={cliente.nombre} errores={estado.errores?.nombre} />
      <Campo etiqueta="Teléfono" nombre="telefono" type="tel" defaultValue={cliente.telefono ?? ""} errores={estado.errores?.telefono} />
      <Campo etiqueta="Correo" nombre="email" type="email" defaultValue={cliente.email ?? ""} errores={estado.errores?.email} />
      <Campo etiqueta="Cédula" nombre="cedula" inputMode="numeric" maxLength={10} defaultValue={cliente.cedula ?? ""} errores={estado.errores?.cedula} />
      <BotonEnviar variante="secundario" pendiente="Guardando…">
        Guardar cliente
      </BotonEnviar>
    </form>
  );
}
