import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function EstadoConexion() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { data: tenants, error } = await supabase.from("tenants").select("id, nombre");

  return (
    <>
      <p>Conexión con Supabase: {error ? `❌ ${error.message}` : "✅ OK"}</p>
      <p>Sesión: {claims?.claims ? `usuario ${claims.claims.sub}` : "ninguna (aún no hay login)"}</p>
      <p>Empresas visibles: {tenants?.length ?? 0}</p>
    </>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-10">
      <h1 className="text-2xl font-bold">Soft-Inmobiliario</h1>
      <Suspense fallback={<p>Comprobando conexión…</p>}>
        <EstadoConexion />
      </Suspense>
    </main>
  );
}
