"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { validar, valoresDe, type EstadoFormulario } from "@/lib/formularios";
import { mensajeErrorDb } from "@/lib/errores-db";
import { esquemaInvitacion, esquemaRol } from "./schemas";

export async function invitar(
  tenantId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaInvitacion, formData);
  if (!v.ok) return v.estado;
  const supabase = await createClient();

  // Si había una invitación vencida al mismo correo, se reemplaza.
  await supabase
    .from("invitaciones")
    .delete()
    .eq("tenant_id", tenantId)
    .ilike("email", v.datos.email)
    .is("aceptada_en", null)
    .lt("expira_en", new Date().toISOString());

  const { error } = await supabase.from("invitaciones").insert({ tenant_id: tenantId, ...v.datos });
  if (error) {
    const mensaje =
      error.code === "23505"
        ? "Ya hay una invitación pendiente para ese correo. Copia el enlace de la lista."
        : error.code === "42501"
          ? "Solo un dueño puede invitar a otro dueño."
          : mensajeErrorDb(error, "crear la invitación");
    return { error: mensaje, valores: valoresDe(formData) };
  }
  refresh();
  return { exito: `Invitación creada para ${v.datos.email}. Copia el enlace y envíaselo.` };
}

export async function revocarInvitacion(tenantId: string, invitacionId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("invitaciones").delete().eq("tenant_id", tenantId).eq("id", invitacionId);
  if (error) throw new Error(mensajeErrorDb(error, "revocar la invitación"));
  refresh();
}

export async function cambiarRol(
  tenantId: string,
  usuarioId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaRol, formData);
  if (!v.ok) return v.estado;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("miembros")
    .update({ rol: v.datos.rol })
    .eq("tenant_id", tenantId)
    .eq("usuario_id", usuarioId)
    .select("usuario_id");
  if (error) return { error: error.code === "42501" ? "Solo un dueño puede asignar el rol de dueño." : mensajeErrorDb(error) };
  if (!data?.length) return { error: "No tienes permiso para cambiar el rol de esta persona." };
  refresh();
  return { exito: "Rol actualizado." };
}

export async function quitarMiembro(
  tenantId: string,
  usuarioId: string,
  _previo: EstadoFormulario,
  _formData: FormData,
): Promise<EstadoFormulario> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("miembros")
    .delete()
    .eq("tenant_id", tenantId)
    .eq("usuario_id", usuarioId)
    .select("usuario_id");
  if (error) return { error: mensajeErrorDb(error, "quitar a la persona") };
  if (!data?.length) return { error: "No tienes permiso para quitar a esta persona." };
  const { data: c } = await supabase.auth.getClaims();
  if (c?.claims.sub === usuarioId) redirect("/");
  refresh();
  return { exito: "Persona quitada del equipo." };
}

export async function aceptarInvitacion(token: string, _previo: EstadoFormulario): Promise<EstadoFormulario> {
  const supabase = await createClient();
  const { data: tenantId, error } = await supabase.rpc("aceptar_invitacion", { p_token: token });
  if (error || !tenantId) return { error: mensajeErrorDb(error, "aceptar la invitación") };
  redirect(`/${tenantId}`);
}
