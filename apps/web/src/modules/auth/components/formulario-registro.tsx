"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Campo } from "@/components/ui/campo";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { registrarse } from "../actions";

export function FormularioRegistro({ siguiente, email }: { siguiente?: string; email?: string }) {
  const [estado, accion] = useActionState(registrarse, {});
  if (estado.exito) return <Alerta tipo="exito">{estado.exito}</Alerta>;

  return (
    <form action={accion} className="space-y-4" noValidate>
      {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      <Campo
        etiqueta="Nombre completo"
        nombre="nombre"
        autoComplete="name"
        required
        defaultValue={estado.valores?.nombre}
        errores={estado.errores?.nombre}
      />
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
        autoComplete="new-password"
        required
        ayuda="Mínimo 8 caracteres."
        errores={estado.errores?.password}
      />
      <Campo
        etiqueta="Repite la contraseña"
        nombre="confirmar"
        type="password"
        autoComplete="new-password"
        required
        errores={estado.errores?.confirmar}
      />
      <BotonEnviar pendiente="Creando cuenta…" className="w-full">
        Crear cuenta
      </BotonEnviar>
      <p className="text-center text-sm text-slate-600">
        ¿Ya tienes cuenta?{" "}
        <Link href={siguiente ? `/login?siguiente=${encodeURIComponent(siguiente)}` : "/login"} className="font-medium text-marca-600 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
