import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { obtenerUsuario } from "@/modules/nucleo/queries";
import { FormularioEmpresa } from "@/modules/nucleo/components/formulario-empresa";

export const metadata: Metadata = { title: "Crear mi empresa" };

async function Contenido() {
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/login");
  return (
    <>
      <p className="mb-4 text-sm text-slate-600">
        Hola{usuario.nombre ? `, ${usuario.nombre}` : ""}. Registra tu empresa para empezar; quedarás como
        dueño y podrás invitar a tu equipo.
      </p>
      <FormularioEmpresa />
    </>
  );
}

export default function OnboardingPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-lg font-semibold">Crear mi empresa</h1>
        <Suspense fallback={<p className="text-sm text-slate-500">Cargando…</p>}>
          <Contenido />
        </Suspense>
      </div>
    </main>
  );
}
