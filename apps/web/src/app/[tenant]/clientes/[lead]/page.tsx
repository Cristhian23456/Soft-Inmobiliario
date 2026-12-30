import type { Metadata } from "next";
import Link from "next/link";
import { obtenerUsuario, requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { listarLotes, listarProyectos } from "@/modules/inventario/queries";
import { listarEtapas, listarNotas, listarVendedores, obtenerLead } from "@/modules/crm/queries";
import { eliminarLead, tomarLead } from "@/modules/crm/actions";
import { ORIGENES } from "@/modules/crm/types";
import { EtiquetaEtapa } from "@/modules/crm/components/etiqueta-etapa";
import { FormularioLead } from "@/modules/crm/components/formulario-lead";
import { FormularioCliente } from "@/modules/crm/components/formulario-cliente";
import { NuevaNota } from "@/modules/crm/components/notas";
import { Titulo } from "@/components/ui/titulo";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { ZonaPeligro } from "@/components/ui/zona-peligro";
import { formatoFechaHora } from "@/lib/formato";
import { enlaceWhatsApp, mensajeParaCliente } from "@/lib/whatsapp";
import { BotonWhatsApp } from "@/components/ui/boton-whatsapp";

export const metadata: Metadata = { title: "Lead" };

export default async function LeadPage({ params }: PageProps<"/[tenant]/clientes/[lead]">) {
  const { tenant, lead: leadId } = await params;
  const empresa = await requerirEmpresa(tenant);
  const lead = await obtenerLead(tenant, leadId);
  const [usuario, etapas, proyectos, vendedores, notas, lotes] = await Promise.all([
    obtenerUsuario(),
    listarEtapas(tenant),
    listarProyectos(tenant),
    listarVendedores(tenant),
    listarNotas(lead.id),
    lead.proyecto_id ? listarLotes(tenant, lead.proyecto_id) : Promise.resolve([]),
  ]);
  const admin = esAdmin(empresa.rol);
  const editable = admin || (empresa.rol === "vendedor" && lead.vendedor_id === usuario?.id);
  const nombreVendedor = new Map(vendedores.map((v) => [v.id, v.nombre]));
  const cliente = lead.clientes!;
  const loteInteres = lead.lote_id ? lotes.find((l) => l.id === lead.lote_id) : null;
  const mensaje = mensajeParaCliente({
    cliente: cliente.nombre.split(" ")[0],
    vendedor: usuario?.nombre || undefined,
    empresa: empresa.nombre,
    lote: loteInteres
      ? {
          proyecto: loteInteres.proyecto.nombre,
          codigo: loteInteres.codigo,
          manzana: loteInteres.manzana?.codigo,
          area_m2: loteInteres.area_m2,
          precio_total: loteInteres.precio_total,
        }
      : null,
  });
  const lotesInteres = lotes
    .filter((l) => !["vendido", "escriturado"].includes(l.estado) || l.id === lead.lote_id)
    .map((l) => ({ id: l.id, nombre: `${l.manzana ? `Mz ${l.manzana.codigo} · ` : ""}${l.codigo} (${l.estado})` }));

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href={`/${tenant}/clientes`} className="text-marca-600 hover:underline">
          ← Clientes y leads
        </Link>
      </p>
      <Titulo
        descripcion={`${ORIGENES[lead.origen]} · creado ${formatoFechaHora(lead.creado_en)} · ${
          lead.vendedor_id ? `vendedor: ${nombreVendedor.get(lead.vendedor_id) ?? "—"}` : "sin vendedor"
        }`}
      >
        {cliente.nombre} <EtiquetaEtapa etapa={lead.etapas_embudo} />
      </Titulo>

      <div className="mb-6 flex flex-wrap gap-2">
        {cliente.telefono_e164 && (
          <BotonWhatsApp href={enlaceWhatsApp(cliente.telefono_e164, mensaje)}>Escribir por WhatsApp</BotonWhatsApp>
        )}
        {empresa.rol === "vendedor" && !lead.vendedor_id && (
          <form action={tomarLead.bind(null, tenant, lead.id)}>
            <BotonEnviar pendiente="…">Tomar este lead</BotonEnviar>
          </form>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 font-semibold">Seguimiento</h2>
            {editable ? (
              <FormularioLead
                tenantId={tenant}
                lead={lead}
                etapas={etapas}
                proyectos={proyectos.map((p) => ({ id: p.id, nombre: p.nombre }))}
                lotes={lotesInteres}
                vendedores={vendedores}
                puedeAsignar={admin}
              />
            ) : (
              <p className="text-sm text-slate-600">
                Proyecto: {lead.proyectos?.nombre ?? "sin definir"} · Lote: {lead.lotes?.codigo ?? "sin definir"}
              </p>
            )}
            {lead.consentimiento_en && (
              <p className="mt-3 text-xs text-slate-500">Consentimiento registrado el {formatoFechaHora(lead.consentimiento_en)}.</p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 font-semibold">Notas</h2>
            {editable && <NuevaNota tenantId={tenant} leadId={lead.id} />}
            {lead.notas && (
              <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm">
                <span className="block text-xs text-slate-500">Nota inicial</span>
                {lead.notas}
              </p>
            )}
            <ul className="mt-4 space-y-3">
              {notas.map((n) => (
                <li key={n.id} className="border-l-2 border-marca-100 pl-3 text-sm">
                  <p className="whitespace-pre-wrap">{n.texto}</p>
                  <p className="text-xs text-slate-500">
                    {n.autor_id ? nombreVendedor.get(n.autor_id) ?? "Equipo" : "—"} · {formatoFechaHora(n.creado_en)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 font-semibold">Cliente</h2>
            {editable ? (
              <FormularioCliente tenantId={tenant} cliente={cliente} />
            ) : (
              <p className="text-sm">
                {cliente.telefono ?? "sin teléfono"}
                <br />
                {cliente.email ?? ""}
              </p>
            )}
          </section>
        </aside>
      </div>

      {admin && (
        <ZonaPeligro
          titulo="Eliminar lead"
          advertencia="Se borrará este lead y sus notas. El cliente se conserva."
          accion={eliminarLead.bind(null, tenant, lead.id)}
          textoBoton="Eliminar lead"
        />
      )}
    </>
  );
}
