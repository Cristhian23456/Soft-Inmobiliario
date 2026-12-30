import { cache } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Rol, TipoTenant } from "./types";

export type Empresa = { id: string; nombre: string; tipo: TipoTenant; ruc: string | null; rol: Rol };

/** Usuario autenticado (claims validados) o null. Se cachea durante la petición. */
export const obtenerUsuario = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const c = data?.claims;
  if (!c) return null;
  const meta = (c.user_metadata ?? {}) as { nombre?: string };
  return { id: c.sub, email: (c.email as string | undefined) ?? "", nombre: meta.nombre ?? "" };
});

/** Empresas a las que pertenece el usuario, con su rol en cada una. */
export const misEmpresas = cache(async (): Promise<Empresa[]> => {
  const usuario = await obtenerUsuario();
  if (!usuario) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("miembros")
    .select("rol, tenants (id, nombre, tipo, ruc)")
    .eq("usuario_id", usuario.id)
    .order("creado_en");
  if (error) throw new Error(error.message);
  return (data ?? [])
    .filter((m) => m.tenants)
    .map((m) => ({ ...m.tenants!, rol: m.rol }));
});

/** Empresa de la URL si el usuario es miembro; null si no (RLS no la deja ver). */
export const obtenerEmpresa = cache(async (tenantId: string): Promise<Empresa | null> => {
  if (!/^[0-9a-f-]{36}$/i.test(tenantId)) return null;
  const empresas = await misEmpresas();
  return empresas.find((e) => e.id === tenantId) ?? null;
});

/** Para páginas del panel: devuelve la empresa o responde 404 si el usuario no es miembro. */
export async function requerirEmpresa(tenantId: string): Promise<Empresa> {
  const empresa = await obtenerEmpresa(tenantId);
  if (!empresa) notFound();
  return empresa;
}
