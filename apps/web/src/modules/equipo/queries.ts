import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export const listarMiembros = cache(async (tenantId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("listar_miembros", { p_tenant: tenantId });
  if (error) throw new Error(error.message);
  return data;
});

/** Invitaciones pendientes (solo dueño/gerente las ven; para el resto RLS devuelve vacío). */
export const listarInvitaciones = cache(async (tenantId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitaciones")
    .select("id, email, rol, token, expira_en, creado_en")
    .eq("tenant_id", tenantId)
    .is("aceptada_en", null)
    .order("creado_en", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
});

export const verInvitacion = cache(async (token: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("ver_invitacion", { p_token: token });
  if (error) throw new Error(error.message);
  return data?.[0] ?? null;
});
