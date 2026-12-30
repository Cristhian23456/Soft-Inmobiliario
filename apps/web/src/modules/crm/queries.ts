import { cache } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { listarMiembros } from "@/modules/equipo/queries";
import { ROLES_VENDEN } from "./types";

export const listarEtapas = cache(async (tenantId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("etapas_embudo")
    .select("id, nombre, orden, es_ganada, es_perdida")
    .eq("tenant_id", tenantId)
    .order("orden");
  if (error) throw new Error(error.message);
  return data;
});

/** Personas a las que se puede asignar un lead (dueño, gerente, vendedor). */
export const listarVendedores = cache(async (tenantId: string) => {
  const miembros = await listarMiembros(tenantId);
  return miembros
    .filter((m) => (ROLES_VENDEN as readonly string[]).includes(m.rol))
    .map((m) => ({ id: m.usuario_id, nombre: m.nombre || m.email }));
});

const COLUMNAS_LEAD =
  "id, origen, vendedor_id, presupuesto, consentimiento_datos, consentimiento_en, notas, creado_en, actualizado_en, cerrado_en, etapa_id, proyecto_id, lote_id, clientes (id, nombre, telefono, telefono_e164, email, cedula), etapas_embudo (id, nombre, es_ganada, es_perdida), proyectos (id, nombre), lotes (id, codigo, precio_total, manzanas (codigo))";

export const listarLeads = cache(async (tenantId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .select(COLUMNAS_LEAD)
    .eq("tenant_id", tenantId)
    .order("creado_en", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);
  return data;
});

export type Lead = Awaited<ReturnType<typeof listarLeads>>[number];

export const obtenerLead = cache(async (tenantId: string, leadId: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(leadId)) notFound();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .select(COLUMNAS_LEAD)
    .eq("tenant_id", tenantId)
    .eq("id", leadId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  return data;
});

export const listarNotas = cache(async (leadId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notas_lead")
    .select("id, texto, creado_en, autor_id")
    .eq("lead_id", leadId)
    .order("creado_en", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
});
