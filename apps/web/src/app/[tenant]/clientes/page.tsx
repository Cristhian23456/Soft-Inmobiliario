import type { Metadata } from "next";
import Link from "next/link";
import { requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin } from "@/modules/nucleo/types";
import { listarEtapas, listarLeads, listarVendedores } from "@/modules/crm/queries";
import { ORIGENES } from "@/modules/crm/types";
import { EtiquetaEtapa } from "@/modules/crm/components/etiqueta-etapa";
import { Titulo } from "@/components/ui/titulo";
import { claseBoton } from "@/components/ui/boton";
import { formatoFecha } from "@/lib/formato";

export const metadata: Metadata = { title: "Clientes y leads" };

const claseSelect = "mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm";

export default async function ClientesPage({ params, searchParams }: PageProps<"/[tenant]/clientes">) {
  const { tenant } = await params;
  const sp = await searchParams;
  const empresa = await requerirEmpresa(tenant);
  const puedeCrear = ["dueno", "gerente", "vendedor"].includes(empresa.rol);
  const admin = esAdmin(empresa.rol);

  const [leads, etapas, vendedores] = await Promise.all([
    listarLeads(tenant),
    listarEtapas(tenant),
    listarVendedores(tenant),
  ]);
  const nombreVendedor = new Map(vendedores.map((v) => [v.id, v.nombre]));

  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const etapa = typeof sp.etapa === "string" ? sp.etapa : "";
  const vendedor = typeof sp.vendedor === "string" ? sp.vendedor : "";
  const filtrados = leads.filter((l) => {
    const c = l.clientes;
    const texto = `${c?.nombre ?? ""} ${c?.telefono ?? ""} ${c?.email ?? ""}`.toLowerCase();
    return (
      (!q || texto.includes(q)) &&
      (!etapa || l.etapa_id === etapa) &&
      (!vendedor || (vendedor === "ninguno" ? !l.vendedor_id : l.vendedor_id === vendedor))
    );
  });

  return (
    <>
      <Titulo
        descripcion={admin ? "Todos los leads de la empresa." : "Tus leads y los que aún no tienen vendedor."}
        acciones={
          puedeCrear && (
            <Link href={`/${tenant}/clientes/nuevo`} className={claseBoton()}>
              + Nuevo lead
            </Link>
          )
        }
      >
        Clientes y leads
      </Titulo>

      <form method="get" className="mb-4 flex flex-wrap items-end gap-2">
        <label className="text-xs text-slate-600">
          Buscar
          <input
            name="q"
            defaultValue={q}
            placeholder="Nombre, teléfono o correo"
            className="mt-1 block w-56 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          />
        </label>
        <label className="text-xs text-slate-600">
          Etapa
          <select name="etapa" defaultValue={etapa} className={claseSelect}>
            <option value="">Todas</option>
            {etapas.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nombre}
              </option>
            ))}
          </select>
        </label>
        {admin && (
          <label className="text-xs text-slate-600">
            Vendedor
            <select name="vendedor" defaultValue={vendedor} className={claseSelect}>
              <option value="">Todos</option>
              <option value="ninguno">Sin asignar</option>
              {vendedores.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre}
                </option>
              ))}
            </select>
          </label>
        )}
        <button className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50">Filtrar</button>
      </form>

      {filtrados.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          {leads.length === 0 ? "Todavía no hay leads. Registra el primero cuando te escriba un interesado." : "No hay leads con estos filtros."}
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {filtrados.map((l) => (
            <li key={l.id}>
              <Link
                href={`/${tenant}/clientes/${l.id}`}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-slate-50"
              >
                <span className="min-w-0">
                  <span className="block font-medium">{l.clientes?.nombre}</span>
                  <span className="block text-xs text-slate-500">
                    {l.clientes?.telefono ?? "sin teléfono"} · {ORIGENES[l.origen]}
                    {l.proyectos ? ` · ${l.proyectos.nombre}` : ""}
                  </span>
                </span>
                <span className="flex items-center gap-3 text-xs text-slate-500">
                  <span>{l.vendedor_id ? nombreVendedor.get(l.vendedor_id) ?? "—" : "Sin asignar"}</span>
                  <span>{formatoFecha(l.creado_en)}</span>
                  <EtiquetaEtapa etapa={l.etapas_embudo} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
