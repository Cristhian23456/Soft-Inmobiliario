import type { Metadata } from "next";
import { headers } from "next/headers";
import { obtenerUsuario, requerirEmpresa } from "@/modules/nucleo/queries";
import { esAdmin, ROLES, type Rol } from "@/modules/nucleo/types";
import { listarInvitaciones, listarMiembros } from "@/modules/equipo/queries";
import { revocarInvitacion } from "@/modules/equipo/actions";
import { ROLES_INVITABLES } from "@/modules/equipo/schemas";
import { FormularioInvitacion } from "@/modules/equipo/components/formulario-invitacion";
import { FilaMiembro } from "@/modules/equipo/components/fila-miembro";
import { BotonCopiar } from "@/components/ui/boton-copiar";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { Titulo } from "@/components/ui/titulo";
import { formatoFecha } from "@/lib/formato";

export const metadata: Metadata = { title: "Equipo" };

export default async function EquipoPage({ params }: PageProps<"/[tenant]/equipo">) {
  const { tenant } = await params;
  const empresa = await requerirEmpresa(tenant);
  const [usuario, miembros, invitaciones] = await Promise.all([
    obtenerUsuario(),
    listarMiembros(tenant),
    listarInvitaciones(tenant),
  ]);
  const admin = esAdmin(empresa.rol);
  const soyDueno = empresa.rol === "dueno";
  // Un gerente no puede asignar ni tocar el rol "dueño".
  const rolesAsignables: Rol[] = ROLES_INVITABLES.filter((r) => soyDueno || r !== "dueno");
  const h = await headers();
  const origen = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;

  return (
    <>
      <Titulo descripcion="Personas que trabajan en tu empresa y su rol.">Equipo</Titulo>

      <section className="max-w-3xl space-y-3">
        <h2 className="font-semibold">Miembros ({miembros.length})</h2>
        <ul className="space-y-2">
          {miembros.map((m) => (
            <FilaMiembro
              key={m.usuario_id}
              tenantId={tenant}
              miembro={m}
              esYo={m.usuario_id === usuario?.id}
              puedeEditar={admin && (soyDueno || m.rol !== "dueno")}
              rolesAsignables={rolesAsignables}
            />
          ))}
        </ul>
      </section>

      {admin && (
        <section className="mt-10 max-w-3xl space-y-4">
          <div>
            <h2 className="font-semibold">Invitar a alguien</h2>
            <p className="text-sm text-slate-500">
              Se genera un enlace válido por 7 días. Envíalo por WhatsApp o correo; la persona entra con ese mismo correo.
            </p>
          </div>
          <FormularioInvitacion tenantId={tenant} roles={rolesAsignables} />

          {invitaciones.length > 0 && (
            <ul className="space-y-2">
              {invitaciones.map((i) => {
                const enlace = `${origen}/invitacion/${i.token}`;
                const mensaje = `Hola, te invito a ${empresa.nombre} en Soft-Inmobiliario como ${ROLES[i.rol]}: ${enlace}`;
                return (
                  <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-white p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{i.email}</p>
                      <p className="text-xs text-slate-500">
                        {ROLES[i.rol]} · vence {formatoFecha(i.expira_en)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <BotonCopiar texto={enlace} />
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800 hover:bg-emerald-100"
                      >
                        Enviar por WhatsApp
                      </a>
                      <form action={revocarInvitacion.bind(null, tenant, i.id)}>
                        <BotonEnviar variante="fantasma" pendiente="…" className="!px-3 !py-1.5 text-xs text-red-600">
                          Revocar
                        </BotonEnviar>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </>
  );
}
