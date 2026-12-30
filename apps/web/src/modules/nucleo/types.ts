import type { Database } from "@/lib/supabase/database.types";

export type Rol = Database["public"]["Enums"]["rol_tenant"];
export type TipoTenant = Database["public"]["Enums"]["tenant_tipo"];

export const ROLES: Record<Rol, string> = {
  dueno: "Dueño",
  gerente: "Gerente",
  vendedor: "Vendedor",
  cobranza: "Cobranza",
  arquitecto: "Arquitecto",
  maestro: "Maestro de obra",
  encargado: "Encargado de obra",
};

export const TIPOS_TENANT: Record<TipoTenant, string> = {
  inmobiliaria: "Inmobiliaria / Constructora",
  estudio: "Estudio de arquitectura",
  tienda: "Tienda de materiales",
};

/** Roles que administran la empresa (crear proyectos, lotes, miembros). */
export const ROLES_ADMIN: Rol[] = ["dueno", "gerente"];

export function esAdmin(rol: Rol | null | undefined) {
  return rol ? ROLES_ADMIN.includes(rol) : false;
}
