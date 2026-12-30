"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { validar, valoresDe, type EstadoFormulario } from "@/lib/formularios";
import { mensajeErrorDb } from "@/lib/errores-db";
import { esquemaCliente, esquemaLead, esquemaNota, esquemaNuevoLead } from "./schemas";
import type { OrigenLead } from "./types";
import type { Database } from "@/lib/supabase/database.types";

export async function crearLead(
  tenantId: string,
  esVendedor: boolean,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaNuevoLead, formData);
  if (!v.ok) return v.estado;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const d = v.datos;

  const { data: leadId, error } = await supabase.rpc("crear_lead", {
    p_tenant: tenantId,
    p_nombre: d.nombre,
    p_telefono: d.telefono,
    p_email: d.email,
    p_origen: d.origen as OrigenLead,
    p_proyecto: d.proyecto_id ?? undefined,
    p_presupuesto: d.presupuesto,
    // Un vendedor siempre crea leads para sí mismo.
    p_vendedor: esVendedor ? claims?.claims.sub : (d.vendedor_id ?? undefined),
    p_consentimiento: d.consentimiento,
    p_notas: d.notas,
  });
  if (error || !leadId) return { error: mensajeErrorDb(error, "crear el lead"), valores: valoresDe(formData) };
  redirect(`/${tenantId}/clientes/${leadId}`);
}

export async function actualizarLead(
  tenantId: string,
  leadId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaLead, formData);
  if (!v.ok) return v.estado;
  const d = v.datos;
  const supabase = await createClient();
  const cambios: Database["public"]["Tables"]["leads"]["Update"] = {
    etapa_id: d.etapa_id,
    proyecto_id: d.proyecto_id,
    // Si cambia el proyecto, el lote de interés anterior deja de tener sentido.
    lote_id: d.proyecto_id ? d.lote_id : null,
    presupuesto: d.presupuesto ?? null,
    consentimiento_datos: d.consentimiento,
  };
  // El campo vendedor solo viene en el formulario de dueño/gerente.
  if (formData.has("vendedor_id")) cambios.vendedor_id = d.vendedor_id;

  const { data, error } = await supabase
    .from("leads")
    .update(cambios)
    .eq("tenant_id", tenantId)
    .eq("id", leadId)
    .select("id");
  if (error) return { error: mensajeErrorDb(error, "guardar el lead") };
  if (!data?.length) return { error: "No tienes permiso para editar este lead." };
  refresh();
  return { exito: "Lead actualizado." };
}

export async function tomarLead(tenantId: string, leadId: string) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { error } = await supabase
    .from("leads")
    .update({ vendedor_id: claims?.claims.sub })
    .eq("tenant_id", tenantId)
    .eq("id", leadId)
    .is("vendedor_id", null);
  if (error) throw new Error(mensajeErrorDb(error, "tomar el lead"));
  refresh();
}

export async function actualizarCliente(
  tenantId: string,
  clienteId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaCliente, formData);
  if (!v.ok) return v.estado;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clientes")
    .update({
      nombre: v.datos.nombre,
      telefono: v.datos.telefono ?? null,
      email: v.datos.email?.toLowerCase() ?? null,
      cedula: v.datos.cedula ?? null,
    })
    .eq("tenant_id", tenantId)
    .eq("id", clienteId)
    .select("id");
  if (error) return { error: mensajeErrorDb(error, "guardar el cliente") };
  if (!data?.length) return { error: "No tienes permiso para editar este cliente." };
  refresh();
  return { exito: "Cliente actualizado." };
}

export async function agregarNota(
  tenantId: string,
  leadId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaNota, formData);
  if (!v.ok) return v.estado;
  const supabase = await createClient();
  const { error } = await supabase.from("notas_lead").insert({ tenant_id: tenantId, lead_id: leadId, texto: v.datos.texto });
  if (error) return { error: mensajeErrorDb(error, "guardar la nota"), valores: valoresDe(formData) };
  refresh();
  return { exito: "Nota guardada." };
}

export async function eliminarLead(tenantId: string, leadId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("leads").delete().eq("tenant_id", tenantId).eq("id", leadId);
  if (error) throw new Error(mensajeErrorDb(error, "eliminar el lead"));
  redirect(`/${tenantId}/clientes`);
}
