"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Campo } from "@/components/ui/campo";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { iniciarSesion } from "../actions";

export function FormularioLogin({ siguiente, email }: { siguiente?: string; email?: string }) {
  const [estado, accion] = useActionState(iniciarSesion, {});
  return (
    <form action={accion} className="space-y-4" noValidate>
      {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      <Campo
        etiqueta="Correo"
        nombre="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={estado.valores?.email ?? email}
        errores={estado.errores?.email}
      />
      <Campo
        etiqueta="Contraseña"
        nombre="password"
        type="password"
        autoComplete="current-password"
        required
        errores={estado.errores?.password}
      />
      <BotonEnviar pendiente="Entrando…" className="w-full">
        Iniciar sesión
      </BotonEnviar>
      <p className="text-center text-sm text-slate-600">
        ¿No tienes cuenta?{" "}
        <Link href={siguiente ? `/registro?siguiente=${encodeURIComponent(siguiente)}` : "/registro"} className="font-medium text-marca-600 hover:underline">
          Regístrate
        </Link>
      </p>
    </form>
  );
}
