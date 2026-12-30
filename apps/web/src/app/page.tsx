import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { misEmpresas, obtenerUsuario } from "@/modules/nucleo/queries";
import { ROLES, TIPOS_TENANT } from "@/modules/nucleo/types";
import { claseBoton } from "@/components/ui/boton";

/** Decide a dónde va el usuario: login, onboarding, su única empresa o el selector. */
async function Inicio() {
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/login");

  const empresas = await misEmpresas();
  if (empresas.length === 0) redirect("/onboarding");
  if (empresas.length === 1) redirect(`/${empresas[0].id}`);

  return (
    <div className="space-y-3">
      <h1 className="text-lg font-semibold">Elige una empresa</h1>
      <ul className="space-y-2">
        {empresas.map((e) => (
          <li key={e.id}>
            <Link
              href={`/${e.id}`}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-marca-500"
            >
              <span>
                <span className="block font-medium">{e.nombre}</span>
                <span className="text-xs text-slate-500">{TIPOS_TENANT[e.tipo]}</span>
              </span>
              <span className="rounded-full bg-marca-50 px-2 py-0.5 text-xs text-marca-700">{ROLES[e.rol]}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/onboarding" className={claseBoton("secundario", "w-full")}>
        + Crear otra empresa
      </Link>
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <Suspense fallback={<p className="text-sm text-slate-500">Cargando…</p>}>
        <Inicio />
      </Suspense>
    </main>
  );
}
