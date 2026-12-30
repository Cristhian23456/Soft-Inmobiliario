"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { ruta: "", texto: "Resumen" },
  { ruta: "/proyectos", texto: "Proyectos" },
  { ruta: "/lotes", texto: "Lotes" },
  { ruta: "/clientes", texto: "Clientes" },
  { ruta: "/ventas", texto: "Ventas" },
  { ruta: "/equipo", texto: "Equipo" },
];

export function Navegacion({ tenantId }: { tenantId: string }) {
  const actual = usePathname();
  return (
    <nav aria-label="Secciones" className="flex gap-1 overflow-x-auto md:flex-col">
      {ENLACES.map(({ ruta, texto }) => {
        const href = `/${tenantId}${ruta}`;
        const activo = ruta === "" ? actual === href : actual.startsWith(href);
        return (
          <Link
            key={ruta}
            href={href}
            aria-current={activo ? "page" : undefined}
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${
              activo ? "bg-marca-50 font-medium text-marca-700" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {texto}
          </Link>
        );
      })}
    </nav>
  );
}
