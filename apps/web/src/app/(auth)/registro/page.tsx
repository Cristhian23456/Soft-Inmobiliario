import type { Metadata } from "next";
import { Suspense } from "react";
import { destinoSeguro } from "@/lib/destino";
import { FormularioRegistro } from "@/modules/auth/components/formulario-registro";

export const metadata: Metadata = { title: "Crear cuenta" };

async function Formulario({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const siguiente = destinoSeguro(sp.siguiente) ?? undefined;
  const email = typeof sp.email === "string" ? sp.email : undefined;
  return <FormularioRegistro siguiente={siguiente} email={email} />;
}

export default function Pagina({ searchParams }: PageProps<"/registro">) {
  return (
    <>
      <h1 className="mb-4 text-lg font-semibold">Crear cuenta</h1>
      <Suspense fallback={<FormularioRegistro />}>
        <Formulario searchParams={searchParams} />
      </Suspense>
    </>
  );
}
