import type { Database } from "@/lib/supabase/database.types";

export type OrigenLead = Database["public"]["Enums"]["origen_lead"];

export const ORIGENES: Record<OrigenLead, string> = {
  whatsapp: "WhatsApp",
  facebook: "Facebook",
  instagram: "Instagram",
  web: "Página web",
  referido: "Referido",
  visita: "Visita al proyecto",
  otro: "Otro",
};

export const LISTA_ORIGENES = Object.keys(ORIGENES) as OrigenLead[];

/** Roles a los que se puede asignar un lead. */
export const ROLES_VENDEN = ["dueno", "gerente", "vendedor"] as const;
