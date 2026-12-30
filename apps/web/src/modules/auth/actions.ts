"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { validar, type EstadoFormulario } from "@/lib/formularios";
import { esquemaLogin, esquemaRegistro } from "./schemas";
import { mensajeErrorAuth } from "./errores";
import { destinoSeguro } from "@/lib/destino";

export async function iniciarSesion(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaLogin, formData);
  if (!v.ok) return v.estado;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(v.datos);
  if (error) {
    return { error: mensajeErrorAuth(error.code, error.message), valores: { email: v.datos.email } };
  }
  redirect(destinoSeguro(formData.get("siguiente")) ?? "/");
}

export async function registrarse(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaRegistro, formData);
  if (!v.ok) return { ...v.estado, valores: { nombre: v.estado.valores?.nombre ?? "", email: v.estado.valores?.email ?? "" } };

  const origen = (await headers()).get("origin") ?? "http://127.0.0.1:3000";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: v.datos.email,
    password: v.datos.password,
    options: {
      data: { nombre: v.datos.nombre },
      emailRedirectTo: `${origen}/auth/confirm`,
    },
  });
  if (error) {
    return {
      error: mensajeErrorAuth(error.code, error.message),
      valores: { nombre: v.datos.nombre, email: v.datos.email },
    };
  }
  // Si la confirmación por correo está activada, todavía no hay sesión.
  if (!data.session) {
    return { exito: "Te enviamos un correo para confirmar tu cuenta. Revisa tu bandeja de entrada." };
  }
  redirect(destinoSeguro(formData.get("siguiente")) ?? "/");
}

export async function cerrarSesion() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
