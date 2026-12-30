import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { obtenerUsuario } from "@/modules/nucleo/queries";
import { ROLES } from "@/modules/nucleo/types";
import { verInvitacion } from "@/modules/equipo/queries";
import { AceptarInvitacion } from "@/modules/equipo/components/aceptar-invitacion";
import { Alerta } from "@/components/ui/alerta";
import { claseBoton } from "@/components/ui/boton";

export const metadata: Metadata = { title: "Invitación" };

async function Contenido({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [inv, usuario] = await Promise.all([verInvitacion(token), obtenerUsuario()]);

  if (!inv) return <Alerta tipo="error">Este enlace de invitación no es válido.</Alerta>;
  if (inv.estado === "aceptada") return <Alerta tipo="info">Esta invitación ya fue usada. <Link href="/" className="underline">Ir al inicio</Link></Alerta>;
  if (inv.estado === "vencida") return <Alerta tipo="error">La invitación venció. Pide a {inv.empresa} que te envíe una nueva.</Alerta>;

  const siguiente = encodeURIComponent(`/invitacion/${token}`);
  return (
    <div className="space-y-4">
      <p>
        Te invitaron a <strong>{inv.empresa}</strong> como <strong>{ROLES[inv.rol]}</strong>.
      </p>
      {usuario ? (
        usuario.email.toLowerCase() === inv.email.toLowerCase() ? (
          <AceptarInvitacion token={token} />
        ) : (
          <Alerta tipo="error">
            Iniciaste sesión como {usuario.email}, pero la invitación es para {inv.email}. Sal y entra con ese correo.
          </Alerta>
        )
      ) : (
        <>
          <p className="text-sm text-slate-600">
            Para unirte, crea tu cuenta o inicia sesión con <strong>{inv.email}</strong>.
          </p>
          <div className="grid gap-2">
            <Link href={`/registro?siguiente=${siguiente}&email=${encodeURIComponent(inv.email)}`} className={claseBoton()}>
              Crear mi cuenta
            </Link>
            <Link href={`/login?siguiente=${siguiente}&email=${encodeURIComponent(inv.email)}`} className={claseBoton("secundario")}>
              Ya tengo cuenta
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default function InvitacionPage({ params }: PageProps<"/invitacion/[token]">) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="mb-4 text-xl font-bold text-marca-700">Soft-Inmobiliario</p>
        <Suspense fallback={<p className="text-sm text-slate-500">Cargando…</p>}>
          <Contenido params={params} />
        </Suspense>
      </div>
    </main>
  );
}
