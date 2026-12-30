import type { Metadata } from "next";
import { Suspense } from "react";
import { destinoSeguro } from "@/lib/destino";
import { FormularioLogin } from "@/modules/auth/components/formulario-login";

export const metadata: Metadata = { title: "Iniciar sesión" };

async function Formulario({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const siguiente = destinoSeguro(sp.siguiente) ?? undefined;
  const email = typeof sp.email === "string" ? sp.email : undefined;
  return <FormularioLogin siguiente={siguiente} email={email} />;
}

export default function Pagina({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <h1 className="mb-4 text-lg font-semibold">Iniciar sesión</h1>
      <Suspense fallback={<FormularioLogin />}>
        <Formulario searchParams={searchParams} />
      </Suspense>
    </>
  );
}
