import { Suspense } from "react";
import { Cabecera } from "@/modules/nucleo/components/cabecera";
import { Navegacion } from "@/modules/nucleo/components/navegacion";

async function CabeceraConParams({ params }: { params: Promise<{ tenant: string }> }) {
  const { tenant } = await params;
  return <Cabecera tenantId={tenant} />;
}

async function NavegacionConParams({ params }: { params: Promise<{ tenant: string }> }) {
  const { tenant } = await params;
  return <Navegacion tenantId={tenant} />;
}

export default function PanelLayout({ children, params }: LayoutProps<"/[tenant]">) {
  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white px-3 py-3 md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:border-r md:border-b-0 md:py-6">
        <p className="mb-3 hidden px-3 text-lg font-bold text-marca-700 md:block">Soft-Inmobiliario</p>
        <Suspense fallback={<div className="h-9" />}>
          <NavegacionConParams params={params} />
        </Suspense>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-white px-4 py-3 md:px-8">
          <Suspense fallback={<div className="h-10" />}>
            <CabeceraConParams params={params} />
          </Suspense>
        </header>
        <main className="px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
